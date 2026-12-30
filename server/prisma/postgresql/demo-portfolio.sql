-- Dedicated synthetic PostgreSQL only. Execute all statements in ONE transaction.
-- Stable reserved IDs; reruns never modify or delete existing fixtures.
-- seed-statement
DO $$
BEGIN
  IF (SELECT count(*) FROM "Users" WHERE "users_ID" IN (4,5,6,7,9,10)
      AND "users_typeID" = "users_ID" AND "users_statusID" = 1
      AND "users_login" = 'role-' || "users_ID" || '@demo.invalid'
      AND "users_identificationNumber" = 'DEMO-' || "users_ID") <> 6
    OR EXISTS (SELECT 1 FROM "Users" WHERE NOT (
      ("users_ID" IN (4,5,6,7,9,10) AND "users_typeID" = "users_ID" AND "users_statusID" = 1
       AND "users_login" = 'role-' || "users_ID" || '@demo.invalid'
       AND "users_identificationNumber" = 'DEMO-' || "users_ID")
      OR (("users_typeID" = 4 AND "users_ID" BETWEEN 10001 AND 10125
        OR "users_typeID" = 9 AND "users_ID" BETWEEN 11001 AND 11012
        OR "users_typeID" = 10 AND "users_ID" BETWEEN 12001 AND 12008
        OR "users_typeID" = 5 AND "users_ID" BETWEEN 12501 AND 12505)
        AND "users_login" = 'fixture-' || "users_typeID" || '-' || "users_ID" || '@demo.invalid'
        AND "users_identificationNumber" = 'DEMO-FIXTURE-' || "users_ID"
        AND "users_statusID" IN (1,2,3))
    )) THEN RAISE EXCEPTION 'Portfolio seed requires a dedicated canonical demo database'; END IF;
