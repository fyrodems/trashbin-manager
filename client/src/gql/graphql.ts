/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type AdminCardsOrdersVerifyAddMutationProps = {
  cardsBulkOrder_ID: number;
  cardsNumbers: Array<string>;
  isVerified: boolean;
};

export type AdminChangeOfficialAndSuperOfficialChangePasswordProps = {
  user_ID: number;
  user_confirmNewPassword: string;
  user_newPassword: string;
};

export type AdminDumpstersAddMutationProps = {
  bio_binsNumber: number;
  dumpster_city: string;
  dumpster_communityID: number;
  dumpster_description?: string | null | undefined;
  dumpster_houseNumbers: string;
  dumpster_name: string;
  dumpster_postCode: string;
  dumpster_street: string;
  glass_binsNumber: number;
  mixed_binsNumber: number;
  paper_binsNumber: number;
  plastic_binsNumber: number;
};

export type AdminDumpstersBinEditMutationProps = {
  dumpsterBin_ID: number;
  dumpsterBin_typeID: number;
};

export type AdminDumpstersDeleteMutationProps = {
  dumpster_ID: number;
};

export type AdminDumpstersEditMutationProps = {
  dumpster_ID: number;
  dumpster_city: string;
  dumpster_communityID: number;
  dumpster_description?: string | null | undefined;
  dumpster_hasError: boolean;
  dumpster_houseNumbers: string;
  dumpster_name: string;
  dumpster_postCode: string;
  dumpster_street: string;
};

export type AdminNewOfficialAddMutationProps = {
  usersAddress_apartamentNumber?: string | null | undefined;
  usersAddress_city: string;
  usersAddress_communityID: number;
  usersAddress_houseNumber: string;
  usersAddress_postCode: string;
  usersAddress_street: string;
  users_identificationNumber: string;
  users_login: string;
  users_name: string;
  users_password: string;
  users_phoneNumber: string;
  users_typeID?: number | null | undefined;
};

export type AdminOfficialsDeleteMutationProps = {
  user_ID: number;
};

export type AdminOwnersAddMutationProps = {
  dumpster_ID: number;
  user_ID: number;
};

export type AdminOwnersDeleteMutationProps = {
  dumpster_ID: number;
  user_ID: number;
};

export type AuthLoginMutationProps = {
  users_login: string;
  users_password: string;
};

export type AuthRegisterMutationProps = {
  usersAddress_apartamentNumber?: string | null | undefined;
  usersAddress_city: string;
  usersAddress_communityID: number;
  usersAddress_houseNumber: string;
  usersAddress_postCode: string;
  usersAddress_street: string;
  users_identificationNumber: string;
  users_login: string;
  users_name: string;
  users_password: string;
  users_phoneNumber?: string | null | undefined;
};

export type ChangePasswordMutationProps = {
  user_ID: number;
  user_newPassword: string;
};

export type CommonDumpstersGetQueryProps = {
  communities: Array<number>;
  ownerID?: number | null | undefined;
};

export type CommonUserDataGetQueryProps = {
  users_ID: number;
};

export type CompanyAddressAddMutationProps = {
  usersAddress_apartamentNumber?: string | null | undefined;
  usersAddress_city: string;
  usersAddress_communityID: number;
  usersAddress_houseNumber: string;
  usersAddress_postCode: string;
  usersAddress_street: string;
  usersAddress_typeID: number;
  usersAddress_userID: number;
};

export type CompanyAddressDeleteMutationProps = {
  usersAddress_ID: number;
  usersAddress_userID: number;
};

export type CompanyAddressEditMutationProps = {
  usersAddress_addressID: number;
  usersAddress_apartamentNumber?: string | null | undefined;
  usersAddress_city: string;
  usersAddress_communityID: number;
  usersAddress_houseNumber: string;
  usersAddress_postCode: string;
  usersAddress_street: string;
  usersAddress_typeID: number;
  usersAddress_userID: number;
};

export type CompanyCardsAddMutationProps = {
  numOfCards: number;
  userID: number;
};

export type CompanyCardsRentAddMutationProps = {
  cardID: number;
  userID: number;
};

export type CompanyCardsRentDeleteMutationProps = {
  cardID: number;
  userID: number;
};

export type CompanyDumpstersAddMutationProps = {
  card_ID: number;
  dumpster_ID: number;
  user_ID: number;
};

export type CompanyGarbageGetQueryProps = {
  company_ID: number;
  garbage_dateFrom: string;
  garbage_dateTo: string;
};

export type CompanyInfoProfileMutationProps = {
  email?: string | null | undefined;
  name?: string | null | undefined;
  phoneNumber?: string | null | undefined;
};

export type CompanyOccupantsAddMutationProps = {
  company_ID: number;
  occupant_ID: number;
};

export type CompanyOccupantsDeleteMutationProps = {
  connection_ID: number;
};

export type IsUserExistProps = {
  users_login: string;
};

export type OfficialAddAddressInfoApplicationsVerifyMutationProps = {
  addressApplications_ID: number;
  isVerified: boolean;
  reviewer: number;
  user_ID: number;
};

export type OfficialAddDumpstersApplicationsVerifyMutationProps = {
  card_ID: number;
  dumpster_ID: number;
  dumpstersApplications_ID: number;
  isVerified: boolean;
  reviewer: number;
};

export type OfficialAddressInfoAddMutationProps = {
  usersAddress_apartamentNumber?: string | null | undefined;
  usersAddress_city: string;
  usersAddress_communityID: number;
  usersAddress_houseNumber: string;
  usersAddress_postCode: string;
  usersAddress_street: string;
  usersAddress_typeID: number;
  usersAddress_userID: number;
};

export type OfficialAddressInfoDeleteMutationProps = {
  usersAddress_ID: number;
  usersAddress_userID: number;
};

export type OfficialAddressInfoEditMutationProps = {
  usersAddress_ID: number;
  usersAddress_apartamentNumber?: string | null | undefined;
  usersAddress_city: string;
  usersAddress_communityID: number;
  usersAddress_houseNumber: string;
  usersAddress_postCode: string;
  usersAddress_street: string;
  usersAddress_typeID: number;
};

export type OfficialApplicationsAddressInfoQueryProps = {
  users_data?: string | null | undefined;
};

export type OfficialApplicationsCardsQueryProps = {
  users_data?: string | null | undefined;
};

export type OfficialApplicationsDumpstersQueryProps = {
  users_data?: string | null | undefined;
};

export type OfficialApplicationsNewUsersQueryProps = {
  users_data?: string | null | undefined;
};

export type OfficialApplicationsUserInfoQueryProps = {
  users_data?: string | null | undefined;
};

export type OfficialBinGetQueryProps = {
  dumpsterBin_ID: number;
};

export type OfficialCardsAddMutationProps = {
  usersCards_number: string;
  usersCards_numberPIN?: string | null | undefined;
  /** id statusu karty */
  usersCards_statusID: number;
  usersCards_userID: number;
};

export type OfficialCardsApplicationsVerifyMutationProps = {
  card_number?: string | null | undefined;
  cardsApplications_ID: number;
  isVerified: boolean;
  reviewer: number;
  user_ID?: number | null | undefined;
};

export type OfficialCardsEditMutationProps = {
  usersCards_ID: number;
  usersCards_number: string;
  usersCards_numberPIN?: string | null | undefined;
  /** id statusu karty */
  usersCards_statusID: number;
};

export type OfficialContractsAddMutationProps = {
  dumpsterContract_communityID: number;
  dumpsterContract_dateFrom: string;
  dumpsterContract_dateTo: string;
  dumpsterContract_dumpsterID: number;
  dumpsterContract_number: string;
  dumpsterContract_statusID: number;
};

export type OfficialContractsArchivizeMutationProps = {
  dumpsterContract_ID: number;
};

export type OfficialContractsEditMutationProps = {
  dumpsterContract_ID: number;
  dumpsterContract_dateFrom: string;
  dumpsterContract_dateTo: string;
  dumpsterContract_dumpsterID: number;
  dumpsterContract_statusID: number;
};

export type OfficialCreateUserAddMutationProps = {
  usersAddress_apartamentNumber?: string | null | undefined;
  usersAddress_city: string;
  usersAddress_communityID: number;
  usersAddress_houseNumber: string;
  usersAddress_postCode: string;
  usersAddress_street: string;
  users_identificationNumber: string;
  users_login: string;
  users_name: string;
  users_password: string;
  users_phoneNumber?: string | null | undefined;
};

export type OfficialDeleteAddressInfoApplicationsVerifyMutationProps = {
  addressApplications_ID: number;
  isVerified: boolean;
  reviewer: number;
  userAddress_ID: number;
};

export type OfficialDeleteUserMutationProps = {
  user_ID: number;
};

export type OfficialDumpstersAddMutationProps = {
  card_ID: number;
  dumpster_ID: number;
};

export type OfficialDumpstersDeleteMutationProps = {
  card_ID: number;
  dumpster_ID: number;
};

export type OfficialEditAddressInfoApplicationsVerifyMutationProps = {
  addressApplications_ID: number;
  isVerified: boolean;
  reviewer: number;
  userAddress_ID: number;
};

export type OfficialEditUserInfoApplicationsVerifyMutationProps = {
  isVerified: boolean;
  personalDataApplications_ID: number;
  reviewer: number;
  user_ID: number;
};

export type OfficialNewUserApplicationVerifyMutationProps = {
  isVerified: boolean;
  userID: number;
};

export type OfficialRatesAddMutationProps = {
  rate_dumpsterContractID: number;
  rate_typeID: number;
  rate_value: number;
};

export type OfficialRatesDeleteMutationProps = {
  rate_ID: number;
};

export type OfficialRatesEditMutationProps = {
  rate_ID: number;
  rate_typeID: number;
  rate_value: number;
};

export type OfficialSelectedUserDataGetQueryProps = {
  /** Optional explicit address page size (1–100) */
  addressLimit?: number | null | undefined;
  /** Address page offset (0–10000) */
  addressOffset?: number | null | undefined;
  users_ID: number;
};

export type OfficialUserContractsAddMutationProps = {
  usersContract_communityID: number;
  usersContract_dateFrom: string;
  usersContract_dateTo: string;
  usersContract_number: string;
  usersContract_rateBio: number;
  usersContract_rateGlass: number;
  usersContract_rateMixed: number;
  usersContract_ratePaper: number;
  usersContract_ratePlastic: number;
  usersContract_statusID: number;
  usersContract_userID: number;
};

