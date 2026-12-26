-- CreateTable
CREATE TABLE "Users" (
    "users_ID" INTEGER NOT NULL,
    "users_login" TEXT NOT NULL,
    "users_password" TEXT NOT NULL,
    "users_typeID" INTEGER NOT NULL DEFAULT 4,
    "users_statusID" INTEGER NOT NULL DEFAULT 3,
    "users_identificationNumber" TEXT NOT NULL,
    "users_phoneNumber" TEXT,
    "users_name" TEXT NOT NULL,
    "users_PINnumber" TEXT,
    "users_recoveryToken" TEXT,

    CONSTRAINT "Users_pkey" PRIMARY KEY ("users_ID")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Users_Address" (
    "usersAddress_ID" INTEGER NOT NULL,
    "usersAddress_userID" INTEGER NOT NULL,
    "usersAddress_street" TEXT NOT NULL,
    "usersAddress_houseNumber" TEXT NOT NULL,
    "usersAddress_apartamentNumber" TEXT,
    "usersAddress_postCode" TEXT NOT NULL,
    "usersAddress_city" TEXT NOT NULL,
    "usersAddress_typeID" INTEGER NOT NULL,
    "usersAddress_communityID" INTEGER NOT NULL,
    "usersAddress_statusID" INTEGER NOT NULL DEFAULT 3,

    CONSTRAINT "Users_Address_pkey" PRIMARY KEY ("usersAddress_ID")
);

-- CreateTable
CREATE TABLE "Users_Cards" (
    "usersCards_ID" INTEGER NOT NULL,
    "usersCards_userID" INTEGER NOT NULL,
    "usersCards_statusID" INTEGER NOT NULL,
    "usersCards_number" TEXT NOT NULL,
    "usersCards_numberPIN" TEXT,
    "usersCards_rentedToUserID" INTEGER,
    "usersCards_typeID" INTEGER NOT NULL DEFAULT 26,
    "usersCards_dumpstersIDs" TEXT NOT NULL DEFAULT '',

    CONSTRAINT "Users_Cards_pkey" PRIMARY KEY ("usersCards_ID")
);

-- CreateTable
CREATE TABLE "Dumpster" (
    "dumpster_ID" INTEGER NOT NULL,
    "dumpster_name" TEXT NOT NULL,
    "dumpster_description" TEXT,
    "dumpster_street" TEXT NOT NULL,
    "dumpster_city" TEXT NOT NULL,
    "dumpster_postCode" TEXT NOT NULL,
    "dumpster_communityID" INTEGER NOT NULL,
    "dumpster_houseNumbers" TEXT NOT NULL,
    "dumpster_hasError" BOOLEAN NOT NULL DEFAULT false,
    "dumpster_statusID" INTEGER NOT NULL DEFAULT 27,

    CONSTRAINT "Dumpster_pkey" PRIMARY KEY ("dumpster_ID")
);

-- CreateTable
CREATE TABLE "Garbage" (
    "garbage_ID" INTEGER NOT NULL,
    "garbage_usersID" INTEGER NOT NULL,
    "garbage_dumpsterID" INTEGER NOT NULL,
    "garbage_typeID" INTEGER NOT NULL,
    "garbage_weight" DOUBLE PRECISION NOT NULL,
    "garbage_date" TIMESTAMP(3) NOT NULL,
    "garbage_cardID" INTEGER NOT NULL,

    CONSTRAINT "Garbage_pkey" PRIMARY KEY ("garbage_ID")
);

-- CreateTable
CREATE TABLE "Type" (
    "type_ID" INTEGER NOT NULL,
    "type_name" TEXT NOT NULL,
    "type_description" TEXT,
    "type_type" TEXT NOT NULL,

    CONSTRAINT "Type_pkey" PRIMARY KEY ("type_ID")
);

-- CreateTable
CREATE TABLE "Status" (
    "status_ID" INTEGER NOT NULL,
    "status_name" TEXT NOT NULL,
    "status_description" TEXT,
    "status_type" TEXT NOT NULL,

    CONSTRAINT "Status_pkey" PRIMARY KEY ("status_ID")
);

