BEGIN;
SET LOCAL lock_timeout = '5s';

-- DropForeignKey
ALTER TABLE "Address_Applications" DROP CONSTRAINT "Address_Applications_addressApplications_addressID_fkey";

-- DropForeignKey
ALTER TABLE "Dumpster_Contract" DROP CONSTRAINT "Dumpster_Contract_dumpsterContract_dumpsterID_fkey";

-- CreateIndex
CREATE INDEX "Users_Address_usersAddress_userID_usersAddress_statusID_use_idx" ON "Users_Address"("usersAddress_userID", "usersAddress_statusID", "usersAddress_communityID");

-- CreateIndex
CREATE INDEX "Users_Address_usersAddress_communityID_usersAddress_statusI_idx" ON "Users_Address"("usersAddress_communityID", "usersAddress_statusID", "usersAddress_userID");

-- CreateIndex
CREATE UNIQUE INDEX "Users_Address_usersAddress_ID_usersAddress_userID_key" ON "Users_Address"("usersAddress_ID", "usersAddress_userID");

-- CreateIndex
CREATE INDEX "Users_Cards_usersCards_userID_idx" ON "Users_Cards"("usersCards_userID");

-- CreateIndex
CREATE INDEX "Users_Cards_usersCards_rentedToUserID_usersCards_statusID_idx" ON "Users_Cards"("usersCards_rentedToUserID", "usersCards_statusID");

-- CreateIndex
CREATE INDEX "Dumpster_dumpster_communityID_dumpster_statusID_idx" ON "Dumpster"("dumpster_communityID", "dumpster_statusID");

-- CreateIndex
CREATE UNIQUE INDEX "Dumpster_dumpster_ID_dumpster_communityID_key" ON "Dumpster"("dumpster_ID", "dumpster_communityID");

-- CreateIndex
CREATE INDEX "Garbage_garbage_usersID_garbage_date_garbage_typeID_idx" ON "Garbage"("garbage_usersID", "garbage_date", "garbage_typeID");

-- CreateIndex
CREATE INDEX "Garbage_garbage_dumpsterID_garbage_date_garbage_typeID_idx" ON "Garbage"("garbage_dumpsterID", "garbage_date", "garbage_typeID");

-- CreateIndex
CREATE INDEX "Cards_Applications_cardsApplications_statusID_cardsApplicat_idx" ON "Cards_Applications"("cardsApplications_statusID", "cardsApplications_userID");

-- CreateIndex
CREATE INDEX "Address_Applications_addressApplications_communityID_addres_idx" ON "Address_Applications"("addressApplications_communityID", "addressApplications_statusID");

-- CreateIndex
CREATE INDEX "Dumpsters_Applications_dumpstersApplications_dumpsterID_dum_idx" ON "Dumpsters_Applications"("dumpstersApplications_dumpsterID", "dumpstersApplications_statusID");

-- CreateIndex
CREATE INDEX "PersonalData_Applications_personalDataApplications_statusID_idx" ON "PersonalData_Applications"("personalDataApplications_statusID", "personalDataApplications_userID");

-- CreateIndex
CREATE INDEX "Rate_rate_userContractID_rate_statusID_idx" ON "Rate"("rate_userContractID", "rate_statusID");

-- CreateIndex
CREATE INDEX "Rate_rate_dumpsterContractID_rate_statusID_idx" ON "Rate"("rate_dumpsterContractID", "rate_statusID");

-- CreateIndex
CREATE INDEX "Dumpster_Contract_dumpsterContract_dumpsterID_dumpsterContr_idx" ON "Dumpster_Contract"("dumpsterContract_dumpsterID", "dumpsterContract_statusID");

-- CreateIndex
CREATE INDEX "Users_Contract_usersContract_userID_usersContract_community_idx" ON "Users_Contract"("usersContract_userID", "usersContract_communityID");

-- CreateIndex
CREATE INDEX "Dumpster_Bin_dumpsterBin_dumpsterID_idx" ON "Dumpster_Bin"("dumpsterBin_dumpsterID");

-- CreateIndex
CREATE INDEX "Dumpster_Owners_dumpsterOwners_ownerID_dumpsterOwners_statu_idx" ON "Dumpster_Owners"("dumpsterOwners_ownerID", "dumpsterOwners_statusID", "dumpsterOwners_dumpsterID");

-- AddForeignKey
ALTER TABLE "Address_Applications" ADD CONSTRAINT "Address_Applications_addressApplications_addressID_address_fkey" FOREIGN KEY ("addressApplications_addressID", "addressApplications_userID") REFERENCES "Users_Address"("usersAddress_ID", "usersAddress_userID") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpster_Contract" ADD CONSTRAINT "Dumpster_Contract_dumpsterContract_dumpsterID_dumpsterCont_fkey" FOREIGN KEY ("dumpsterContract_dumpsterID", "dumpsterContract_communityID") REFERENCES "Dumpster"("dumpster_ID", "dumpster_communityID") ON DELETE RESTRICT ON UPDATE NO ACTION;


-- A rate belongs to exactly one contract; reject ambiguous or orphan rates.
ALTER TABLE "Rate" ADD CONSTRAINT "Rate_exactly_one_contract_check"
  CHECK (num_nonnulls("rate_userContractID", "rate_dumpsterContractID") = 1);

COMMIT;