export type OfficialUserContractsArchivizeMutationProps = {
  usersContract_ID: number;
};

export type OfficialUserContractsEditMutationProps = {
  usersContract_ID: number;
  usersContract_dateFrom: string;
  usersContract_dateTo: string;
  usersContract_number: string;
  usersContract_rateBio: number;
  usersContract_rateGlass: number;
  usersContract_rateMixed: number;
  usersContract_ratePaper: number;
  usersContract_ratePlastic: number;
  usersContract_statusID: number;
};

export type OfficialUserInfoEditMutationProps = {
  newPassword?: string | null | undefined;
  oldPassword?: string | null | undefined;
  users_ID: number;
  users_identificationNumber: string;
  users_login: string;
  users_name: string;
  users_phoneNumber?: string | null | undefined;
  users_statusID: number;
};

export type OfficialUserInfoGetQueryProps = {
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  users_name?: string | null | undefined;
};

export type StatusEnum =
  | 'Blocked'
  | 'Error'
  | 'Success'
  | 'WaitingForApproval';

export type SuperOfficialNewOfficialAddMutationProps = {
  users_identificationNumber: string;
  users_login: string;
  users_name: string;
  users_password: string;
  users_phoneNumber?: string | null | undefined;
};

export type SuperOfficialOfficialDeleteMutationProps = {
  users_ID: number;
};

export type SuperOfficialOfficialEditMutationProps = {
  users_ID: number;
  users_confirmPassword?: string | null | undefined;
  users_identificationNumber: string;
  users_login: string;
  users_name: string;
  users_password?: string | null | undefined;
  users_phoneNumber?: string | null | undefined;
};

export type SuperOfficialOfficialRestoreMutationProps = {
  users_ID: number;
};

export type TerritorialCommunitiesGetQueryProps = {
  municipality_ID: number;
};

export type TerritorialFullDataGetQueryProps = {
  community_ID: number;
};

export type TerritorialMunicipalitiesGetQueryProps = {
  voivodeship_ID: number;
};

export type UserAddressInfoAddMutationProps = {
  usersAddress_apartamentNumber?: string | null | undefined;
  usersAddress_city: string;
  usersAddress_communityID: number;
  usersAddress_houseNumber: string;
  usersAddress_postCode: string;
  usersAddress_street: string;
  usersAddress_typeID: number;
  usersAddress_userID: number;
};

export type UserAddressInfoDeleteMutationProps = {
  usersAddress_addressID: number;
  usersAddress_userID: number;
};

export type UserAddressInfoEditMutationProps = {
  usersAddress_addressID?: number | null | undefined;
  usersAddress_apartamentNumber?: string | null | undefined;
  usersAddress_city: string;
  usersAddress_communityID: number;
  usersAddress_houseNumber: string;
  usersAddress_postCode: string;
  usersAddress_street: string;
  usersAddress_typeID: number;
  usersAddress_userID: number;
};

export type UserApplicationCancelMutationProps = {
  applicationCategory: string;
  application_ID: number;
};

export type UserCardsAddMutationProps = {
  dumpstersIDs: Array<number>;
  usersCards_numberPIN?: number | null | undefined;
  usersCards_userID: number;
};

export type UserCardsDeleteMutationProps = {
  usersCards_ID: number;
};

export type UserDumpstersAddMutationProps = {
  card_ID: number;
  dumpster_ID: number;
  user_ID: number;
};

export type UserDumpstersDeleteMutationProps = {
  card_ID: number;
  dumpster_ID: number;
};

export type UserGarbageGetQueryProps = {
  garbage_endDate: string;
  garbage_startDate: string;
};

export type UserIdProps = {
  user_ID: number;
  user_inputToken: string;
};

export type UserInfoContactsMutationProps = {
  users_login: string;
  users_phoneNumber?: string | null | undefined;
};

export type UserInfoPinMutationProps = {
  new: string;
};

export type UserInfoPasswordMutationProps = {
  new: string;
  old: string;
};

export type UserInfoProfileMutationProps = {
  name: string;
  user_ID: number;
};

export type CurrentUserQueryVariables = Exact<{ [key: string]: never; }>;


export type CurrentUserQuery = { user: { info: { get: { userType: number, basicInfo: { users_ID: number, users_statusID: number, users_name: string, users_identificationNumber: string, users_login: string, users_phoneNumber: string | null }, addressInfo: Array<{ usersAddress_communityID: number, usersAddress_typeID: number, usersAddress_ID: number, usersAddress_street: string, usersAddress_houseNumber: string, usersAddress_apartamentNumber: string | null, usersAddress_postCode: string, usersAddress_city: string } | null>, cards: Array<{ usersCards_ID: number, usersCards_number: string } | null>, dumpsters: Array<{ dumpster_ID: number, dumpster_name: string } | null> } | null } | null } | null };

export type AdminCardsOrdersGetQueryVariables = Exact<{ [key: string]: never; }>;


export type AdminCardsOrdersGetQuery = { admin: { cardsOrders: { get: Array<{ cardsBulkOrder_ID: number, cardsBulkOrder_statusID: number, cardsBulkOrder_orderDate: string, cardsBulkOrder_numOfCards: number, user: { users_name: string } }> | null } | null } | null };

export type AdminCardsOrdersVerifyAddMutationVariables = Exact<{
  props: AdminCardsOrdersVerifyAddMutationProps;
}>;


export type AdminCardsOrdersVerifyAddMutation = { admin: { cardsOrders: { verifyAdd: { status: { message: StatusEnum } } | null } | null } | null };

export type AdminDumpstersBinEditMutationVariables = Exact<{
  props: AdminDumpstersBinEditMutationProps;
}>;


export type AdminDumpstersBinEditMutation = { admin: { dumpsters: { bin: { status: { message: StatusEnum } } | null } | null } | null };

export type AdminDumpstersAddMutationVariables = Exact<{
  props: AdminDumpstersAddMutationProps;
}>;