-- CreateTable
CREATE TABLE "Community" (
    "community_ID" INTEGER NOT NULL,
    "community_name" TEXT NOT NULL,
    "community_description" TEXT NOT NULL,
    "community_municipalityID" INTEGER NOT NULL,
    "community_voivodeshipID" INTEGER NOT NULL,

    CONSTRAINT "Community_pkey" PRIMARY KEY ("community_ID")
);

-- CreateTable
CREATE TABLE "Municipality" (
    "municipality_ID" INTEGER NOT NULL,
    "municipality_name" TEXT NOT NULL,
    "municipality_description" TEXT NOT NULL,
    "municipality_voivodeshipID" INTEGER NOT NULL,

    CONSTRAINT "Municipality_pkey" PRIMARY KEY ("municipality_ID")
);

-- CreateTable
CREATE TABLE "Voivodeship" (
    "voivodeship_ID" INTEGER NOT NULL,
    "voivodeship_name" TEXT NOT NULL,
    "voivodeship_description" TEXT,

    CONSTRAINT "Voivodeship_pkey" PRIMARY KEY ("voivodeship_ID")
);

-- CreateTable
CREATE TABLE "Cards_Applications" (
    "cardsApplications_ID" INTEGER NOT NULL,
    "cardsApplications_dateAdded" TIMESTAMP(3) NOT NULL,
    "cardsApplications_dateReviewed" TIMESTAMP(3),
    "cardsApplications_typeID" INTEGER NOT NULL,
    "cardsApplications_reviewedBy" INTEGER,
    "cardsApplications_userID" INTEGER NOT NULL,
    "cardsApplications_statusID" INTEGER NOT NULL,
    "cardsApplications_dumpstersIDs" TEXT NOT NULL,

    CONSTRAINT "Cards_Applications_pkey" PRIMARY KEY ("cardsApplications_ID")
);

-- CreateTable
CREATE TABLE "Address_Applications" (
    "addressApplications_ID" INTEGER NOT NULL,
    "addressApplications_dateAdded" TIMESTAMP(3) NOT NULL,
    "addressApplications_dateReviewed" TIMESTAMP(3),
    "addressApplications_typeID" INTEGER NOT NULL,
    "addressApplications_reviewedBy" INTEGER,
    "addressApplications_userID" INTEGER NOT NULL,
    "addressApplications_statusID" INTEGER NOT NULL,
    "addressApplications_street" TEXT NOT NULL,
    "addressApplications_houseNumber" TEXT NOT NULL,
    "addressApplications_apartamentNumber" TEXT,
    "addressApplications_postCode" TEXT NOT NULL,
    "addressApplications_addressTypeID" INTEGER NOT NULL,
    "addressApplications_communityID" INTEGER NOT NULL,
    "addressApplications_city" TEXT NOT NULL,
    "addressApplications_addressID" INTEGER,

    CONSTRAINT "Address_Applications_pkey" PRIMARY KEY ("addressApplications_ID")
);

-- CreateTable
CREATE TABLE "Dumpsters_Applications" (
    "dumpstersApplications_ID" INTEGER NOT NULL,
    "dumpstersApplications_dateAdded" TIMESTAMP(3) NOT NULL,
    "dumpstersApplications_dateReviewed" TIMESTAMP(3),
    "dumpstersApplications_reviewedBy" INTEGER,
    "dumpstersApplications_userID" INTEGER NOT NULL,
    "dumpstersApplications_dumpsterID" INTEGER NOT NULL,
    "dumpstersApplications_typeID" INTEGER NOT NULL,
    "dumpstersApplications_cardID" INTEGER NOT NULL,
    "dumpstersApplications_statusID" INTEGER NOT NULL,

    CONSTRAINT "Dumpsters_Applications_pkey" PRIMARY KEY ("dumpstersApplications_ID")
);

-- CreateTable
CREATE TABLE "PersonalData_Applications" (
    "personalDataApplications_ID" INTEGER NOT NULL,
    "personalDataApplications_dateAdded" TIMESTAMP(3) NOT NULL,
    "personalDataApplications_dateReviewed" TIMESTAMP(3),
    "personalDataApplications_typeID" INTEGER NOT NULL,
    "personalDataApplications_reviewedBy" INTEGER,
    "personalDataApplications_userID" INTEGER NOT NULL,
    "personalDataApplications_statusID" INTEGER NOT NULL,
    "personalDataApplications_name" TEXT NOT NULL,

    CONSTRAINT "PersonalData_Applications_pkey" PRIMARY KEY ("personalDataApplications_ID")
);