END $$;
-- seed-statement
INSERT INTO "Community" ("community_ID","community_name","community_description","community_municipalityID","community_voivodeshipID")
VALUES (3,'Gmina Słoneczna','Fikcyjna gmina demo',1,1),(4,'Gmina Rzeczna','Fikcyjna gmina demo',1,1),(5,'Gmina Wrzosowa','Fikcyjna gmina demo',1,1)
ON CONFLICT ("community_ID") DO NOTHING;
-- seed-statement
WITH actors AS (
  SELECT 10000+i id, 4 role, CASE WHEN i > 120 THEN 3 ELSE 1 END status,
    (ARRAY['Alicja','Maja','Julia','Lena','Zofia','Adam','Jan','Marek','Piotr','Tomasz'])[1+(i-1)%10] || ' ' ||
    (ARRAY['Brzozowa','Wierzbowa','Klonowa','Sosnowa','Dębowa','Brzozowy','Wierzbowy','Klonowy','Sosnowy','Dębowy'])[1+(i-1)%10] ||
    ' (Demo ' || i || ')' name FROM generate_series(1,125) i
  UNION ALL SELECT 11000+i,9,1,(ARRAY['EkoSerwis','Zielony Obieg','Recyklon','Czysta Przestrzeń'])[1+(i-1)%4] || ' – Demo ' || i FROM generate_series(1,12) i
  UNION ALL SELECT 12000+i,10,1,(ARRAY['Osiedle Brzozowe','Zacisze','Słoneczny Zakątek','Parkowa Przystań'])[1+(i-1)%4] || ' – Demo ' || i FROM generate_series(1,8) i
  UNION ALL SELECT 12500+i,5,1,'Urząd Gminy – Demo ' || i FROM generate_series(1,5) i
)
INSERT INTO "Users" ("users_ID","users_login","users_password","users_typeID","users_statusID","users_identificationNumber","users_name")
SELECT id,'fixture-'||role||'-'||id||'@demo.invalid','disabled-'||gen_random_uuid(),role,status,'DEMO-FIXTURE-'||id,name FROM actors
ON CONFLICT ("users_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Users_Address" ("usersAddress_ID","usersAddress_userID","usersAddress_street","usersAddress_houseNumber","usersAddress_postCode","usersAddress_city","usersAddress_typeID","usersAddress_communityID","usersAddress_statusID")
SELECT u."users_ID",u."users_ID",(ARRAY['Brzozowa','Klonowa','Parkowa','Wrzosowa','Słoneczna','Rzeczna'])[1+u."users_ID"%6],
  (1+u."users_ID"%48)::text,'00-000',c."community_name",CASE WHEN u."users_typeID" >= 9 THEN 25 ELSE 3 END,c."community_ID",24
FROM "Users" u JOIN "Community" c ON c."community_ID"=1+(u."users_ID"-1)%5
WHERE u."users_ID" BETWEEN 10001 AND 12505 AND u."users_login" LIKE 'fixture-%@demo.invalid'
ON CONFLICT ("usersAddress_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Dumpster" ("dumpster_ID","dumpster_name","dumpster_description","dumpster_street","dumpster_city","dumpster_postCode","dumpster_communityID","dumpster_houseNumbers","dumpster_hasError","dumpster_statusID")
SELECT 13000+i,'Altana '||(ARRAY['Brzozowa','Klonowa','Słoneczna','Wrzosowa','Rzeczna','Lipowa','Ogrodowa','Kasztanowa'])[1+(i-1)%8]||' – '||c."community_name",
  'Fikcyjny punkt segregacji odpadów',(ARRAY['Brzozowa','Klonowa','Słoneczna','Wrzosowa','Rzeczna','Lipowa','Ogrodowa','Kasztanowa'])[1+(i-1)%8],
  c."community_name",'00-000',c."community_ID", (1+(i-1)%8*6)::text,i%13=0,27
FROM generate_series(1,40) i JOIN "Community" c ON c."community_ID"=1+(i-1)/8
ON CONFLICT ("dumpster_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Dumpster_Bin" ("dumpsterBin_ID","dumpsterBin_dumpsterID","dumpsterBin_typeID","dumpsterBin_isFull")
SELECT 130000+i*10+t-10,13000+i,t,(i*3+t)%11=0 FROM generate_series(1,40) i CROSS JOIN generate_series(11,15) t
ON CONFLICT ("dumpsterBin_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Dumpster_Owners" ("dumpsterOwners_ID","dumpsterOwners_ownerID","dumpsterOwners_dumpsterID","dumpsterOwners_statusID")
SELECT 13000+i,CASE WHEN i IN (1,3) THEN 9 WHEN i IN (2,4) THEN 10
  WHEN (i-1)%8 IN (0,2) THEN 11001+(i-1)/8 WHEN (i-1)%8 IN (1,3) THEN 12001+(i-1)/8 END,13000+i,17
FROM generate_series(1,40) i WHERE (i-1)%8 < 4
ON CONFLICT ("dumpsterOwners_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Users_Cards" ("usersCards_ID","usersCards_userID","usersCards_statusID","usersCards_number","usersCards_typeID","usersCards_dumpstersIDs")
SELECT 20000+i,10000+i,4,'DEMO-C-'||i,26,(13001+((i-1)%5)*8+((i-1)/5)%8)::text FROM generate_series(1,120) i
UNION ALL SELECT 21000+i,10000+i,CASE WHEN i%4=0 THEN 5 ELSE 4 END,'DEMO-Z-'||i,26,(13001+((i-1)%5)*8+((i-1)/5)%8)::text FROM generate_series(1,50) i
UNION ALL SELECT 23000+i,11000+i,4,'DEMO-F-'||i,26,(13001+((i-1)%5)*8)::text FROM generate_series(1,12) i
UNION ALL SELECT 24000+i,12000+i,4,'DEMO-S-'||i,26,(13002+((i-1)%5)*8)::text FROM generate_series(1,8) i
ON CONFLICT ("usersCards_ID") DO NOTHING;
-- seed-statement
INSERT INTO "HousingAssociation_Occupant" ("housingAssociationOccupant_ID","housingAssociationOccupant_occupantID","housingAssociationOccupant_associationID","housingAssociationOccupant_statusID")
SELECT 22000+i,10000+i,CASE WHEN (i-1)%5=0 THEN 10 ELSE 12001+(i-1)%5 END,22
FROM generate_series(1,50) i
ON CONFLICT ("housingAssociationOccupant_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Users_Cards" ("usersCards_ID","usersCards_userID","usersCards_statusID","usersCards_number","usersCards_typeID","usersCards_dumpstersIDs","usersCards_rentedToUserID")
SELECT 22000+i,CASE WHEN (i-1)%5=0 THEN 10 ELSE 12001+(i-1)%5 END,4,'DEMO-L-'||i,26,(13002+((i-1)%5)*8)::text,10000+i
FROM generate_series(1,25) i
ON CONFLICT ("usersCards_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Users_Contract" ("usersContract_ID","usersContract_userID","usersContract_number","usersContract_dateFrom","usersContract_dateTo","usersContract_statusID","usersContract_communityID")
SELECT 10000+i,10000+i,'DEMO-UM-'||i,CURRENT_DATE-400,CURRENT_DATE+730,15,1+(i-1)%5
FROM generate_series(1,120) i
ON CONFLICT ("usersContract_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Dumpster_Contract" ("dumpsterContract_ID","dumpsterContract_number","dumpsterContract_dumpsterID","dumpsterContract_dateFrom","dumpsterContract_dateTo","dumpsterContract_statusID","dumpsterContract_communityID")
SELECT 13000+i,'DEMO-ALT-'||i,13000+i,CURRENT_DATE-400,CURRENT_DATE+730,15,1+(i-1)/8
FROM generate_series(1,40) i
ON CONFLICT ("dumpsterContract_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Rate" ("rate_ID","rate_value","rate_typeID","rate_statusID","rate_userContractID","rate_dumpsterContractID")
SELECT 30000+i*10+t-10,(t-10)*0.5,t,13,10000+i,NULL::integer FROM generate_series(1,120) i CROSS JOIN generate_series(11,15) t
UNION ALL SELECT 40000+i*10+t-10,(t-10)*0.25,t,13,NULL::integer,13000+i FROM generate_series(1,40) i CROSS JOIN generate_series(11,15) t
ON CONFLICT ("rate_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Garbage" ("garbage_ID","garbage_usersID","garbage_dumpsterID","garbage_typeID","garbage_weight","garbage_date","garbage_cardID")
SELECT 100000+i*100+j,10000+i,13001+((i-1)%5)*8+((i-1)/5)%8,11+(i+j)%5,
  round((0.6+((i*7+j*13)%70)/10.0+((j/3)%4)*0.3)::numeric,2)::double precision,
  CURRENT_DATE-(j/3*30+j%3*8+i%6),20000+i
FROM generate_series(1,120) i CROSS JOIN generate_series(0,35) j
UNION ALL
SELECT 200000+r*100+j,r,CASE WHEN r=10 THEN 2 ELSE 1 END,11+(r+j)%5,
  round((0.8+((r*7+j*11)%90)/10.0)::numeric,2)::double precision,
  CURRENT_DATE-(j/3*30+j%3*8),r
FROM (VALUES (4),(9),(10)) roles(r) CROSS JOIN generate_series(0,35) j
ON CONFLICT ("garbage_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Cards_Applications" ("cardsApplications_ID","cardsApplications_dateAdded","cardsApplications_dateReviewed","cardsApplications_typeID","cardsApplications_reviewedBy","cardsApplications_userID","cardsApplications_statusID","cardsApplications_dumpstersIDs")
SELECT 25000+i,CURRENT_DATE-(i%90+3),CASE WHEN i%4 IN (1,2) THEN CURRENT_DATE-(i%90+1) END,16,
  CASE WHEN i%4 IN (1,2) THEN CASE WHEN (i-1)%5=0 THEN 5 ELSE 12501+(i-1)%5 END END,10000+i,
  (ARRAY[9,10,11,12])[1+i%4],(13001+((i-1)%5)*8+((i-1)/5)%8)::text
FROM generate_series(1,40) i
ON CONFLICT ("cardsApplications_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Address_Applications" ("addressApplications_ID","addressApplications_dateAdded","addressApplications_dateReviewed","addressApplications_typeID","addressApplications_reviewedBy","addressApplications_userID","addressApplications_statusID","addressApplications_street","addressApplications_houseNumber","addressApplications_postCode","addressApplications_addressTypeID","addressApplications_communityID","addressApplications_city","addressApplications_addressID")
SELECT 25000+i,CURRENT_DATE-(i%90+3),CASE WHEN i%4 IN (1,2) THEN CURRENT_DATE-(i%90+1) END,19,
  CASE WHEN i%4 IN (1,2) THEN CASE WHEN (i-1)%5=0 THEN 5 ELSE 12501+(i-1)%5 END END,10000+i,
  (ARRAY[9,10,11,12])[1+i%4],a."usersAddress_street",(50+i%12)::text,'00-000',3,a."usersAddress_communityID",a."usersAddress_city",a."usersAddress_ID"
FROM generate_series(31,70) i JOIN "Users_Address" a ON a."usersAddress_ID"=10000+i
ON CONFLICT ("addressApplications_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Dumpsters_Applications" ("dumpstersApplications_ID","dumpstersApplications_dateAdded","dumpstersApplications_dateReviewed","dumpstersApplications_typeID","dumpstersApplications_reviewedBy","dumpstersApplications_userID","dumpstersApplications_dumpsterID","dumpstersApplications_cardID","dumpstersApplications_statusID")
SELECT 25000+i,CURRENT_DATE-(i%90+3),CASE WHEN i%4 IN (1,2) THEN CURRENT_DATE-(i%90+1) END,20,
  CASE WHEN i%4 IN (1,2) THEN CASE WHEN (i-1)%5=0 THEN 5 ELSE 12501+(i-1)%5 END END,10000+i,
  13001+((i-1)%5)*8+(((i-1)/5+1)%8),20000+i,(ARRAY[9,10,11,12])[1+i%4]
FROM generate_series(61,100) i
ON CONFLICT ("dumpstersApplications_ID") DO NOTHING;
-- seed-statement
INSERT INTO "PersonalData_Applications" ("personalDataApplications_ID","personalDataApplications_dateAdded","personalDataApplications_dateReviewed","personalDataApplications_typeID","personalDataApplications_reviewedBy","personalDataApplications_userID","personalDataApplications_statusID","personalDataApplications_name")
SELECT 25000+i,CURRENT_DATE-(i%90+3),CASE WHEN i%4 IN (1,2) THEN CURRENT_DATE-(i%90+1) END,21,
  CASE WHEN i%4 IN (1,2) THEN CASE WHEN (i-1)%5=0 THEN 5 ELSE 12501+(i-1)%5 END END,10000+i,
  (ARRAY[9,10,11,12])[1+i%4],u."users_name"||' – aktualizacja demo'
FROM generate_series(81,120) i JOIN "Users" u ON u."users_ID"=10000+i
ON CONFLICT ("personalDataApplications_ID") DO NOTHING;
-- seed-statement
INSERT INTO "CardsBulk_Order" ("cardsBulkOrder_ID","cardsBulkOrder_userID","cardsBulkOrder_numOfCards","cardsBulkOrder_statusID","cardsBulkOrder_orderDate")
SELECT 26000+i,CASE WHEN i<=12 THEN 11000+i WHEN i<=20 THEN 12000+i-12 WHEN i%2=0 THEN 9 ELSE 10 END,
  5+i%8*5,19+i%3,CURRENT_DATE-(i*3)
FROM generate_series(1,26) i
ON CONFLICT ("cardsBulkOrder_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Users_Cards" ("usersCards_ID","usersCards_userID","usersCards_statusID","usersCards_number","usersCards_typeID","usersCards_dumpstersIDs")
VALUES (20125,4,4,'DEMO-4-ZAPASOWA',26,'13005')
ON CONFLICT ("usersCards_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Garbage" ("garbage_ID","garbage_usersID","garbage_dumpsterID","garbage_typeID","garbage_weight","garbage_date","garbage_cardID")
SELECT 300000+i*100+j,10000+i,13002+((i-1)%5)*8,11+(i+j)%5,
  (0.5+((i*3+j*5)%55)/10.0)::double precision,CURRENT_DATE-(j*30+i%7),22000+i
FROM generate_series(1,25) i CROSS JOIN generate_series(0,11) j
UNION ALL SELECT 310000+j,4,13005,11+j%5,(0.9+(j%8)/2.0)::double precision,CURRENT_DATE-(j*15),20125
FROM generate_series(0,23) j
ON CONFLICT ("garbage_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Cards_Applications" ("cardsApplications_ID","cardsApplications_dateAdded","cardsApplications_dateReviewed","cardsApplications_typeID","cardsApplications_reviewedBy","cardsApplications_userID","cardsApplications_statusID","cardsApplications_dumpstersIDs")
VALUES (25901,CURRENT_DATE-45,CURRENT_DATE-42,16,5,4,10,'13005'),
       (25902,CURRENT_DATE-21,CURRENT_DATE-18,16,5,4,11,'13006')
ON CONFLICT ("cardsApplications_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Address_Applications" ("addressApplications_ID","addressApplications_dateAdded","addressApplications_typeID","addressApplications_userID","addressApplications_statusID","addressApplications_street","addressApplications_houseNumber","addressApplications_postCode","addressApplications_addressTypeID","addressApplications_communityID","addressApplications_city","addressApplications_addressID")
VALUES (25901,CURRENT_DATE-4,19,4,9,'Demonstracyjna','4A','00-000',3,1,'Gmina Zielona',4)
ON CONFLICT ("addressApplications_ID") DO NOTHING;
-- seed-statement
INSERT INTO "Dumpsters_Applications" ("dumpstersApplications_ID","dumpstersApplications_dateAdded","dumpstersApplications_typeID","dumpstersApplications_userID","dumpstersApplications_dumpsterID","dumpstersApplications_cardID","dumpstersApplications_statusID")
VALUES (25901,CURRENT_DATE-2,20,4,13006,20125,9)
ON CONFLICT ("dumpstersApplications_ID") DO NOTHING;
-- seed-statement
INSERT INTO "PersonalData_Applications" ("personalDataApplications_ID","personalDataApplications_dateAdded","personalDataApplications_dateReviewed","personalDataApplications_typeID","personalDataApplications_reviewedBy","personalDataApplications_userID","personalDataApplications_statusID","personalDataApplications_name")
VALUES (25901,CURRENT_DATE-70,CURRENT_DATE-67,21,5,4,10,'Demo – Mieszkaniec'),
       (25902,CURRENT_DATE-1,NULL,21,NULL,4,9,'Demo – Mieszkaniec (aktualizacja)')
ON CONFLICT ("personalDataApplications_ID") DO NOTHING;
-- seed-statement
-- Dense, bounded history. Anchor to the original portfolio seed, not rerun
-- time: report dates are rebased on read for synthetic rows only.
INSERT INTO "Garbage" ("garbage_ID","garbage_usersID","garbage_dumpsterID","garbage_typeID","garbage_weight","garbage_date","garbage_cardID")
SELECT 400000+r*100+j,r,CASE WHEN r=10 THEN 2 ELSE 1 END,
  11+(r+j)%5,(700+((r*17+j*11)%85)*100)::double precision,
  anchor."garbage_date"::date-j,r
FROM "Garbage" anchor CROSS JOIN (VALUES (4),(9),(10)) roles(r) CROSS JOIN generate_series(0,89) j
WHERE anchor."garbage_ID"=200400
UNION ALL
SELECT 500000+i*100+j,10000+i,13001+((i-1)%5)*8+((i-1)/5)%8,
  11+(i+j)%5,(500+((i*11+j*7)%95)*100)::double precision,
  anchor."garbage_date"::date-(j*7+i%7),20000+i
FROM "Garbage" anchor CROSS JOIN generate_series(1,120) i CROSS JOIN generate_series(0,51) j
WHERE anchor."garbage_ID"=200400
ON CONFLICT ("garbage_ID") DO NOTHING;
-- seed-statement
-- Complete the earlier nine months for the public reporting identities.
INSERT INTO "Garbage" ("garbage_ID","garbage_usersID","garbage_dumpsterID","garbage_typeID","garbage_weight","garbage_date","garbage_cardID")
SELECT 600000+r*1000+j*10+t,r,CASE WHEN r=10 THEN 2 ELSE 1 END,
  11+(r+j+t)%5,(800+((r*17+j*11+t*13)%85)*100)::double precision,
  anchor."garbage_date"::date-(j*7+t),r
FROM "Garbage" anchor CROSS JOIN (VALUES (4),(9),(10)) roles(r)
CROSS JOIN generate_series(13,51) j CROSS JOIN generate_series(0,4) t
WHERE anchor."garbage_ID"=200400
ON CONFLICT ("garbage_ID") DO NOTHING;
-- seed-statement
-- Show a populated main-address tab as well as the existing branch tab.
INSERT INTO "Users_Address" ("usersAddress_ID","usersAddress_userID","usersAddress_street","usersAddress_houseNumber","usersAddress_postCode","usersAddress_city","usersAddress_typeID","usersAddress_communityID","usersAddress_statusID")
VALUES (26009,9,'Recyklingowa','9A','00-000','Gmina Zielona',24,1,24),
       (26010,10,'Osiedlowa','10A','00-000','Gmina Zielona',24,1,24)
ON CONFLICT ("usersAddress_ID") DO NOTHING;