export type AdminDumpstersAddMutation = { admin: { dumpsters: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type AdminDumpstersDeleteMutationVariables = Exact<{
  props: AdminDumpstersDeleteMutationProps;
}>;


export type AdminDumpstersDeleteMutation = { admin: { dumpsters: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type AdminDumpstersEditMutationVariables = Exact<{
  props: AdminDumpstersEditMutationProps;
}>;


export type AdminDumpstersEditMutation = { admin: { dumpsters: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type AdminDumpstersGet2QueryVariables = Exact<{ [key: string]: never; }>;


export type AdminDumpstersGet2Query = { admin: { dumpsters: { get: Array<{ dumpster_ID: number, dumpster_street: string, dumpster_city: string, dumpster_postCode: string, dumpster_communityID: number, dumpster_houseNumbers: string, dumpster_hasError: boolean, dumpster_name: string, dumpster_description: string | null, bins: Array<{ dumpsterBin_ID: number, dumpsterBin_typeID: number } | null>, owners: Array<{ users_name: string, users_ID: number } | null> }> | null } | null } | null };

export type AdminOwnersAddMutationVariables = Exact<{
  props: AdminOwnersAddMutationProps;
}>;


export type AdminOwnersAddMutation = { admin: { owners: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type AdminOfficialsAddMutationVariables = Exact<{
  props: AdminNewOfficialAddMutationProps;
}>;


export type AdminOfficialsAddMutation = { admin: { officials: { add: { status: { message: StatusEnum, description: string | null } } | null } | null } | null };

export type AdminOwnersDeleteMutationVariables = Exact<{
  props: AdminOwnersDeleteMutationProps;
}>;


export type AdminOwnersDeleteMutation = { admin: { owners: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type AdminChangePasswordMutationVariables = Exact<{
  props: AdminChangeOfficialAndSuperOfficialChangePasswordProps;
}>;


export type AdminChangePasswordMutation = { admin: { officials: { changePassword: { status: { message: StatusEnum } } | null } | null } | null };

export type AdminOfficialsDeleteMutationVariables = Exact<{
  props: AdminOfficialsDeleteMutationProps;
}>;


export type AdminOfficialsDeleteMutation = { admin: { officials: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type AdminOfficialsGetQueryVariables = Exact<{ [key: string]: never; }>;


export type AdminOfficialsGetQuery = { admin: { officials: { get: Array<{ users_ID: number, users_identificationNumber: string, users_phoneNumber: string | null, users_typeID: number, users_statusID: number, users_name: string, users_login: string, addresses: Array<{ usersAddress_street: string, usersAddress_houseNumber: string, usersAddress_city: string }> }> | null } | null } | null };

export type UserGarbageGetQueryVariables = Exact<{
  props: UserGarbageGetQueryProps;
}>;


export type UserGarbageGetQuery = { user: { garbage: { get: { result: { pieChart: { total: number, garbageTypes: Array<{ color: string, mass: number, type: string, typeID: number | null }> }, lineChart: Array<{ garbage_sum: number, garbage_typeID: number, month: string, monthIndex: number, waste_name: string, garbage_fullDate: string }> } } | null } | null } | null };

export type TerritorialDivisonMunicipalitiesQueryVariables = Exact<{
  props: TerritorialMunicipalitiesGetQueryProps;
}>;


export type TerritorialDivisonMunicipalitiesQuery = { territorialDivision: { municipalities: { get: Array<{ municipality_ID: number, municipality_name: string, municipality_description: string, municipality_voivodeshipID: number }> | null } | null } | null };

export type TerritorialDivisonCommunitiesQueryVariables = Exact<{
  props: TerritorialCommunitiesGetQueryProps;
}>;


export type TerritorialDivisonCommunitiesQuery = { territorialDivision: { communities: { get: Array<{ community_ID: number, community_name: string, community_description: string, community_municipalityID: number, community_voivodeshipID: number }> | null } | null } | null };

export type CompanyCardsAddMutationVariables = Exact<{
  props: CompanyCardsAddMutationProps;
}>;


export type CompanyCardsAddMutation = { company: { cards: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type CompanyCardsGetQueryVariables = Exact<{ [key: string]: never; }>;


export type CompanyCardsGetQuery = { company: { cards: { get: Array<{ cardsBulkOrder_ID: number, cardsBulkOrder_userID: number, cardsBulkOrder_numOfCards: number, cardsBulkOrder_statusID: number, cardsBulkOrder_orderDate: string }> | null } | null } | null };

export type CompanyOccupantsGetsQueryVariables = Exact<{ [key: string]: never; }>;


export type CompanyOccupantsGetsQuery = { company: { occupants: { get: Array<{ users_ID: number, users_login: string, users_name: string, users_identificationNumber: string, users_phoneNumber: string | null, users_statusID: number, connection_ID: number | null, addresses: Array<{ usersAddress_ID: number, usersAddress_userID: number, usersAddress_street: string, usersAddress_houseNumber: string, usersAddress_apartamentNumber: string | null, usersAddress_postCode: string, usersAddress_city: string, usersAddress_typeID: number, usersAddress_communityID: number, usersAddress_statusID: number } | null> | null }> | null } | null } | null };

export type CompanyCardsRentAddMutationVariables = Exact<{
  props: CompanyCardsRentAddMutationProps;
}>;


export type CompanyCardsRentAddMutation = { company: { cardsRent: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type CompanyCardsRentDeleteMutationVariables = Exact<{
  props: CompanyCardsRentDeleteMutationProps;
}>;


export type CompanyCardsRentDeleteMutation = { company: { cardsRent: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type CommonUserGetQueryVariables = Exact<{
  props: CommonUserDataGetQueryProps;
}>;


export type CommonUserGetQuery = { common: { user: { get: { basicInfo: { users_ID: number, users_login: string, users_name: string, users_identificationNumber: string, users_phoneNumber: string | null, users_statusID: number } } } | null } | null };

export type OfficialContractsAddMutationVariables = Exact<{
  props: OfficialContractsAddMutationProps;
}>;


export type OfficialContractsAddMutation = { official: { contracts: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialContractsArchivizeMutationVariables = Exact<{
  props: OfficialContractsArchivizeMutationProps;
}>;


export type OfficialContractsArchivizeMutation = { official: { contracts: { archivize: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialContractsEditMutationVariables = Exact<{
  props: OfficialContractsEditMutationProps;
}>;


export type OfficialContractsEditMutation = { official: { contracts: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialRatesAddMutationVariables = Exact<{
  props: OfficialRatesAddMutationProps;
}>;


export type OfficialRatesAddMutation = { official: { rates: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialRatesDeleteMutationVariables = Exact<{
  props: OfficialRatesDeleteMutationProps;
}>;


export type OfficialRatesDeleteMutation = { official: { rates: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialRatesEditMutationVariables = Exact<{
  props: OfficialRatesEditMutationProps;
}>;


export type OfficialRatesEditMutation = { official: { rates: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type CompanyOccupantsDeleteMutationVariables = Exact<{
  props: CompanyOccupantsDeleteMutationProps;
}>;


export type CompanyOccupantsDeleteMutation = { company: { occupants: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialUserGetsQueryVariables = Exact<{
  props: OfficialUserInfoGetQueryProps;
}>;


export type OfficialUserGetsQuery = { official: { users: { get: { result: Array<{ users_ID: number, users_login: string, users_name: string, users_identificationNumber: string, users_phoneNumber: string | null, users_statusID: number }> | null } | null } | null } | null };

export type CompanyOccupantsAddMutationVariables = Exact<{
  props: CompanyOccupantsAddMutationProps;
}>;


export type CompanyOccupantsAddMutation = { company: { occupants: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type CompanyAddressAddMutationVariables = Exact<{
  props: CompanyAddressAddMutationProps;
}>;


export type CompanyAddressAddMutation = { company: { addresses: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type CompanyAddressDeleteMutationVariables = Exact<{
  props: CompanyAddressDeleteMutationProps;
}>;


export type CompanyAddressDeleteMutation = { company: { addresses: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type CompanyAddressEditMutationVariables = Exact<{
  props: CompanyAddressEditMutationProps;
}>;


export type CompanyAddressEditMutation = { company: { addresses: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type TerritorialDivisonFullData2QueryVariables = Exact<{
  props: TerritorialFullDataGetQueryProps;
}>;


export type TerritorialDivisonFullData2Query = { territorialDivision: { fullData: { get: { community: { community_ID: number, community_name: string }, voivodeship: { voivodeship_ID: number, voivodeship_name: string }, municipality: { municipality_ID: number, municipality_name: string } } } | null } | null };

export type CompanyOccupantsGetQueryVariables = Exact<{ [key: string]: never; }>;


export type CompanyOccupantsGetQuery = { company: { addresses: { get: Array<{ usersAddress_ID: number, usersAddress_userID: number, usersAddress_street: string, usersAddress_houseNumber: string, usersAddress_apartamentNumber: string | null, usersAddress_postCode: string, usersAddress_city: string, usersAddress_typeID: number, usersAddress_communityID: number, usersAddress_statusID: number }> | null } | null } | null };

export type CompanyProfileUpdateMutationVariables = Exact<{
  props: CompanyInfoProfileMutationProps;
}>;


export type CompanyProfileUpdateMutation = { company: { info: { profile: { status: { message: StatusEnum } } } | null } | null };

export type CompanyGarbageGetQueryVariables = Exact<{
  props: CompanyGarbageGetQueryProps;
}>;


export type CompanyGarbageGetQuery = { company: { garbage: { get: Array<{ dumpsterID: number, garbage: { paper: number | null, glass: number | null, bio: number | null, plastic: number | null, mixed: number | null } }> | null } | null } | null };

export type CompanyDumpstersGetQueryVariables = Exact<{ [key: string]: never; }>;


export type CompanyDumpstersGetQuery = { company: { dumpsters: { get: Array<{ dumpster_ID: number, dumpster_name: string, dumpster_description: string | null, dumpster_street: string, dumpster_city: string, dumpster_postCode: string, dumpster_communityID: number, dumpster_houseNumbers: string, dumpster_hasError: boolean, contracts: Array<{ dumpsterContract_ID: number, dumpsterContract_number: string, dumpsterContract_dumpsterID: number, dumpsterContract_dateFrom: string, dumpsterContract_dateTo: string, dumpsterContract_statusID: number, dumpsterContract_communityID: number, rates: Array<{ rate_ID: number, rate_value: number, rate_dumpsterContractID: number | null, rate_typeID: number, rate_statusID: number, rate_userContractID: number | null } | null> | null } | null>, bins: Array<{ dumpsterBin_ID: number, dumpsterBin_dumpsterID: number, dumpsterBin_isFull: boolean, dumpsterBin_typeID: number } | null> }> | null } | null } | null };

export type OfficialBinGetQueryVariables = Exact<{
  props: OfficialBinGetQueryProps;
}>;


export type OfficialBinGetQuery = { official: { bins: { get: { dumpsterBin_ID: number, dumpsterBin_dumpsterID: number, dumpsterBin_isFull: boolean, dumpsterBin_typeID: number } | null } | null } | null };

export type LoginMutationVariables = Exact<{
  props: AuthLoginMutationProps;
}>;


export type LoginMutation = { auth: { login: { status: { message: StatusEnum } } } | null };

export type ChangePasswordMutationMutationVariables = Exact<{
  props: ChangePasswordMutationProps;
}>;


export type ChangePasswordMutationMutation = { user: { passwordRecovery: { resetPassword: { status: { message: StatusEnum } } } | null } | null };

export type UserRecoveryTokenQueryQueryVariables = Exact<{
  props: UserIdProps;
}>;


export type UserRecoveryTokenQueryQuery = { user: { passwordRecovery: { compare: boolean | null } | null } | null };

export type IsUserExistMutationVariables = Exact<{
  props: IsUserExistProps;
}>;


export type IsUserExistMutation = { user: { passwordRecovery: { get: number | null } | null } | null };

export type CreateUserMutationVariables = Exact<{
  props: AuthRegisterMutationProps;
}>;


export type CreateUserMutation = { auth: { register: { status: { message: StatusEnum } } } | null };

export type OfficialCreateUserAddMutationVariables = Exact<{
  props: OfficialCreateUserAddMutationProps;
}>;


export type OfficialCreateUserAddMutation = { official: { createUser: { add: { status: { message: StatusEnum } } } | null } | null };

export type OfficialCardsApplicationsVerifyMutationVariables = Exact<{
  props: OfficialCardsApplicationsVerifyMutationProps;
}>;


export type OfficialCardsApplicationsVerifyMutation = { official: { applications: { cards: { verify: { status: { message: StatusEnum } } | null } | null } | null } | null };

export type OfficialAddressInfoApplicationsVerifyDeleteMutationVariables = Exact<{
  props: OfficialDeleteAddressInfoApplicationsVerifyMutationProps;
}>;


export type OfficialAddressInfoApplicationsVerifyDeleteMutation = { official: { applications: { addressInfo: { verifyDelete: { status: { message: StatusEnum } } | null } | null } | null } | null };

export type OfficialDumpstersApplicationsVerifyAddMutationVariables = Exact<{
  props: OfficialAddDumpstersApplicationsVerifyMutationProps;
}>;


export type OfficialDumpstersApplicationsVerifyAddMutation = { official: { applications: { dumpsters: { verifyAdd: { status: { message: StatusEnum } } | null } | null } | null } | null };

export type OfficialAddressInfoApplicationsVerifyEditMutationVariables = Exact<{
  props: OfficialEditAddressInfoApplicationsVerifyMutationProps;
}>;


export type OfficialAddressInfoApplicationsVerifyEditMutation = { official: { applications: { addressInfo: { verifyEdit: { status: { message: StatusEnum } } | null } | null } | null } | null };

export type OfficialUserInfoApplicationsVerifyEditMutationVariables = Exact<{
  props: OfficialEditUserInfoApplicationsVerifyMutationProps;
}>;


export type OfficialUserInfoApplicationsVerifyEditMutation = { official: { applications: { userInfo: { verifyEdit: { status: { message: StatusEnum } } | null } | null } | null } | null };

export type OfficialAddressInfoApplicationsVerifyAddMutationVariables = Exact<{
  props: OfficialAddAddressInfoApplicationsVerifyMutationProps;
}>;


export type OfficialAddressInfoApplicationsVerifyAddMutation = { official: { applications: { addressInfo: { verifyAdd: { status: { message: StatusEnum } } | null } | null } | null } | null };

export type OfficialNewUserApplicationVerifyMutationVariables = Exact<{
  props: OfficialNewUserApplicationVerifyMutationProps;
}>;


export type OfficialNewUserApplicationVerifyMutation = { official: { applications: { newUser: { verify: { status: { message: StatusEnum } } | null } | null } | null } | null };

export type OfficialDumpstersGetQueryVariables = Exact<{ [key: string]: never; }>;


export type OfficialDumpstersGetQuery = { official: { dumpsters: { get: Array<{ dumpster_ID: number, dumpster_name: string, dumpster_description: string | null, dumpster_street: string, dumpster_city: string, dumpster_postCode: string, dumpster_communityID: number, dumpster_houseNumbers: string, dumpster_hasError: boolean, bins: Array<{ dumpsterBin_typeID: number, dumpsterBin_isFull: boolean } | null>, contracts: Array<{ dumpsterContract_dateTo: string, dumpsterContract_ID: number, dumpsterContract_number: string, dumpsterContract_dateFrom: string, dumpsterContract_statusID: number, dumpsterContract_dumpsterID: number, rates: Array<{ rate_ID: number, rate_typeID: number, rate_value: number, rate_statusID: number } | null> | null } | null> }> | null } | null } | null };

export type OfficialUserInfoEditMutationVariables = Exact<{
  props: OfficialUserInfoEditMutationProps;
}>;


export type OfficialUserInfoEditMutation = { official: { info: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialAddressInfoAddMutationVariables = Exact<{
  props: OfficialAddressInfoAddMutationProps;
}>;


export type OfficialAddressInfoAddMutation = { official: { address: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialCardsAddMutationVariables = Exact<{
  props: OfficialCardsAddMutationProps;
}>;


export type OfficialCardsAddMutation = { official: { cards: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialUserContractsAddMutationVariables = Exact<{
  props: OfficialUserContractsAddMutationProps;
}>;


export type OfficialUserContractsAddMutation = { official: { userContracts: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialUsersDeleteMutationVariables = Exact<{
  props: OfficialDeleteUserMutationProps;
}>;


export type OfficialUsersDeleteMutation = { official: { users: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialAddressInfoDeleteMutationVariables = Exact<{
  props: OfficialAddressInfoDeleteMutationProps;
}>;


export type OfficialAddressInfoDeleteMutation = { official: { address: { delete: { status: { message: StatusEnum, description: string | null } } | null } | null } | null };

export type OfficialAddressInfoEditMutationVariables = Exact<{
  props: OfficialAddressInfoEditMutationProps;
}>;


export type OfficialAddressInfoEditMutation = { official: { address: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialDumpstersAddMutationVariables = Exact<{
  props: OfficialDumpstersAddMutationProps;
}>;


export type OfficialDumpstersAddMutation = { official: { dumpsters: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type CommonDumpstersGet1QueryVariables = Exact<{
  props: CommonDumpstersGetQueryProps;
}>;


export type CommonDumpstersGet1Query = { common: { dumpsters: { get: Array<{ dumpster_ID: number, dumpster_name: string, dumpster_description: string | null, dumpster_street: string, dumpster_city: string, dumpster_postCode: string, dumpster_communityID: number, dumpster_houseNumbers: string, dumpster_hasError: boolean }> | null } | null } | null };

export type OfficialDumpstersDeleteMutationVariables = Exact<{
  props: OfficialDumpstersDeleteMutationProps;
}>;


export type OfficialDumpstersDeleteMutation = { official: { dumpsters: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialCardsEditMutationVariables = Exact<{
  props: OfficialCardsEditMutationProps;
}>;


export type OfficialCardsEditMutation = { official: { cards: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialUserContractsArchivizeMutationVariables = Exact<{
  props: OfficialUserContractsArchivizeMutationProps;
}>;


export type OfficialUserContractsArchivizeMutation = { official: { userContracts: { archivize: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialUserContractsEditMutationVariables = Exact<{
  props: OfficialUserContractsEditMutationProps;
}>;


export type OfficialUserContractsEditMutation = { official: { userContracts: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type SuperOfficialOfficialAddMutationVariables = Exact<{
  props: SuperOfficialNewOfficialAddMutationProps;
}>;


export type SuperOfficialOfficialAddMutation = { official: { officials: { add: { status: { message: StatusEnum, description: string | null } } | null } | null } | null };

export type SuperOfficialOfficialDeleteMutationVariables = Exact<{
  props: SuperOfficialOfficialDeleteMutationProps;
}>;


export type SuperOfficialOfficialDeleteMutation = { official: { officials: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type SuperOfficialOfficialEditMutationVariables = Exact<{
  props: SuperOfficialOfficialEditMutationProps;
}>;


export type SuperOfficialOfficialEditMutation = { official: { officials: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type SuperOfficialOfficialsGetQueryVariables = Exact<{ [key: string]: never; }>;


export type SuperOfficialOfficialsGetQuery = { official: { officials: { get: Array<{ users_ID: number, users_login: string, users_name: string, users_identificationNumber: string, users_phoneNumber: string | null, users_typeID: number, users_statusID: number, addresses: Array<{ usersAddress_ID: number, usersAddress_userID: number, usersAddress_street: string, usersAddress_houseNumber: string, usersAddress_apartamentNumber: string | null, usersAddress_postCode: string, usersAddress_city: string, usersAddress_typeID: number, usersAddress_communityID: number, usersAddress_statusID: number }> } | null> | null } | null } | null };

export type SuperOfficialOfficialRestoreMutationVariables = Exact<{
  props: SuperOfficialOfficialRestoreMutationProps;
}>;


export type SuperOfficialOfficialRestoreMutation = { official: { officials: { restore: { status: { message: StatusEnum } } | null } | null } | null };

export type OfficialApplicationsArchiveGetQueryVariables = Exact<{ [key: string]: never; }>;


export type OfficialApplicationsArchiveGetQuery = { official: { applications: { archive: { get: { addressApplications: Array<{ addressApplications_ID: number, addressApplications_typeID: number, addressApplications_addressTypeID: number, addressApplications_userName: string, addressApplications_statusID: number, addressApplications_dateAdded: string, addressApplications_userLogin: string, addressApplications_userIdentificationNumber: string, addressApplications_street: string, addressApplications_houseNumber: string, addressApplications_apartamentNumber: string | null, addressApplications_postCode: string, addressApplications_city: string, addressApplications_dateReviewed: string | null } | null>, dumpstersApplications: Array<{ dumpstersApplications_ID: number, dumpstersApplications_typeID: number, dumpstersApplications_userName: string, dumpstersApplications_statusID: number, dumpstersApplications_dateAdded: string, dumpstersApplications_userLogin: string, dumpstersApplications_userIdentificationNumber: string, dumpstersApplications_cardNumber: string, dumpstersApplications_dumpsterNumber: string, dumpstersApplications_dateReviewed: string | null } | null>, cardsApplications: Array<{ cardsApplications_ID: number, cardsApplications_typeID: number, cardsApplications_userName: string, cardsApplications_statusID: number, cardsApplications_dateAdded: string, cardsApplications_userLogin: string, cardsApplications_userIdentificationNumber: string, cardsApplications_dateReviewed: string | null } | null>, personalDataApplications: Array<{ personalDataApplications_ID: number, personalDataApplications_userName: string, personalDataApplications_statusID: number, personalDataApplications_dateAdded: string, personalDataApplications_userLogin: string, personalDataApplications_userIdentificationNumber: string, personalDataApplications_name: string, personalDataApplications_dateReviewed: string | null } | null> } } | null } | null } | null };

export type OfficialUserGetQueryVariables = Exact<{
  props: OfficialSelectedUserDataGetQueryProps;
}>;


export type OfficialUserGetQuery = { official: { user: { get: { result: { userType: number, basicInfo: { users_name: string, users_identificationNumber: string, users_login: string, users_phoneNumber: string | null, users_ID: number, users_statusID: number }, cards: Array<{ usersCards_statusID: number, usersCards_ID: number, usersCards_number: string, usersCards_numberPIN: string | null, dumpsters: Array<{ dumpster_name: string, dumpster_city: string, dumpster_street: string, dumpster_houseNumbers: string, dumpster_ID: number } | null> } | null>, addressInfo: Array<{ usersAddress_typeID: number, usersAddress_ID: number, usersAddress_street: string, usersAddress_houseNumber: string, usersAddress_apartamentNumber: string | null, usersAddress_postCode: string, usersAddress_city: string, usersAddress_communityID: number } | null>, contracts: { userContracts: Array<{ usersContract_ID: number, usersContract_userID: number, usersContract_number: string, usersContract_dateFrom: string, usersContract_dateTo: string, usersContract_statusID: number, usersContract_communityID: number, rates: { paper: number | null, plastic: number | null, glass: number | null, bio: number | null, mixed: number | null } | null }> | null, housingAssociationContracts: Array<{ dumpsterContract_ID: number, dumpsterContract_number: string, dumpsterContract_dumpsterID: number, dumpsterContract_dateFrom: string, dumpsterContract_dateTo: string, dumpsterContract_statusID: number, dumpsterContract_communityID: number, rates: { paper: number | null, plastic: number | null, glass: number | null, bio: number | null, mixed: number | null } | null }> | null } | null } } | null } | null } | null };

export type OfficialNewUsersApplicationGetQueryVariables = Exact<{
  props: OfficialApplicationsNewUsersQueryProps;
}>;


export type OfficialNewUsersApplicationGetQuery = { official: { applications: { newUser: { get: Array<{ users_ID: number, users_login: string, users_name: string, users_identificationNumber: string, users_phoneNumber: string | null, users_statusID: number, addresses: Array<{ usersAddress_street: string, usersAddress_houseNumber: string, usersAddress_apartamentNumber: string | null, usersAddress_postCode: string, usersAddress_city: string }> }> | null } | null } | null } | null };

export type OfficialUserInfoApplicationGetQueryVariables = Exact<{
  props: OfficialApplicationsUserInfoQueryProps;
}>;


export type OfficialUserInfoApplicationGetQuery = { official: { applications: { userInfo: { get: Array<{ personalDataApplications_ID: number, personalDataApplications_dateAdded: string, personalDataApplications_dateReviewed: string | null, personalDataApplications_typeID: number, personalDataApplications_reviewedBy: number | null, personalDataApplications_userID: number, personalDataApplications_statusID: number, personalDataApplications_name: string, personalDataApplications_oldName: string }> | null } | null } | null } | null };

export type OfficialCardsApplicationGetQueryVariables = Exact<{
  props: OfficialApplicationsCardsQueryProps;
}>;


export type OfficialCardsApplicationGetQuery = { official: { applications: { cards: { get: Array<{ cardsApplications_ID: number, cardsApplications_dateAdded: string, cardsApplications_dateReviewed: string | null, cardsApplications_typeID: number, cardsApplications_reviewedBy: number | null, cardsApplications_userID: number, cardsApplications_statusID: number, user: { users_name: string, users_ID: number }, dumpsters: Array<{ dumpster_ID: number, dumpster_name: string } | null> }> | null } | null } | null } | null };

export type OfficialDumpstersApplicationGetQueryVariables = Exact<{
  props: OfficialApplicationsDumpstersQueryProps;
}>;


export type OfficialDumpstersApplicationGetQuery = { official: { applications: { dumpsters: { get: Array<{ dumpstersApplications_ID: number, dumpstersApplications_dateAdded: string, dumpstersApplications_dateReviewed: string | null, dumpstersApplications_typeID: number, dumpstersApplications_reviewedBy: number | null, dumpstersApplications_userID: number, dumpstersApplications_dumpsterID: number, dumpstersApplications_statusID: number, dumpstersApplications_cardID: number, dumpstersApplications_dumpsterName: string, dumpstersApplications_userName: string, dumpstersApplications_cardNumber: string }> | null } | null } | null } | null };

export type OfficialAddressInfoApplicationGetQueryVariables = Exact<{
  props: OfficialApplicationsAddressInfoQueryProps;
}>;


export type OfficialAddressInfoApplicationGetQuery = { official: { applications: { addressInfo: { get: Array<{ addressApplications_ID: number, addressApplications_dateAdded: string, addressApplications_dateReviewed: string | null, addressApplications_typeID: number, addressApplications_reviewedBy: number | null, addressApplications_userID: number, addressApplications_statusID: number, addressApplications_street: string, addressApplications_houseNumber: string, addressApplications_apartamentNumber: string | null, addressApplications_postCode: string, addressApplications_city: string, addressApplications_addressTypeID: number, addressApplications_communityID: number, addressApplications_addressID: number | null, user: { users_ID: number, users_name: string } }> | null } | null } | null } | null };

export type OfficialAddressInfoApplicationGet3QueryVariables = Exact<{
  props: OfficialApplicationsAddressInfoQueryProps;
}>;


export type OfficialAddressInfoApplicationGet3Query = { official: { applications: { addressInfo: { get: Array<{ addressApplications_ID: number, addressApplications_dateAdded: string, addressApplications_dateReviewed: string | null, addressApplications_typeID: number, addressApplications_reviewedBy: number | null, addressApplications_userID: number, addressApplications_statusID: number, addressApplications_street: string, addressApplications_houseNumber: string, addressApplications_apartamentNumber: string | null, addressApplications_postCode: string, addressApplications_city: string, addressApplications_addressTypeID: number, addressApplications_communityID: number, addressApplications_addressID: number | null, user: { users_ID: number, users_name: string } }> | null } | null } | null } | null };

export type OfficialAddressInfoApplicationGet2QueryVariables = Exact<{
  props: OfficialApplicationsAddressInfoQueryProps;
}>;


export type OfficialAddressInfoApplicationGet2Query = { official: { applications: { addressInfo: { get: Array<{ addressApplications_ID: number, addressApplications_dateAdded: string, addressApplications_dateReviewed: string | null, addressApplications_typeID: number, addressApplications_reviewedBy: number | null, addressApplications_userID: number, addressApplications_statusID: number, addressApplications_street: string, addressApplications_houseNumber: string, addressApplications_apartamentNumber: string | null, addressApplications_postCode: string, addressApplications_city: string, addressApplications_addressTypeID: number, addressApplications_communityID: number, addressApplications_addressID: number | null, user: { users_ID: number, users_name: string } }> | null } | null } | null } | null };

export type UserApplicationCancelMutationVariables = Exact<{
  props: UserApplicationCancelMutationProps;
}>;


export type UserApplicationCancelMutation = { user: { applications: { cancel: { status: { message: StatusEnum } } | null } | null } | null };

export type UserApplicationsGetQueryVariables = Exact<{ [key: string]: never; }>;


export type UserApplicationsGetQuery = { user: { applications: { get: { cards: Array<{ cardsApplications_ID: number, cardsApplications_userID: number, cardsApplications_statusID: number, cardsApplications_typeID: number, cardsApplications_dateAdded: string, cardsApplications_dateReviewed: string | null }>, dumpsters: Array<{ dumpstersApplications_statusID: number, dumpstersApplications_typeID: number, dumpstersApplications_ID: number, dumpstersApplications_dateAdded: string, dumpstersApplications_cardID: number, dumpstersApplications_dumpsterID: number, dumpstersApplications_dateReviewed: string | null }>, address: Array<{ addressApplications_statusID: number, addressApplications_ID: number, addressApplications_typeID: number, addressApplications_addressTypeID: number, addressApplications_dateAdded: string, addressApplications_street: string, addressApplications_houseNumber: string, addressApplications_apartamentNumber: string | null, addressApplications_postCode: string, addressApplications_city: string, addressApplications_dateReviewed: string | null }>, personalData: Array<{ personalDataApplications_statusID: number, personalDataApplications_ID: number, personalDataApplications_dateAdded: string, personalDataApplications_name: string, personalDataApplications_dateReviewed: string | null }> } | null } | null } | null };

export type CommonDumpstersGetQueryVariables = Exact<{
  props: CommonDumpstersGetQueryProps;
}>;


export type CommonDumpstersGetQuery = { common: { dumpsters: { get: Array<{ dumpster_ID: number, dumpster_name: string, dumpster_description: string | null, dumpster_street: string, dumpster_city: string, dumpster_postCode: string, dumpster_communityID: number, dumpster_houseNumbers: string, dumpster_hasError: boolean }> | null } | null } | null };

export type UserDumpstersAddMutationVariables = Exact<{
  props: UserDumpstersAddMutationProps;
}>;


export type UserDumpstersAddMutation = { user: { dumpsters: { add: { status: { message: StatusEnum, description: string | null } } | null } | null } | null };

export type CompanyDumpstersAddMutationVariables = Exact<{
  props: CompanyDumpstersAddMutationProps;
}>;


export type CompanyDumpstersAddMutation = { company: { dumpsters: { add: { status: { message: StatusEnum, description: string | null } } | null } | null } | null };

export type CommonDumpstersGet5QueryVariables = Exact<{
  props: CommonDumpstersGetQueryProps;
}>;


export type CommonDumpstersGet5Query = { common: { dumpsters: { get: Array<{ dumpster_ID: number, dumpster_name: string, dumpster_description: string | null, dumpster_street: string, dumpster_city: string, dumpster_postCode: string, dumpster_communityID: number, dumpster_houseNumbers: string, dumpster_hasError: boolean }> | null } | null } | null };

export type UserCardsAddMutationVariables = Exact<{
  props: UserCardsAddMutationProps;
}>;


export type UserCardsAddMutation = { user: { cards: { add: { status: { message: StatusEnum } } | null } | null } | null };

export type UserCardsDeleteMutationVariables = Exact<{
  props: UserCardsDeleteMutationProps;
}>;


export type UserCardsDeleteMutation = { user: { cards: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type UserDumpstersDeleteMutationVariables = Exact<{
  props: UserDumpstersDeleteMutationProps;
}>;


export type UserDumpstersDeleteMutation = { user: { dumpsters: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type BaseDataUpdateMutationVariables = Exact<{
  props: UserInfoProfileMutationProps;
}>;


export type BaseDataUpdateMutation = { user: { info: { profile: { status: { message: StatusEnum } } } | null } | null };

export type ContactUpdateMutationVariables = Exact<{
  props: UserInfoContactsMutationProps;
}>;


export type ContactUpdateMutation = { user: { info: { contacts: { status: { message: StatusEnum } } } | null } | null };

export type PinUpdateMutationVariables = Exact<{
  props: UserInfoPinMutationProps;
}>;


export type PinUpdateMutation = { user: { info: { pin: { status: { message: StatusEnum } } } | null } | null };

export type PasswordUpdateMutationVariables = Exact<{
  props: UserInfoPasswordMutationProps;
}>;


export type PasswordUpdateMutation = { user: { info: { password: { status: { message: StatusEnum } } } | null } | null };

export type UserAddressInfoAddMutationVariables = Exact<{
  props: UserAddressInfoAddMutationProps;
}>;


export type UserAddressInfoAddMutation = { user: { addressInfo: { add: { status: { message: StatusEnum, description: string | null } } | null } | null } | null };

export type TerritorialDivisonFullData1QueryVariables = Exact<{
  props: TerritorialFullDataGetQueryProps;
}>;


export type TerritorialDivisonFullData1Query = { territorialDivision: { fullData: { get: { voivodeship: { voivodeship_ID: number, voivodeship_name: string, voivodeship_description: string | null }, municipality: { municipality_ID: number, municipality_name: string, municipality_description: string, municipality_voivodeshipID: number }, community: { community_ID: number, community_name: string, community_description: string, community_voivodeshipID: number, community_municipalityID: number } } } | null } | null };

export type UserAddressInfoDeleteMutationVariables = Exact<{
  props: UserAddressInfoDeleteMutationProps;
}>;


export type UserAddressInfoDeleteMutation = { user: { addressInfo: { delete: { status: { message: StatusEnum } } | null } | null } | null };

export type UserAddressInfoEditMutationVariables = Exact<{
  props: UserAddressInfoEditMutationProps;
}>;


export type UserAddressInfoEditMutation = { user: { addressInfo: { edit: { status: { message: StatusEnum } } | null } | null } | null };

export type CurrentUser1QueryVariables = Exact<{ [key: string]: never; }>;


export type CurrentUser1Query = { user: { info: { get: { userType: number, basicInfo: { users_ID: number }, cards: Array<{ usersCards_ID: number, usersCards_statusID: number, usersCards_number: string, usersCards_rentedToUserID: number | null, dumpsters: Array<{ dumpster_ID: number, dumpster_name: string, dumpster_city: string, dumpster_street: string, dumpster_houseNumbers: string } | null> } | null> } | null } | null } | null };

export type UserCardsInfoQueryVariables = Exact<{ [key: string]: never; }>;


export type UserCardsInfoQuery = { user: { card: { cardsAndDumpsters: Array<{ usersCards_ID: number, usersCards_number: string, dumpsters: Array<{ dumpster_city: string, dumpster_houseNumbers: string, dumpster_name: string, dumpster_street: string }> }> | null } | null } | null };

export type UserContractGetQueryVariables = Exact<{ [key: string]: never; }>;


export type UserContractGetQuery = { user: { contract: { get: { userContracts: Array<{ usersContract_ID: number, usersContract_userID: number, usersContract_number: string, usersContract_dateFrom: string, usersContract_dateTo: string, usersContract_statusID: number, usersContract_communityID: number, rates: { paper: number | null, plastic: number | null, glass: number | null, bio: number | null, mixed: number | null } | null }> | null, housingAssociationContracts: Array<{ dumpsterContract_ID: number, dumpsterContract_number: string, dumpsterContract_dumpsterID: number, dumpsterContract_dateFrom: string, dumpsterContract_dateTo: string, dumpsterContract_statusID: number, dumpsterContract_communityID: number, rates: { paper: number | null, plastic: number | null, glass: number | null, bio: number | null, mixed: number | null } | null }> | null } } | null } | null };


export const CurrentUserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CurrentUser"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userType"}},{"kind":"Field","name":{"kind":"Name","value":"basicInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_identificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_login"}},{"kind":"Field","name":{"kind":"Name","value":"users_phoneNumber"}}]}},{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersAddress_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_street"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_city"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersCards_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersCards_number"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CurrentUserQuery, CurrentUserQueryVariables>;
export const AdminCardsOrdersGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AdminCardsOrdersGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsOrders"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsBulkOrder_ID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsBulkOrder_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsBulkOrder_orderDate"}},{"kind":"Field","name":{"kind":"Name","value":"cardsBulkOrder_numOfCards"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_name"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminCardsOrdersGetQuery, AdminCardsOrdersGetQueryVariables>;
export const AdminCardsOrdersVerifyAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminCardsOrdersVerifyAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminCardsOrdersVerifyAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsOrders"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verifyAdd"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminCardsOrdersVerifyAddMutation, AdminCardsOrdersVerifyAddMutationVariables>;
export const AdminDumpstersBinEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminDumpstersBinEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminDumpstersBinEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminDumpstersBinEditMutation, AdminDumpstersBinEditMutationVariables>;
export const AdminDumpstersAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminDumpstersAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminDumpstersAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminDumpstersAddMutation, AdminDumpstersAddMutationVariables>;
export const AdminDumpstersDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminDumpstersDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminDumpstersDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminDumpstersDeleteMutation, AdminDumpstersDeleteMutationVariables>;
export const AdminDumpstersEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminDumpstersEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminDumpstersEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminDumpstersEditMutation, AdminDumpstersEditMutationVariables>;
export const AdminDumpstersGet2Document = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AdminDumpstersGet2"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_street"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_city"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_houseNumbers"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_hasError"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_description"}},{"kind":"Field","name":{"kind":"Name","value":"bins"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_typeID"}}]}},{"kind":"Field","name":{"kind":"Name","value":"owners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_ID"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminDumpstersGet2Query, AdminDumpstersGet2QueryVariables>;
export const AdminOwnersAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminOwnersAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminOwnersAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"owners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminOwnersAddMutation, AdminOwnersAddMutationVariables>;
export const AdminOfficialsAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminOfficialsAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminNewOfficialAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"officials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminOfficialsAddMutation, AdminOfficialsAddMutationVariables>;
export const AdminOwnersDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminOwnersDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminOwnersDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"owners"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminOwnersDeleteMutation, AdminOwnersDeleteMutationVariables>;
export const AdminChangePasswordDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminChangePassword"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminChangeOfficialAndSuperOfficialChangePasswordProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"officials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"changePassword"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminChangePasswordMutation, AdminChangePasswordMutationVariables>;
export const AdminOfficialsDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"AdminOfficialsDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AdminOfficialsDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"officials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminOfficialsDeleteMutation, AdminOfficialsDeleteMutationVariables>;
export const AdminOfficialsGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"AdminOfficialsGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"admin"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"officials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_identificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_phoneNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"users_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_login"}},{"kind":"Field","name":{"kind":"Name","value":"addresses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersAddress_street"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_city"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<AdminOfficialsGetQuery, AdminOfficialsGetQueryVariables>;
export const UserGarbageGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"UserGarbageGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserGarbageGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"garbage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"result"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pieChart"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"total"}},{"kind":"Field","name":{"kind":"Name","value":"garbageTypes"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"color"}},{"kind":"Field","name":{"kind":"Name","value":"mass"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"typeID"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"lineChart"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"garbage_sum"}},{"kind":"Field","name":{"kind":"Name","value":"garbage_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"month"}},{"kind":"Field","name":{"kind":"Name","value":"monthIndex"}},{"kind":"Field","name":{"kind":"Name","value":"waste_name"}},{"kind":"Field","name":{"kind":"Name","value":"garbage_fullDate"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserGarbageGetQuery, UserGarbageGetQueryVariables>;
export const TerritorialDivisonMunicipalitiesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TerritorialDivisonMunicipalities"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TerritorialMunicipalitiesGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"territorialDivision"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"municipalities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"municipality_ID"}},{"kind":"Field","name":{"kind":"Name","value":"municipality_name"}},{"kind":"Field","name":{"kind":"Name","value":"municipality_description"}},{"kind":"Field","name":{"kind":"Name","value":"municipality_voivodeshipID"}}]}}]}}]}}]}}]} as unknown as DocumentNode<TerritorialDivisonMunicipalitiesQuery, TerritorialDivisonMunicipalitiesQueryVariables>;
export const TerritorialDivisonCommunitiesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TerritorialDivisonCommunities"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TerritorialCommunitiesGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"territorialDivision"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"communities"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"community_ID"}},{"kind":"Field","name":{"kind":"Name","value":"community_name"}},{"kind":"Field","name":{"kind":"Name","value":"community_description"}},{"kind":"Field","name":{"kind":"Name","value":"community_municipalityID"}},{"kind":"Field","name":{"kind":"Name","value":"community_voivodeshipID"}}]}}]}}]}}]}}]} as unknown as DocumentNode<TerritorialDivisonCommunitiesQuery, TerritorialDivisonCommunitiesQueryVariables>;
export const CompanyCardsAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyCardsAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyCardsAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyCardsAddMutation, CompanyCardsAddMutationVariables>;
export const CompanyCardsGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CompanyCardsGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsBulkOrder_ID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsBulkOrder_userID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsBulkOrder_numOfCards"}},{"kind":"Field","name":{"kind":"Name","value":"cardsBulkOrder_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsBulkOrder_orderDate"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyCardsGetQuery, CompanyCardsGetQueryVariables>;
export const CompanyOccupantsGetsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CompanyOccupantsGets"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"occupants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_login"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_identificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_phoneNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"connection_ID"}},{"kind":"Field","name":{"kind":"Name","value":"addresses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersAddress_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_userID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_street"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_city"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_statusID"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyOccupantsGetsQuery, CompanyOccupantsGetsQueryVariables>;
export const CompanyCardsRentAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyCardsRentAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyCardsRentAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsRent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyCardsRentAddMutation, CompanyCardsRentAddMutationVariables>;
export const CompanyCardsRentDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyCardsRentDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyCardsRentDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsRent"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyCardsRentDeleteMutation, CompanyCardsRentDeleteMutationVariables>;
export const CommonUserGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CommonUserGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CommonUserDataGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"common"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"basicInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_login"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_identificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_phoneNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_statusID"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CommonUserGetQuery, CommonUserGetQueryVariables>;
export const OfficialContractsAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialContractsAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialContractsAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialContractsAddMutation, OfficialContractsAddMutationVariables>;
export const OfficialContractsArchivizeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialContractsArchivize"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialContractsArchivizeMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"archivize"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialContractsArchivizeMutation, OfficialContractsArchivizeMutationVariables>;
export const OfficialContractsEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialContractsEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialContractsEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialContractsEditMutation, OfficialContractsEditMutationVariables>;
export const OfficialRatesAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialRatesAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialRatesAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialRatesAddMutation, OfficialRatesAddMutationVariables>;
export const OfficialRatesDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialRatesDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialRatesDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialRatesDeleteMutation, OfficialRatesDeleteMutationVariables>;
export const OfficialRatesEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialRatesEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialRatesEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialRatesEditMutation, OfficialRatesEditMutationVariables>;
export const CompanyOccupantsDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyOccupantsDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyOccupantsDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"occupants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyOccupantsDeleteMutation, CompanyOccupantsDeleteMutationVariables>;
export const OfficialUserGetsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialUserGets"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialUserInfoGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"result"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_login"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_identificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_phoneNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_statusID"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialUserGetsQuery, OfficialUserGetsQueryVariables>;
export const CompanyOccupantsAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyOccupantsAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyOccupantsAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"occupants"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyOccupantsAddMutation, CompanyOccupantsAddMutationVariables>;
export const CompanyAddressAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyAddressAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyAddressAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addresses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyAddressAddMutation, CompanyAddressAddMutationVariables>;
export const CompanyAddressDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyAddressDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyAddressDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addresses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyAddressDeleteMutation, CompanyAddressDeleteMutationVariables>;
export const CompanyAddressEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyAddressEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyAddressEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addresses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyAddressEditMutation, CompanyAddressEditMutationVariables>;
export const TerritorialDivisonFullData2Document = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TerritorialDivisonFullData2"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TerritorialFullDataGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"territorialDivision"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fullData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"community"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"community_ID"}},{"kind":"Field","name":{"kind":"Name","value":"community_name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"voivodeship"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"voivodeship_ID"}},{"kind":"Field","name":{"kind":"Name","value":"voivodeship_name"}}]}},{"kind":"Field","name":{"kind":"Name","value":"municipality"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"municipality_ID"}},{"kind":"Field","name":{"kind":"Name","value":"municipality_name"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<TerritorialDivisonFullData2Query, TerritorialDivisonFullData2QueryVariables>;
export const CompanyOccupantsGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CompanyOccupantsGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addresses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersAddress_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_userID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_street"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_city"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_statusID"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyOccupantsGetQuery, CompanyOccupantsGetQueryVariables>;
export const CompanyProfileUpdateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyProfileUpdate"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyInfoProfileMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"profile"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyProfileUpdateMutation, CompanyProfileUpdateMutationVariables>;
export const CompanyGarbageGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CompanyGarbageGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyGarbageGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"garbage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsterID"}},{"kind":"Field","name":{"kind":"Name","value":"garbage"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"paper"}},{"kind":"Field","name":{"kind":"Name","value":"glass"}},{"kind":"Field","name":{"kind":"Name","value":"bio"}},{"kind":"Field","name":{"kind":"Name","value":"plastic"}},{"kind":"Field","name":{"kind":"Name","value":"mixed"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyGarbageGetQuery, CompanyGarbageGetQueryVariables>;
export const CompanyDumpstersGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CompanyDumpstersGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_description"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_street"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_city"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_houseNumbers"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_hasError"}},{"kind":"Field","name":{"kind":"Name","value":"contracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_number"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dumpsterID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dateFrom"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dateTo"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"rates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rate_ID"}},{"kind":"Field","name":{"kind":"Name","value":"rate_value"}},{"kind":"Field","name":{"kind":"Name","value":"rate_dumpsterContractID"}},{"kind":"Field","name":{"kind":"Name","value":"rate_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"rate_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"rate_userContractID"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"bins"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_dumpsterID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_isFull"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_typeID"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyDumpstersGetQuery, CompanyDumpstersGetQueryVariables>;
export const OfficialBinGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialBinGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialBinGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"bins"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_dumpsterID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_isFull"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_typeID"}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialBinGetQuery, OfficialBinGetQueryVariables>;
export const LoginDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"Login"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AuthLoginMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"auth"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"login"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]} as unknown as DocumentNode<LoginMutation, LoginMutationVariables>;
export const ChangePasswordMutationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ChangePasswordMutation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ChangePasswordMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"passwordRecovery"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"resetPassword"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ChangePasswordMutationMutation, ChangePasswordMutationMutationVariables>;
export const UserRecoveryTokenQueryDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"UserRecoveryTokenQuery"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserIDProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"passwordRecovery"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"compare"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}]}]}}]}}]}}]} as unknown as DocumentNode<UserRecoveryTokenQueryQuery, UserRecoveryTokenQueryQueryVariables>;
export const IsUserExistDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"IsUserExist"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"IsUserExistProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"passwordRecovery"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}]}]}}]}}]}}]} as unknown as DocumentNode<IsUserExistMutation, IsUserExistMutationVariables>;
export const CreateUserDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CreateUser"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"AuthRegisterMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"auth"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"register"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CreateUserMutation, CreateUserMutationVariables>;
export const OfficialCreateUserAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialCreateUserAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialCreateUserAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createUser"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialCreateUserAddMutation, OfficialCreateUserAddMutationVariables>;
export const OfficialCardsApplicationsVerifyDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialCardsApplicationsVerify"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialCardsApplicationsVerifyMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verify"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialCardsApplicationsVerifyMutation, OfficialCardsApplicationsVerifyMutationVariables>;
export const OfficialAddressInfoApplicationsVerifyDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialAddressInfoApplicationsVerifyDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialDeleteAddressInfoApplicationsVerifyMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verifyDelete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialAddressInfoApplicationsVerifyDeleteMutation, OfficialAddressInfoApplicationsVerifyDeleteMutationVariables>;
export const OfficialDumpstersApplicationsVerifyAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialDumpstersApplicationsVerifyAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialAddDumpstersApplicationsVerifyMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verifyAdd"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialDumpstersApplicationsVerifyAddMutation, OfficialDumpstersApplicationsVerifyAddMutationVariables>;
export const OfficialAddressInfoApplicationsVerifyEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialAddressInfoApplicationsVerifyEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialEditAddressInfoApplicationsVerifyMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verifyEdit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialAddressInfoApplicationsVerifyEditMutation, OfficialAddressInfoApplicationsVerifyEditMutationVariables>;
export const OfficialUserInfoApplicationsVerifyEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialUserInfoApplicationsVerifyEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialEditUserInfoApplicationsVerifyMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verifyEdit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialUserInfoApplicationsVerifyEditMutation, OfficialUserInfoApplicationsVerifyEditMutationVariables>;
export const OfficialAddressInfoApplicationsVerifyAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialAddressInfoApplicationsVerifyAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialAddAddressInfoApplicationsVerifyMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verifyAdd"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialAddressInfoApplicationsVerifyAddMutation, OfficialAddressInfoApplicationsVerifyAddMutationVariables>;
export const OfficialNewUserApplicationVerifyDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialNewUserApplicationVerify"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialNewUserApplicationVerifyMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"newUser"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verify"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialNewUserApplicationVerifyMutation, OfficialNewUserApplicationVerifyMutationVariables>;
export const OfficialDumpstersGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialDumpstersGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_description"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_street"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_city"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_houseNumbers"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_hasError"}},{"kind":"Field","name":{"kind":"Name","value":"bins"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterBin_isFull"}}]}},{"kind":"Field","name":{"kind":"Name","value":"contracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dateTo"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_number"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dateFrom"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dumpsterID"}},{"kind":"Field","name":{"kind":"Name","value":"rates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"rate_ID"}},{"kind":"Field","name":{"kind":"Name","value":"rate_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"rate_value"}},{"kind":"Field","name":{"kind":"Name","value":"rate_statusID"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialDumpstersGetQuery, OfficialDumpstersGetQueryVariables>;
export const OfficialUserInfoEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialUserInfoEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialUserInfoEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialUserInfoEditMutation, OfficialUserInfoEditMutationVariables>;
export const OfficialAddressInfoAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialAddressInfoAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialAddressInfoAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"address"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialAddressInfoAddMutation, OfficialAddressInfoAddMutationVariables>;
export const OfficialCardsAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialCardsAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialCardsAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialCardsAddMutation, OfficialCardsAddMutationVariables>;
export const OfficialUserContractsAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialUserContractsAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialUserContractsAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userContracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialUserContractsAddMutation, OfficialUserContractsAddMutationVariables>;
export const OfficialUsersDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialUsersDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialDeleteUserMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialUsersDeleteMutation, OfficialUsersDeleteMutationVariables>;
export const OfficialAddressInfoDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialAddressInfoDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialAddressInfoDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"address"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialAddressInfoDeleteMutation, OfficialAddressInfoDeleteMutationVariables>;
export const OfficialAddressInfoEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialAddressInfoEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialAddressInfoEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"address"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialAddressInfoEditMutation, OfficialAddressInfoEditMutationVariables>;
export const OfficialDumpstersAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialDumpstersAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialDumpstersAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialDumpstersAddMutation, OfficialDumpstersAddMutationVariables>;
export const CommonDumpstersGet1Document = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CommonDumpstersGet1"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CommonDumpstersGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"common"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_description"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_street"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_city"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_houseNumbers"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_hasError"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CommonDumpstersGet1Query, CommonDumpstersGet1QueryVariables>;
export const OfficialDumpstersDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialDumpstersDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialDumpstersDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialDumpstersDeleteMutation, OfficialDumpstersDeleteMutationVariables>;
export const OfficialCardsEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialCardsEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialCardsEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialCardsEditMutation, OfficialCardsEditMutationVariables>;
export const OfficialUserContractsArchivizeDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialUserContractsArchivize"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialUserContractsArchivizeMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userContracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"archivize"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialUserContractsArchivizeMutation, OfficialUserContractsArchivizeMutationVariables>;
export const OfficialUserContractsEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"OfficialUserContractsEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialUserContractsEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userContracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialUserContractsEditMutation, OfficialUserContractsEditMutationVariables>;
export const SuperOfficialOfficialAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SuperOfficialOfficialAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SuperOfficialNewOfficialAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"officials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<SuperOfficialOfficialAddMutation, SuperOfficialOfficialAddMutationVariables>;
export const SuperOfficialOfficialDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SuperOfficialOfficialDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SuperOfficialOfficialDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"officials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<SuperOfficialOfficialDeleteMutation, SuperOfficialOfficialDeleteMutationVariables>;
export const SuperOfficialOfficialEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SuperOfficialOfficialEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SuperOfficialOfficialEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"officials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<SuperOfficialOfficialEditMutation, SuperOfficialOfficialEditMutationVariables>;
export const SuperOfficialOfficialsGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"SuperOfficialOfficialsGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"officials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_login"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_identificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_phoneNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"users_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"addresses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersAddress_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_userID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_street"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_city"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_statusID"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<SuperOfficialOfficialsGetQuery, SuperOfficialOfficialsGetQueryVariables>;
export const SuperOfficialOfficialRestoreDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"SuperOfficialOfficialRestore"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"SuperOfficialOfficialRestoreMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"officials"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"restore"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<SuperOfficialOfficialRestoreMutation, SuperOfficialOfficialRestoreMutationVariables>;
export const OfficialApplicationsArchiveGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialApplicationsArchiveGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"archive"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressApplications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_addressTypeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_userName"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_userLogin"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_userIdentificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_street"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_city"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateReviewed"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_userName"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_userLogin"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_userIdentificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_cardNumber"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dumpsterNumber"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dateReviewed"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_userName"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_userName"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_userLogin"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_userIdentificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_dateReviewed"}}]}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_userName"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_userLogin"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_userIdentificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_name"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_dateReviewed"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialApplicationsArchiveGetQuery, OfficialApplicationsArchiveGetQueryVariables>;
export const OfficialUserGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialUserGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialSelectedUserDataGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"result"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userType"}},{"kind":"Field","name":{"kind":"Name","value":"basicInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_identificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_login"}},{"kind":"Field","name":{"kind":"Name","value":"users_phoneNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_statusID"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersCards_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"usersCards_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersCards_number"}},{"kind":"Field","name":{"kind":"Name","value":"usersCards_numberPIN"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_city"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_street"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_houseNumbers"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersAddress_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_street"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_city"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_communityID"}}]}},{"kind":"Field","name":{"kind":"Name","value":"contracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userContracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersContract_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_userID"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_number"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_dateFrom"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_dateTo"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"rates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"paper"}},{"kind":"Field","name":{"kind":"Name","value":"plastic"}},{"kind":"Field","name":{"kind":"Name","value":"glass"}},{"kind":"Field","name":{"kind":"Name","value":"bio"}},{"kind":"Field","name":{"kind":"Name","value":"mixed"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"housingAssociationContracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_number"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dumpsterID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dateFrom"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dateTo"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"rates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"paper"}},{"kind":"Field","name":{"kind":"Name","value":"plastic"}},{"kind":"Field","name":{"kind":"Name","value":"glass"}},{"kind":"Field","name":{"kind":"Name","value":"bio"}},{"kind":"Field","name":{"kind":"Name","value":"mixed"}}]}}]}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialUserGetQuery, OfficialUserGetQueryVariables>;
export const OfficialNewUsersApplicationGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialNewUsersApplicationGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialApplicationsNewUsersQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"newUser"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_login"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_identificationNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_phoneNumber"}},{"kind":"Field","name":{"kind":"Name","value":"users_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"addresses"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersAddress_street"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"usersAddress_city"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialNewUsersApplicationGetQuery, OfficialNewUsersApplicationGetQueryVariables>;
export const OfficialUserInfoApplicationGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialUserInfoApplicationGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialApplicationsUserInfoQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_dateReviewed"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_reviewedBy"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_userID"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_name"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_oldName"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialUserInfoApplicationGetQuery, OfficialUserInfoApplicationGetQueryVariables>;
export const OfficialCardsApplicationGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialCardsApplicationGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialApplicationsCardsQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_dateReviewed"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_reviewedBy"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_userID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_name"}},{"kind":"Field","name":{"kind":"Name","value":"users_ID"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialCardsApplicationGetQuery, OfficialCardsApplicationGetQueryVariables>;
export const OfficialDumpstersApplicationGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialDumpstersApplicationGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialApplicationsDumpstersQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dateReviewed"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_reviewedBy"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_userID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dumpsterID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_cardID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dumpsterName"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_userName"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_cardNumber"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialDumpstersApplicationGetQuery, OfficialDumpstersApplicationGetQueryVariables>;
export const OfficialAddressInfoApplicationGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialAddressInfoApplicationGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialApplicationsAddressInfoQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateReviewed"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_reviewedBy"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_userID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_street"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_city"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_addressTypeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_addressID"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialAddressInfoApplicationGetQuery, OfficialAddressInfoApplicationGetQueryVariables>;
export const OfficialAddressInfoApplicationGet3Document = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialAddressInfoApplicationGet3"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialApplicationsAddressInfoQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateReviewed"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_reviewedBy"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_userID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_street"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_city"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_addressTypeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_addressID"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialAddressInfoApplicationGet3Query, OfficialAddressInfoApplicationGet3QueryVariables>;
export const OfficialAddressInfoApplicationGet2Document = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"OfficialAddressInfoApplicationGet2"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"OfficialApplicationsAddressInfoQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"official"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateReviewed"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_reviewedBy"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_userID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_street"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_city"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_addressTypeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_addressID"}},{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}},{"kind":"Field","name":{"kind":"Name","value":"users_name"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<OfficialAddressInfoApplicationGet2Query, OfficialAddressInfoApplicationGet2QueryVariables>;
export const UserApplicationCancelDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UserApplicationCancel"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserApplicationCancelMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cancel"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserApplicationCancelMutation, UserApplicationCancelMutationVariables>;
export const UserApplicationsGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"UserApplicationsGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"applications"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_userID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"cardsApplications_dateReviewed"}}]}},{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_cardID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dumpsterID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_dateReviewed"}},{"kind":"Field","name":{"kind":"Name","value":"dumpstersApplications_ID"}}]}},{"kind":"Field","name":{"kind":"Name","value":"address"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_typeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_addressTypeID"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_street"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_houseNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_apartamentNumber"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_city"}},{"kind":"Field","name":{"kind":"Name","value":"addressApplications_dateReviewed"}}]}},{"kind":"Field","name":{"kind":"Name","value":"personalData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_ID"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_dateAdded"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_name"}},{"kind":"Field","name":{"kind":"Name","value":"personalDataApplications_dateReviewed"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserApplicationsGetQuery, UserApplicationsGetQueryVariables>;
export const CommonDumpstersGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CommonDumpstersGet"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CommonDumpstersGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"common"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_description"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_street"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_city"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_houseNumbers"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_hasError"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CommonDumpstersGetQuery, CommonDumpstersGetQueryVariables>;
export const UserDumpstersAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UserDumpstersAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserDumpstersAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserDumpstersAddMutation, UserDumpstersAddMutationVariables>;
export const CompanyDumpstersAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"CompanyDumpstersAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CompanyDumpstersAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"company"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CompanyDumpstersAddMutation, CompanyDumpstersAddMutationVariables>;
export const CommonDumpstersGet5Document = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CommonDumpstersGet5"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CommonDumpstersGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"common"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_description"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_street"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_city"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_postCode"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_houseNumbers"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_hasError"}}]}}]}}]}}]}}]} as unknown as DocumentNode<CommonDumpstersGet5Query, CommonDumpstersGet5QueryVariables>;
export const UserCardsAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UserCardsAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserCardsAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserCardsAddMutation, UserCardsAddMutationVariables>;
export const UserCardsDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UserCardsDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserCardsDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserCardsDeleteMutation, UserCardsDeleteMutationVariables>;
export const UserDumpstersDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UserDumpstersDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserDumpstersDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserDumpstersDeleteMutation, UserDumpstersDeleteMutationVariables>;
export const BaseDataUpdateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"BaseDataUpdate"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserInfoProfileMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"profile"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<BaseDataUpdateMutation, BaseDataUpdateMutationVariables>;
export const ContactUpdateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"ContactUpdate"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserInfoContactsMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contacts"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<ContactUpdateMutation, ContactUpdateMutationVariables>;
export const PinUpdateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PINUpdate"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserInfoPINMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"pin"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<PinUpdateMutation, PinUpdateMutationVariables>;
export const PasswordUpdateDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"PasswordUpdate"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserInfoPasswordMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"password"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<PasswordUpdateMutation, PasswordUpdateMutationVariables>;
export const UserAddressInfoAddDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UserAddressInfoAdd"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserAddressInfoAddMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"add"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}},{"kind":"Field","name":{"kind":"Name","value":"description"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserAddressInfoAddMutation, UserAddressInfoAddMutationVariables>;
export const TerritorialDivisonFullData1Document = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"TerritorialDivisonFullData1"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"TerritorialFullDataGetQueryProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"territorialDivision"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"fullData"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"voivodeship"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"voivodeship_ID"}},{"kind":"Field","name":{"kind":"Name","value":"voivodeship_name"}},{"kind":"Field","name":{"kind":"Name","value":"voivodeship_description"}}]}},{"kind":"Field","name":{"kind":"Name","value":"municipality"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"municipality_ID"}},{"kind":"Field","name":{"kind":"Name","value":"municipality_name"}},{"kind":"Field","name":{"kind":"Name","value":"municipality_description"}},{"kind":"Field","name":{"kind":"Name","value":"municipality_voivodeshipID"}}]}},{"kind":"Field","name":{"kind":"Name","value":"community"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"community_ID"}},{"kind":"Field","name":{"kind":"Name","value":"community_name"}},{"kind":"Field","name":{"kind":"Name","value":"community_description"}},{"kind":"Field","name":{"kind":"Name","value":"community_voivodeshipID"}},{"kind":"Field","name":{"kind":"Name","value":"community_municipalityID"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<TerritorialDivisonFullData1Query, TerritorialDivisonFullData1QueryVariables>;
export const UserAddressInfoDeleteDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UserAddressInfoDelete"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserAddressInfoDeleteMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"delete"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserAddressInfoDeleteMutation, UserAddressInfoDeleteMutationVariables>;
export const UserAddressInfoEditDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"UserAddressInfoEdit"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"props"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UserAddressInfoEditMutationProps"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"addressInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"edit"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"props"},"value":{"kind":"Variable","name":{"kind":"Name","value":"props"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"status"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"message"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserAddressInfoEditMutation, UserAddressInfoEditMutationVariables>;
export const CurrentUser1Document = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"CurrentUser1"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userType"}},{"kind":"Field","name":{"kind":"Name","value":"basicInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"users_ID"}}]}},{"kind":"Field","name":{"kind":"Name","value":"cards"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersCards_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersCards_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"usersCards_number"}},{"kind":"Field","name":{"kind":"Name","value":"usersCards_rentedToUserID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_city"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_street"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_houseNumbers"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<CurrentUser1Query, CurrentUser1QueryVariables>;
export const UserCardsInfoDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"UserCardsInfo"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"card"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"cardsAndDumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsters"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpster_city"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_houseNumbers"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_name"}},{"kind":"Field","name":{"kind":"Name","value":"dumpster_street"}}]}},{"kind":"Field","name":{"kind":"Name","value":"usersCards_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersCards_number"}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserCardsInfoQuery, UserCardsInfoQueryVariables>;
export const UserContractGetDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"UserContractGet"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"user"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"contract"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"get"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"userContracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"usersContract_ID"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_userID"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_number"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_dateFrom"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_dateTo"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"usersContract_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"rates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"paper"}},{"kind":"Field","name":{"kind":"Name","value":"plastic"}},{"kind":"Field","name":{"kind":"Name","value":"glass"}},{"kind":"Field","name":{"kind":"Name","value":"bio"}},{"kind":"Field","name":{"kind":"Name","value":"mixed"}}]}}]}},{"kind":"Field","name":{"kind":"Name","value":"housingAssociationContracts"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_ID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_number"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dumpsterID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dateFrom"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_dateTo"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_statusID"}},{"kind":"Field","name":{"kind":"Name","value":"dumpsterContract_communityID"}},{"kind":"Field","name":{"kind":"Name","value":"rates"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"paper"}},{"kind":"Field","name":{"kind":"Name","value":"plastic"}},{"kind":"Field","name":{"kind":"Name","value":"glass"}},{"kind":"Field","name":{"kind":"Name","value":"bio"}},{"kind":"Field","name":{"kind":"Name","value":"mixed"}}]}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<UserContractGetQuery, UserContractGetQueryVariables>;