-- CreateTable
CREATE TABLE "Rate" (
    "rate_ID" INTEGER NOT NULL,
    "rate_value" DOUBLE PRECISION NOT NULL,
    "rate_dumpsterContractID" INTEGER,
    "rate_typeID" INTEGER NOT NULL,
    "rate_statusID" INTEGER NOT NULL DEFAULT 1,
    "rate_userContractID" INTEGER,

    CONSTRAINT "Rate_pkey" PRIMARY KEY ("rate_ID")
);

-- CreateTable
CREATE TABLE "Dumpster_Contract" (
    "dumpsterContract_ID" INTEGER NOT NULL,
    "dumpsterContract_number" TEXT NOT NULL,
    "dumpsterContract_dumpsterID" INTEGER NOT NULL,
    "dumpsterContract_dateFrom" TIMESTAMP(3) NOT NULL,
    "dumpsterContract_dateTo" TIMESTAMP(3) NOT NULL,
    "dumpsterContract_statusID" INTEGER NOT NULL,
    "dumpsterContract_communityID" INTEGER NOT NULL,

    CONSTRAINT "Dumpster_Contract_pkey" PRIMARY KEY ("dumpsterContract_ID")
);

-- CreateTable
CREATE TABLE "Users_Contract" (
    "usersContract_ID" INTEGER NOT NULL,
    "usersContract_userID" INTEGER NOT NULL,
    "usersContract_number" TEXT NOT NULL,
    "usersContract_dateFrom" TIMESTAMP(3) NOT NULL,
    "usersContract_dateTo" TIMESTAMP(3) NOT NULL,
    "usersContract_statusID" INTEGER NOT NULL,
    "usersContract_communityID" INTEGER NOT NULL,

    CONSTRAINT "Users_Contract_pkey" PRIMARY KEY ("usersContract_ID")
);

-- CreateTable
CREATE TABLE "Dumpster_Bin" (
    "dumpsterBin_ID" INTEGER NOT NULL,
    "dumpsterBin_dumpsterID" INTEGER NOT NULL,
    "dumpsterBin_isFull" BOOLEAN NOT NULL DEFAULT false,
    "dumpsterBin_typeID" INTEGER NOT NULL,

    CONSTRAINT "Dumpster_Bin_pkey" PRIMARY KEY ("dumpsterBin_ID")
);

-- CreateTable
CREATE TABLE "Dumpster_Owners" (
    "dumpsterOwners_ID" INTEGER NOT NULL,
    "dumpsterOwners_ownerID" INTEGER NOT NULL,
    "dumpsterOwners_dumpsterID" INTEGER NOT NULL,
    "dumpsterOwners_statusID" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "Dumpster_Owners_pkey" PRIMARY KEY ("dumpsterOwners_ID")
);

-- CreateTable
CREATE TABLE "CardsBulk_Order" (
    "cardsBulkOrder_ID" INTEGER NOT NULL,
    "cardsBulkOrder_userID" INTEGER NOT NULL,
    "cardsBulkOrder_numOfCards" INTEGER NOT NULL,
    "cardsBulkOrder_statusID" INTEGER NOT NULL DEFAULT 3,
    "cardsBulkOrder_orderDate" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CardsBulk_Order_pkey" PRIMARY KEY ("cardsBulkOrder_ID")
);

-- CreateTable
CREATE TABLE "HousingAssociation_Occupant" (
    "housingAssociationOccupant_ID" INTEGER NOT NULL,
    "housingAssociationOccupant_occupantID" INTEGER NOT NULL,
    "housingAssociationOccupant_associationID" INTEGER NOT NULL,
    "housingAssociationOccupant_statusID" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "HousingAssociation_Occupant_pkey" PRIMARY KEY ("housingAssociationOccupant_ID")
);

