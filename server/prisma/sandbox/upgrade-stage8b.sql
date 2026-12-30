-- Versioned upgrade for the two isolated Stage 8B proof databases only.
-- Execute as the dedicated sandbox owner, never the deployed master.
-- Bind runtime/control/reset role identifiers before execution. No business rows are modified.
DO $$ BEGIN
 IF current_database() NOT IN ('trashbin_sandbox_slot1','trashbin_sandbox_slot2') THEN RAISE EXCEPTION 'Invalid sandbox database'; END IF;
 IF NOT EXISTS (SELECT 1 FROM sandbox_control.lease WHERE singleton AND state='free') OR
    NOT EXISTS (SELECT 1 FROM sandbox_control.fixture_meta WHERE version='stage8b-fixture-v1' AND fingerprint=sandbox_control.fingerprint('public') AND fingerprint=sandbox_control.fingerprint('sandbox_fixture')) THEN
    RAISE EXCEPTION 'Sandbox must be free with an intact Stage 8B fixture'; END IF;
END $$;
ALTER TABLE sandbox_control.lease ADD COLUMN command_count integer NOT NULL DEFAULT 0 CHECK (command_count BETWEEN 0 AND 100);
CREATE OR REPLACE FUNCTION sandbox_control.restore_fixture(expected_generation int, next_hash text)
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

GRANT SELECT ON sandbox_control.fixture_meta TO :"control";
UPDATE sandbox_control.fixture_meta SET version='stage8cde-v1';
