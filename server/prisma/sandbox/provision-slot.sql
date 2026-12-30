-- Disposable POC slot setup. Never run on the master or a hosted database.
-- The provisioning script validates DB/role names and clones a pristine synthetic
-- template before applying this file. Roles already exist and are non-owners.
BEGIN;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM trashbin_demo_reader;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM trashbin_demo_reader;
CREATE SCHEMA sandbox_control;
CREATE SCHEMA sandbox_fixture;
REVOKE ALL ON SCHEMA sandbox_control, sandbox_fixture FROM PUBLIC;
CREATE TABLE sandbox_control.lease (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  state text NOT NULL DEFAULT 'free' CHECK (state IN ('free','leased','resetting','quarantined')),
  generation integer NOT NULL DEFAULT 0 CHECK (generation >= 0),
  role_version integer NOT NULL DEFAULT 0 CHECK (role_version >= 0),
  command_count integer NOT NULL DEFAULT 0 CHECK (command_count BETWEEN 0 AND 100),
  role_id integer CHECK (role_id IN (4,5,6,7,9,10)),
  lease_hash text UNIQUE CHECK (lease_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz,
  idle_expires_at timestamptz,
  CHECK ((state = 'leased' AND lease_hash IS NOT NULL AND expires_at IS NOT NULL AND idle_expires_at IS NOT NULL)
     OR (state <> 'leased' AND lease_hash IS NULL AND expires_at IS NULL AND idle_expires_at IS NULL AND role_id IS NULL))
);
INSERT INTO sandbox_control.lease DEFAULT VALUES;

CREATE TABLE sandbox_fixture."Type" AS TABLE public."Type";
CREATE TABLE sandbox_fixture."Status" AS TABLE public."Status";
CREATE TABLE sandbox_fixture."Voivodeship" AS TABLE public."Voivodeship";
CREATE TABLE sandbox_fixture."Municipality" AS TABLE public."Municipality";
CREATE TABLE sandbox_fixture."Community" AS TABLE public."Community";
CREATE TABLE sandbox_fixture."Users" AS TABLE public."Users";
CREATE TABLE sandbox_fixture."Users_Address" AS TABLE public."Users_Address";
CREATE TABLE sandbox_fixture."Users_Cards" AS TABLE public."Users_Cards";
CREATE TABLE sandbox_fixture."Dumpster" AS TABLE public."Dumpster";
CREATE TABLE sandbox_fixture."Dumpster_Bin" AS TABLE public."Dumpster_Bin";
CREATE TABLE sandbox_fixture."Dumpster_Owners" AS TABLE public."Dumpster_Owners";
CREATE TABLE sandbox_fixture."Dumpster_Contract" AS TABLE public."Dumpster_Contract";
CREATE TABLE sandbox_fixture."Users_Contract" AS TABLE public."Users_Contract";
CREATE TABLE sandbox_fixture."Rate" AS TABLE public."Rate";
CREATE TABLE sandbox_fixture."Cards_Applications" AS TABLE public."Cards_Applications";
CREATE TABLE sandbox_fixture."Address_Applications" AS TABLE public."Address_Applications";
CREATE TABLE sandbox_fixture."Dumpsters_Applications" AS TABLE public."Dumpsters_Applications";
CREATE TABLE sandbox_fixture."PersonalData_Applications" AS TABLE public."PersonalData_Applications";
CREATE TABLE sandbox_fixture."CardsBulk_Order" AS TABLE public."CardsBulk_Order";
CREATE TABLE sandbox_fixture."HousingAssociation_Occupant" AS TABLE public."HousingAssociation_Occupant";
CREATE TABLE sandbox_fixture."Garbage" AS TABLE public."Garbage";
CREATE TABLE sandbox_fixture."Session" AS TABLE public."Session";

-- Fixed tables only; sorted JSON rows make the fingerprint stable for a
-- cloned fixture (including dates). This function is not granted to runtime.
CREATE FUNCTION sandbox_control.fingerprint(target text) RETURNS text
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  tbl text;
  digest text;
  combined text := '';
BEGIN
  IF target NOT IN ('public', 'sandbox_fixture') THEN RAISE EXCEPTION 'Invalid fixture schema'; END IF;
  -- Fail closed on schema drift, including a new unlinked table that a
  -- truncated fixed list might otherwise leave behind on reset.
  IF (SELECT array_agg(c.relname::text ORDER BY c.relname::text COLLATE "C")
      FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname=target AND c.relkind IN ('r','p') AND c.relname <> '_prisma_migrations')
     IS DISTINCT FROM (SELECT array_agg(name ORDER BY name COLLATE "C") FROM unnest(ARRAY['Type', 'Status', 'Voivodeship', 'Municipality', 'Community', 'Users', 'Users_Address', 'Users_Cards', 'Dumpster', 'Dumpster_Bin', 'Dumpster_Owners', 'Dumpster_Contract', 'Users_Contract', 'Rate', 'Cards_Applications', 'Address_Applications', 'Dumpsters_Applications', 'PersonalData_Applications', 'CardsBulk_Order', 'HousingAssociation_Occupant', 'Garbage', 'Session']) AS name) THEN
    RAISE EXCEPTION 'Fixture table inventory mismatch';
  END IF;
  FOREACH tbl IN ARRAY ARRAY['Type', 'Status', 'Voivodeship', 'Municipality', 'Community', 'Users', 'Users_Address', 'Users_Cards', 'Dumpster', 'Dumpster_Bin', 'Dumpster_Owners', 'Dumpster_Contract', 'Users_Contract', 'Rate', 'Cards_Applications', 'Address_Applications', 'Dumpsters_Applications', 'PersonalData_Applications', 'CardsBulk_Order', 'HousingAssociation_Occupant', 'Garbage', 'Session'] LOOP
    EXECUTE format('SELECT md5(coalesce(string_agg(to_jsonb(t)::text, E''\n'' ORDER BY to_jsonb(t)::text COLLATE "C"), '''')) FROM %I.%I t', target, tbl) INTO digest;
    combined := combined || tbl || ':' || digest || ';';
  END LOOP;
  RETURN md5(combined);
END;
$$;
REVOKE ALL ON FUNCTION sandbox_control.fingerprint(text) FROM PUBLIC;
CREATE TABLE sandbox_control.fixture_meta AS
SELECT 'stage8b-fixture-v1'::text AS version, sandbox_control.fingerprint('sandbox_fixture') AS fingerprint;
DO $$ BEGIN
  IF sandbox_control.fingerprint('public') <> (SELECT fingerprint FROM sandbox_control.fixture_meta) THEN
    RAISE EXCEPTION 'Initial fixture mismatch';
  END IF;
END $$;

-- The runtime can validate and lock a lease, but cannot read or modify its
-- metadata directly. FOR SHARE lasts until the caller's slot transaction ends.
CREATE FUNCTION sandbox_control.lock_lease(token_hash text, expected_generation int, expected_version int, expected_role int)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  PERFORM 1 FROM sandbox_control.lease
    WHERE singleton AND state='leased' AND lease_hash=token_hash
      AND generation=expected_generation AND role_version=expected_version AND role_id=expected_role
      AND expires_at > clock_timestamp() AND idle_expires_at > clock_timestamp()
    FOR SHARE;
  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION sandbox_control.lock_lease(text,int,int,int) FROM PUBLIC;

-- Successful explicit commands count as activity; passive reads and status
-- never extend leases. Exact binding is required and absolute expiry wins.
CREATE FUNCTION sandbox_control.touch_lease(token_hash text, expected_generation int, expected_version int, expected_role int)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  UPDATE sandbox_control.lease SET idle_expires_at=LEAST(expires_at, clock_timestamp()+interval '45 minutes')
    WHERE singleton AND state='leased' AND lease_hash=token_hash
      AND generation=expected_generation AND role_version=expected_version AND role_id=expected_role
      AND expires_at > clock_timestamp() AND idle_expires_at > clock_timestamp();
  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION sandbox_control.touch_lease(text,int,int,int) FROM PUBLIC;

-- Only the reset role may execute this function. Generation was fenced and
-- committed before this procedure is invoked. Any error rolls all fixture
-- changes back, keeping the slot unavailable (quarantine in manager).
CREATE FUNCTION sandbox_control.restore_fixture(expected_generation int, next_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  IF next_hash IS NOT NULL AND next_hash !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Invalid lease'; END IF;
  PERFORM 1 FROM sandbox_control.lease WHERE singleton AND state='resetting' AND generation=expected_generation FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  IF sandbox_control.fingerprint('sandbox_fixture') <> (SELECT fingerprint FROM sandbox_control.fixture_meta) THEN
    RAISE EXCEPTION 'Snapshot mismatch';
  END IF;
  TRUNCATE public."Type", public."Status", public."Voivodeship", public."Municipality", public."Community", public."Users", public."Users_Address", public."Users_Cards", public."Dumpster", public."Dumpster_Bin", public."Dumpster_Owners", public."Dumpster_Contract", public."Users_Contract", public."Rate", public."Cards_Applications", public."Address_Applications", public."Dumpsters_Applications", public."PersonalData_Applications", public."CardsBulk_Order", public."HousingAssociation_Occupant", public."Garbage", public."Session" RESTART IDENTITY;
  INSERT INTO public."Type" SELECT * FROM sandbox_fixture."Type";
  INSERT INTO public."Status" SELECT * FROM sandbox_fixture."Status";
  INSERT INTO public."Voivodeship" SELECT * FROM sandbox_fixture."Voivodeship";
  INSERT INTO public."Municipality" SELECT * FROM sandbox_fixture."Municipality";
  INSERT INTO public."Community" SELECT * FROM sandbox_fixture."Community";
  INSERT INTO public."Users" SELECT * FROM sandbox_fixture."Users";
  INSERT INTO public."Users_Address" SELECT * FROM sandbox_fixture."Users_Address";
  INSERT INTO public."Users_Cards" SELECT * FROM sandbox_fixture."Users_Cards";
  INSERT INTO public."Dumpster" SELECT * FROM sandbox_fixture."Dumpster";
  INSERT INTO public."Dumpster_Bin" SELECT * FROM sandbox_fixture."Dumpster_Bin";
  INSERT INTO public."Dumpster_Owners" SELECT * FROM sandbox_fixture."Dumpster_Owners";
  INSERT INTO public."Dumpster_Contract" SELECT * FROM sandbox_fixture."Dumpster_Contract";
  INSERT INTO public."Users_Contract" SELECT * FROM sandbox_fixture."Users_Contract";
  INSERT INTO public."Rate" SELECT * FROM sandbox_fixture."Rate";
  INSERT INTO public."Cards_Applications" SELECT * FROM sandbox_fixture."Cards_Applications";
  INSERT INTO public."Address_Applications" SELECT * FROM sandbox_fixture."Address_Applications";
  INSERT INTO public."Dumpsters_Applications" SELECT * FROM sandbox_fixture."Dumpsters_Applications";
  INSERT INTO public."PersonalData_Applications" SELECT * FROM sandbox_fixture."PersonalData_Applications";
  INSERT INTO public."CardsBulk_Order" SELECT * FROM sandbox_fixture."CardsBulk_Order";
  INSERT INTO public."HousingAssociation_Occupant" SELECT * FROM sandbox_fixture."HousingAssociation_Occupant";
  INSERT INTO public."Garbage" SELECT * FROM sandbox_fixture."Garbage";
  INSERT INTO public."Session" SELECT * FROM sandbox_fixture."Session";
  IF sandbox_control.fingerprint('public') <> (SELECT fingerprint FROM sandbox_control.fixture_meta) THEN
    RAISE EXCEPTION 'Restored fixture mismatch';
  END IF;
  UPDATE sandbox_control.lease SET state=CASE WHEN next_hash IS NULL THEN 'free' ELSE 'leased' END,
    lease_hash=next_hash, role_id=NULL, role_version=0, command_count=0,
    expires_at=CASE WHEN next_hash IS NULL THEN NULL ELSE clock_timestamp()+interval '2 hours' END,
    idle_expires_at=CASE WHEN next_hash IS NULL THEN NULL ELSE clock_timestamp()+interval '45 minutes' END
  WHERE singleton;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION sandbox_control.restore_fixture(int,text) FROM PUBLIC;

GRANT USAGE ON SCHEMA public, sandbox_control TO :"runtime";
GRANT SELECT ON ALL TABLES IN SCHEMA public TO :"runtime";
REVOKE SELECT ON public._prisma_migrations, public."Session" FROM :"runtime";
-- Only the synthetic canary's field is writable; no other business writes are granted.
GRANT UPDATE (users_name) ON public."Users" TO :"runtime";
GRANT EXECUTE ON FUNCTION sandbox_control.lock_lease(text,int,int,int), sandbox_control.touch_lease(text,int,int,int) TO :"runtime";
GRANT USAGE ON SCHEMA sandbox_control TO :"control", :"reset";
GRANT SELECT, UPDATE ON sandbox_control.lease TO :"control";
GRANT EXECUTE ON FUNCTION sandbox_control.restore_fixture(int,text) TO :"reset";
-- A successful command holds an exclusive lease row lock for its whole transaction.
CREATE FUNCTION sandbox_control.begin_command(token_hash text, expected_generation int, expected_version int, expected_role int)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  UPDATE sandbox_control.lease SET command_count=command_count+1, idle_expires_at=LEAST(expires_at,clock_timestamp()+interval '45 minutes')
   WHERE singleton AND state='leased' AND lease_hash=token_hash AND generation=expected_generation AND role_version=expected_version AND role_id=expected_role
     AND expires_at>clock_timestamp() AND idle_expires_at>clock_timestamp() AND command_count<100;
  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION sandbox_control.begin_command(text,int,int,int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sandbox_control.begin_command(text,int,int,int) TO :"runtime";
-- Local reviewed command surface; no deletes, schema writes or credential updates.
GRANT INSERT ON public."Cards_Applications",public."Address_Applications",public."Dumpsters_Applications",public."PersonalData_Applications",public."Users_Cards",public."Users_Address",public."CardsBulk_Order",public."HousingAssociation_Occupant",public."Dumpster",public."Dumpster_Bin",public."Dumpster_Owners",public."Dumpster_Contract",public."Users_Contract",public."Rate",public."Users" TO :"runtime";
GRANT UPDATE ("cardsApplications_statusID","cardsApplications_dateReviewed","cardsApplications_reviewedBy") ON public."Cards_Applications" TO :"runtime";
GRANT UPDATE ("addressApplications_statusID","addressApplications_dateReviewed","addressApplications_reviewedBy") ON public."Address_Applications" TO :"runtime";
GRANT UPDATE ("dumpstersApplications_statusID","dumpstersApplications_dateReviewed","dumpstersApplications_reviewedBy") ON public."Dumpsters_Applications" TO :"runtime";
GRANT UPDATE ("personalDataApplications_statusID","personalDataApplications_dateReviewed","personalDataApplications_reviewedBy") ON public."PersonalData_Applications" TO :"runtime";
GRANT UPDATE ("usersCards_statusID","usersCards_dumpstersIDs","usersCards_rentedToUserID") ON public."Users_Cards" TO :"runtime";
GRANT UPDATE ("usersAddress_statusID") ON public."Users_Address" TO :"runtime";
GRANT UPDATE ("cardsBulkOrder_statusID") ON public."CardsBulk_Order" TO :"runtime";
GRANT UPDATE ("housingAssociationOccupant_statusID") ON public."HousingAssociation_Occupant" TO :"runtime";
GRANT UPDATE ("dumpsterBin_isFull") ON public."Dumpster_Bin" TO :"runtime";
GRANT UPDATE ("dumpster_name","dumpster_statusID") ON public."Dumpster" TO :"runtime";
GRANT UPDATE ("dumpsterContract_statusID","dumpsterContract_dateFrom","dumpsterContract_dateTo") ON public."Dumpster_Contract" TO :"runtime";
GRANT UPDATE ("usersContract_statusID","usersContract_dateFrom","usersContract_dateTo") ON public."Users_Contract" TO :"runtime";
GRANT UPDATE ("dumpsterOwners_statusID") ON public."Dumpster_Owners" TO :"runtime";
GRANT UPDATE ("rate_statusID") ON public."Rate" TO :"runtime";
GRANT UPDATE ("users_statusID","users_phoneNumber") ON public."Users" TO :"runtime";
COMMIT;