-- CreateIndex
CREATE UNIQUE INDEX "Users_users_ID_key" ON "Users"("users_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Users_users_login_key" ON "Users"("users_login");

-- CreateIndex
CREATE UNIQUE INDEX "Users_users_identificationNumber_key" ON "Users"("users_identificationNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Users_Address_usersAddress_ID_key" ON "Users_Address"("usersAddress_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Users_Cards_usersCards_ID_key" ON "Users_Cards"("usersCards_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Dumpster_dumpster_ID_key" ON "Dumpster"("dumpster_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Dumpster_dumpster_name_key" ON "Dumpster"("dumpster_name");

-- CreateIndex
CREATE UNIQUE INDEX "Garbage_garbage_ID_key" ON "Garbage"("garbage_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Type_type_ID_key" ON "Type"("type_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Status_status_ID_key" ON "Status"("status_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Community_community_ID_key" ON "Community"("community_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Municipality_municipality_ID_key" ON "Municipality"("municipality_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Voivodeship_voivodeship_ID_key" ON "Voivodeship"("voivodeship_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Cards_Applications_cardsApplications_ID_key" ON "Cards_Applications"("cardsApplications_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Address_Applications_addressApplications_ID_key" ON "Address_Applications"("addressApplications_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Dumpsters_Applications_dumpstersApplications_ID_key" ON "Dumpsters_Applications"("dumpstersApplications_ID");

-- CreateIndex
CREATE UNIQUE INDEX "PersonalData_Applications_personalDataApplications_ID_key" ON "PersonalData_Applications"("personalDataApplications_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Rate_rate_ID_key" ON "Rate"("rate_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Dumpster_Contract_dumpsterContract_ID_key" ON "Dumpster_Contract"("dumpsterContract_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Users_Contract_usersContract_ID_key" ON "Users_Contract"("usersContract_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Dumpster_Bin_dumpsterBin_ID_key" ON "Dumpster_Bin"("dumpsterBin_ID");

-- CreateIndex
CREATE UNIQUE INDEX "Dumpster_Owners_dumpsterOwners_ID_key" ON "Dumpster_Owners"("dumpsterOwners_ID");

-- CreateIndex
CREATE UNIQUE INDEX "CardsBulk_Order_cardsBulkOrder_ID_key" ON "CardsBulk_Order"("cardsBulkOrder_ID");

-- CreateIndex
CREATE UNIQUE INDEX "HousingAssociation_Occupant_housingAssociationOccupant_ID_key" ON "HousingAssociation_Occupant"("housingAssociationOccupant_ID");

-- AddForeignKey
ALTER TABLE "Users" ADD CONSTRAINT "Users_users_statusID_fkey" FOREIGN KEY ("users_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Users" ADD CONSTRAINT "Users_users_typeID_fkey" FOREIGN KEY ("users_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users_Address" ADD CONSTRAINT "Users_Address_usersAddress_communityID_fkey" FOREIGN KEY ("usersAddress_communityID") REFERENCES "Community"("community_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users_Address" ADD CONSTRAINT "Users_Address_usersAddress_statusID_fkey" FOREIGN KEY ("usersAddress_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Users_Address" ADD CONSTRAINT "Users_Address_usersAddress_typeID_fkey" FOREIGN KEY ("usersAddress_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users_Address" ADD CONSTRAINT "Users_Address_usersAddress_userID_fkey" FOREIGN KEY ("usersAddress_userID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users_Cards" ADD CONSTRAINT "Users_Cards_usersCards_rentedToUserID_fkey" FOREIGN KEY ("usersCards_rentedToUserID") REFERENCES "Users"("users_ID") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users_Cards" ADD CONSTRAINT "Users_Cards_usersCards_statusID_fkey" FOREIGN KEY ("usersCards_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users_Cards" ADD CONSTRAINT "Users_Cards_usersCards_typeID_fkey" FOREIGN KEY ("usersCards_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users_Cards" ADD CONSTRAINT "Users_Cards_usersCards_userID_fkey" FOREIGN KEY ("usersCards_userID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpster" ADD CONSTRAINT "Dumpster_dumpster_statusID_fkey" FOREIGN KEY ("dumpster_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dumpster" ADD CONSTRAINT "Dumpster_dumpster_communityID_fkey" FOREIGN KEY ("dumpster_communityID") REFERENCES "Community"("community_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Garbage" ADD CONSTRAINT "Garbage_garbage_cardID_fkey" FOREIGN KEY ("garbage_cardID") REFERENCES "Users_Cards"("usersCards_ID") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Garbage" ADD CONSTRAINT "Garbage_garbage_dumpsterID_fkey" FOREIGN KEY ("garbage_dumpsterID") REFERENCES "Dumpster"("dumpster_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Garbage" ADD CONSTRAINT "Garbage_garbage_typeID_fkey" FOREIGN KEY ("garbage_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Garbage" ADD CONSTRAINT "Garbage_garbage_usersID_fkey" FOREIGN KEY ("garbage_usersID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Community" ADD CONSTRAINT "Community_community_municipalityID_fkey" FOREIGN KEY ("community_municipalityID") REFERENCES "Municipality"("municipality_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Community" ADD CONSTRAINT "Community_community_voivodeshipID_fkey" FOREIGN KEY ("community_voivodeshipID") REFERENCES "Voivodeship"("voivodeship_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Municipality" ADD CONSTRAINT "Municipality_municipality_voivodeshipID_fkey" FOREIGN KEY ("municipality_voivodeshipID") REFERENCES "Voivodeship"("voivodeship_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Cards_Applications" ADD CONSTRAINT "Cards_Applications_cardsApplications_typeID_fkey" FOREIGN KEY ("cardsApplications_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cards_Applications" ADD CONSTRAINT "Cards_Applications_cardsApplications_reviewedBy_fkey" FOREIGN KEY ("cardsApplications_reviewedBy") REFERENCES "Users"("users_ID") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Cards_Applications" ADD CONSTRAINT "Cards_Applications_cardsApplications_statusID_fkey" FOREIGN KEY ("cardsApplications_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cards_Applications" ADD CONSTRAINT "Cards_Applications_cardsApplications_userID_fkey" FOREIGN KEY ("cardsApplications_userID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address_Applications" ADD CONSTRAINT "Address_Applications_addressApplications_addressID_fkey" FOREIGN KEY ("addressApplications_addressID") REFERENCES "Users_Address"("usersAddress_ID") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Address_Applications" ADD CONSTRAINT "Address_Applications_addressApplications_typeID_fkey" FOREIGN KEY ("addressApplications_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Address_Applications" ADD CONSTRAINT "Address_Applications_addressApplications_communityID_fkey" FOREIGN KEY ("addressApplications_communityID") REFERENCES "Community"("community_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address_Applications" ADD CONSTRAINT "Address_Applications_addressApplications_reviewedBy_fkey" FOREIGN KEY ("addressApplications_reviewedBy") REFERENCES "Users"("users_ID") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Address_Applications" ADD CONSTRAINT "Address_Applications_addressApplications_statusID_fkey" FOREIGN KEY ("addressApplications_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address_Applications" ADD CONSTRAINT "Address_Applications_addressApplications_addressTypeID_fkey" FOREIGN KEY ("addressApplications_addressTypeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address_Applications" ADD CONSTRAINT "Address_Applications_addressApplications_userID_fkey" FOREIGN KEY ("addressApplications_userID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dumpsters_Applications" ADD CONSTRAINT "Dumpsters_Applications_dumpstersApplications_cardID_fkey" FOREIGN KEY ("dumpstersApplications_cardID") REFERENCES "Users_Cards"("usersCards_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpsters_Applications" ADD CONSTRAINT "Dumpsters_Applications_dumpstersApplications_typeID_fkey" FOREIGN KEY ("dumpstersApplications_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpsters_Applications" ADD CONSTRAINT "Dumpsters_Applications_dumpstersApplications_dumpsterID_fkey" FOREIGN KEY ("dumpstersApplications_dumpsterID") REFERENCES "Dumpster"("dumpster_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpsters_Applications" ADD CONSTRAINT "Dumpsters_Applications_dumpstersApplications_reviewedBy_fkey" FOREIGN KEY ("dumpstersApplications_reviewedBy") REFERENCES "Users"("users_ID") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpsters_Applications" ADD CONSTRAINT "Dumpsters_Applications_dumpstersApplications_statusID_fkey" FOREIGN KEY ("dumpstersApplications_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dumpsters_Applications" ADD CONSTRAINT "Dumpsters_Applications_dumpstersApplications_userID_fkey" FOREIGN KEY ("dumpstersApplications_userID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PersonalData_Applications" ADD CONSTRAINT "PersonalData_Applications_personalDataApplications_typeID_fkey" FOREIGN KEY ("personalDataApplications_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PersonalData_Applications" ADD CONSTRAINT "PersonalData_Applications_personalDataApplications_reviewe_fkey" FOREIGN KEY ("personalDataApplications_reviewedBy") REFERENCES "Users"("users_ID") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "PersonalData_Applications" ADD CONSTRAINT "PersonalData_Applications_personalDataApplications_statusI_fkey" FOREIGN KEY ("personalDataApplications_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PersonalData_Applications" ADD CONSTRAINT "PersonalData_Applications_personalDataApplications_userID_fkey" FOREIGN KEY ("personalDataApplications_userID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rate" ADD CONSTRAINT "Rate_rate_dumpsterContractID_fkey" FOREIGN KEY ("rate_dumpsterContractID") REFERENCES "Dumpster_Contract"("dumpsterContract_ID") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Rate" ADD CONSTRAINT "Rate_rate_typeID_fkey" FOREIGN KEY ("rate_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Rate" ADD CONSTRAINT "Rate_rate_statusID_fkey" FOREIGN KEY ("rate_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Rate" ADD CONSTRAINT "Rate_rate_userContractID_fkey" FOREIGN KEY ("rate_userContractID") REFERENCES "Users_Contract"("usersContract_ID") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dumpster_Contract" ADD CONSTRAINT "Dumpster_Contract_dumpsterContract_communityID_fkey" FOREIGN KEY ("dumpsterContract_communityID") REFERENCES "Community"("community_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpster_Contract" ADD CONSTRAINT "Dumpster_Contract_dumpsterContract_dumpsterID_fkey" FOREIGN KEY ("dumpsterContract_dumpsterID") REFERENCES "Dumpster"("dumpster_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpster_Contract" ADD CONSTRAINT "Dumpster_Contract_dumpsterContract_statusID_fkey" FOREIGN KEY ("dumpsterContract_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users_Contract" ADD CONSTRAINT "Users_Contract_usersContract_communityID_fkey" FOREIGN KEY ("usersContract_communityID") REFERENCES "Community"("community_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Users_Contract" ADD CONSTRAINT "Users_Contract_usersContract_statusID_fkey" FOREIGN KEY ("usersContract_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Users_Contract" ADD CONSTRAINT "Users_Contract_usersContract_userID_fkey" FOREIGN KEY ("usersContract_userID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dumpster_Bin" ADD CONSTRAINT "Dumpster_Bin_dumpsterBin_dumpsterID_fkey" FOREIGN KEY ("dumpsterBin_dumpsterID") REFERENCES "Dumpster"("dumpster_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpster_Bin" ADD CONSTRAINT "Dumpster_Bin_dumpsterBin_typeID_fkey" FOREIGN KEY ("dumpsterBin_typeID") REFERENCES "Type"("type_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dumpster_Owners" ADD CONSTRAINT "Dumpster_Owners_dumpsterOwners_dumpsterID_fkey" FOREIGN KEY ("dumpsterOwners_dumpsterID") REFERENCES "Dumpster"("dumpster_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpster_Owners" ADD CONSTRAINT "Dumpster_Owners_dumpsterOwners_ownerID_fkey" FOREIGN KEY ("dumpsterOwners_ownerID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "Dumpster_Owners" ADD CONSTRAINT "Dumpster_Owners_dumpsterOwners_statusID_fkey" FOREIGN KEY ("dumpsterOwners_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardsBulk_Order" ADD CONSTRAINT "CardsBulk_Order_cardsBulkOrder_statusID_fkey" FOREIGN KEY ("cardsBulkOrder_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardsBulk_Order" ADD CONSTRAINT "CardsBulk_Order_cardsBulkOrder_userID_fkey" FOREIGN KEY ("cardsBulkOrder_userID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "HousingAssociation_Occupant" ADD CONSTRAINT "HousingAssociation_Occupant_housingAssociationOccupant_ass_fkey" FOREIGN KEY ("housingAssociationOccupant_associationID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "HousingAssociation_Occupant" ADD CONSTRAINT "HousingAssociation_Occupant_housingAssociationOccupant_occ_fkey" FOREIGN KEY ("housingAssociationOccupant_occupantID") REFERENCES "Users"("users_ID") ON DELETE RESTRICT ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "HousingAssociation_Occupant" ADD CONSTRAINT "HousingAssociation_Occupant_housingAssociationOccupant_sta_fkey" FOREIGN KEY ("housingAssociationOccupant_statusID") REFERENCES "Status"("status_ID") ON DELETE RESTRICT ON UPDATE CASCADE;

