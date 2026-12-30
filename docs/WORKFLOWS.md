# Product workflows

Trashbin Manager organizes waste shelter management around municipalities, residents and organizations. The following workflows summarize the existing functional documentation and domain structure; they are not a complete authorization audit.

## Roles

| Role | Main responsibilities |
| --- | --- |
| Resident | View waste records, cards and contracts; submit or cancel applications; manage selected profile settings |
| Official | Review applications, manage eligible municipal users and inspect shelters |
| SuperOfficial | Official capabilities plus creation of official accounts within the municipality |
| Company | Manage its shelters, cards, profile, contracts, rates and statistics |
| Housing cooperative | Organization workflows plus tenant relationships and lending access cards |
| Administrator | Manage shelters, owners, superOfficials and bulk card orders |

## Historical product workflows (not enabled in public demo)

The diagrams and write scenarios below describe legacy domain intent. The current public application only allows the role-scoped read workflows in the table further down. Disabled controls do not submit mutations.

### Resident application

```mermaid
flowchart TD
    A[Resident submits application] --> B[Municipal review]
    B --> C{Decision}
    C -->|Approved| D[Apply authorized change]
    C -->|Rejected| E[Record rejection]
```

Application models cover cards, addresses, dumpsters and personal data. The exact status values and transitions should be checked in the resolver and Prisma reference data.

## Organization access management

An organization manages its assigned shelters and available access cards. Housing cooperatives can associate occupants and lend cards. Organizations can request new cards in bulk; administrators review these orders.

## Waste statistics

Residents and organizations can inspect relevant waste records or statistics. Company UI includes report and chart components. Access to reports should be scoped to the requesting identity and its permitted resources.

## Suggested acceptance scenarios

| Scenario | Expected behavior to verify |
| --- | --- |
| Resident submits application | Request is visible to an eligible reviewer |
| Official approves or rejects request | State changes consistently and unauthorized users cannot decide |
| Resident blocks own card | Card state changes without affecting unrelated users |
| Organization assigns access | Only permitted cards and shelters can be associated |
| Cooperative lends card | Occupant association and access remain consistent |
| Administrator manages shelter | Ownership and bin details are validated |
| Cross-municipality access attempt | Unauthorized access is rejected server-side |

These scenarios are a proposed regression checklist, not evidence that automated tests already exist.

See [full English documentation](../documentationEN.md) or [Polish documentation](../documentationPL.md).

## Verified current demo workflows

| Role | Read-only acceptance paths |
| --- | --- |
| Resident | Dashboard charts and contracts, yearly/period report controls, access cards, profile, application list and status filtering |
| Official | Queue category/filter, search and paging, selected resident and history navigation, scoped shelters and archive |
| Superofficial | Shared official views and scoped official list |
| Company | Report period controls, address categories, assigned shelters, bins, contract expansion where present, cards and orders |
| Housing cooperative | Shared organization views plus occupants, card relationships and contract details |
| Administrator | Card orders, shelters, owners and officials; write controls disabled |

`smoke-ui`, `test-stage7a-ui`, `test-stage7d-ui`, and `test-stage7e-ui` provide overlapping regression coverage across these paths, error/empty states, role changes and responsive views. Not every legacy dialog is exercised or every fixture relation asserted in UI; the backend integration tests independently enforce representative scopes and integrity.

## Planned restoration

[Stage 8](STAGE8.md) is the active plan to restore these historical business workflows through isolated sandbox sessions, preserving all six roles. The current live demo does not perform those writes. PR A's source-level inventory and restoration contract follows below.

## Stage 8A — audited operation register

Source baseline: [`65a4f1ce9af25318302031bf4c8cc6f88aabce15`](https://github.com/fyrodems/trashbin-manager/tree/65a4f1ce9af25318302031bf4c8cc6f88aabce15), 2026-12-29. Static source audit against the English/Polish historical docs, PostgreSQL schema, Nexus exports and UI operation definitions. This is a restoration contract, **not an authorization allowlist or proof of working writes**. All writes remain disabled.

### Actor and state contract

R = resident (4); M = official/superofficial (5/6); S = superofficial (6); O = company/cooperative (9/10); H = cooperative only (10); A = administrator (7). Eligibility always means an active actor resolved in the validated leased slot, not a supplied user ID. The current implemented official scope is active **community IDs**, not every community within a municipality; do not broaden it implicitly. For global changes to a multi-community actor require all affected communities or refuse. Newly created accounts are synthetic domain actors, never selectable public login identities. Canonical six role actors, their roles, login and scope-bearing addresses are protected; read-only master remains immutable.

State vocabulary: applications pending 9 → accepted 10 / rejected 11 / cancelled 12; card active 4 → blocked 5; organization order pending 19 → accepted 20 / rejected 21; user active 1 / blocked 2 / awaiting approval 3; address active 24 / awaiting approval 25 / inactive 26; contract active 15 / archive 16; rate active 13 / inactive 14; ownership active 17 / inactive 18; occupant active 22 / inactive 23; shelter active 27 / inactive 28. Validate domain-specific type/status values against reference data, not just integer existence. Never accept arbitrary status changes from UI. For each row apply the shared acceptance cases in Security plus the group-specific positives/denials below. Status changes that are not listed remain denied pending explicit policy.

### Workflow policies and acceptance (target, not current behavior)

| Resolver group | PR / actor | Required object scope, validation, transition, atomic effect and negative case |
| --- | --- | --- |
| `admin/cardsOrders` | D; A | Pending organization order (19); approve once to 20 with exactly requested bounded number of unique cards, or reject to 21 with zero cards. Lock order; verify owner role/active, quota, sequence and rollback. |
| `admin/dumpsters` | D; A | Existing active shelter or valid community; create shelter + bins atomically; edit validated metadata; bin belongs to shelter; retire rather than delete and close owners/contracts/access/pending requests together. Preserve readings. Deny invalid community, repeated retirement and partial cascade. |
| `admin/officials` | D; A | Only noncanonical superofficial targets; create with synthetic account, permitted community and fixed role; block and retire scoped addresses atomically. Password endpoint deferred; deny resident/admin targets, duplicates and removal of canonical user. |
| `admin/owners` | D; A | Active shelter and eligible active company/cooperative (or explicitly approved municipal owner); unique active pair; remove only target pair, retire dependent access safely. Deny invalid owner and duplicate/foreign relation. |
| `auth` | Excluded; none | Credential login/registration remain local-only; no public signup, refresh or password authentication. Replace with server-controlled role picker and lease in B; test anonymous denial and canonical-only selection. |
| `company/addresses` | D; O | Derive owner from actor, exact active address and allowed organization address types; prevent duplicate/last required address removal; write address and history together. Deny other owner and wrong type/community. |
| `company/applications/cards` | D; O | Actor owns order; bounded positive integer quantity, one pending order per owner (19), atomic uniqueness/idempotency. Deny other user, excessive order and concurrent duplicates. |
| `company/cards` | D; H | Active owned card, eligible active occupant relationship and valid shelter links; lend only unassigned card, return only matching renter. Lock card and relation; close rental history. Deny other association and concurrent lend/return. |
| `company/dumpsters` | D; O | Owned active card and active shelter owned by same organization; grant/revoke normalized link; duplicate/no-op handling and renter eligibility. Never use resident scope or official role to substitute; add missing revoke operation after tests. |
| `company/houseAssociationsOccupants` | D; H | Only own active relationship and eligible synthetic resident with demonstrable address/contract eligibility; replace unscoped search with bounded scoped candidate lookup. Add/restore once; removal closes active rentals/access atomically. Deny guessed IDs and other association. |
| `company/info` | D; O | Own profile and validated mutable fields only; preserve canonical login/role/identity; profile and history atomic. PIN deferred until synthetic-only secret design; deny unrelated or protected fields. |
| `official/applications/addressInfo` | C; M | Pending (9) request; community and affected address both authorized, correct change type, current ownership, last mandatory address rule. Decide 10/11 with reviewer/time and target change in one transaction; denial/rollback on mismatched scope, stale or concurrent decisions. |
| `official/applications/cards` | C; M | Pending card request for resident; all requested shelters active and authorized and resident eligible. Decide atomically with unique generated card and normalized links, reviewer/time; reject creates no card. Deny mixed scope and repeated approval. |
| `official/applications/dumpsters` | C; M | Pending shelter request; prove resident/card ownership or valid rental, eligible active shelter and reviewer scope, correct change type. Decide once with link and reviewer/time; reject leaves access unchanged. |
| `official/applications/newUsers` | C; M | Synthetic pending resident in authorized community; activate with required address or reject as terminal without erasing history. No public registration. Deny nonresident, other community, canonical target and stale decision. |
| `official/applications/userInfo` | C; M | Pending resident name request with explicit community scope; approve only permitted fields, never activate/block by side effect; decision and profile change atomic. Deny cross-scope or repeated review. |
| `official/contracts` | C; M | Scoped active shelter, matching community, valid dates/number and domain status; create/edit/archive exact contract; no accidental overlaps, preserve historical rates. Delete is archive alias, retire duplicate API. Deny foreign contract and invalid dates. |
| `official/createUser` | C; M | Fixed synthetic resident role, generated non-login credentials/identifier, authorized community and initial address in one transaction. Reject duplicates, canonical identity collisions, out-of-scope address and partial creation. |
| `official/rates` | C; M | Rate belongs to scoped shelter contract, permitted waste type, finite nonnegative bounded value, one active rate per type; create/edit/retire with history semantics. Deny foreign contract, duplicate type and invalid values. |
| `official/selectedUser/addressMutation` | C; M | Resident plus exact currently scoped address; validate old and new community/ownership and type; never remove last required address. Atomic audit/application effects. Deny target outside scope or address belonging to different resident. |
| `official/selectedUser/cardMutation` | C; M | Resident card and all relevant shelter links in reviewer scope; derive status transitions, unique synthetic card number and normalized links. Block not hard-delete; cancel related pending requests in transaction. Deny rented/foreign card or arbitrary status/PIN payload. |
| `official/selectedUser/contractMutation` | C; M | Resident and contract community both authorized; dates/number valid, rate types/value validated; create/edit/archive with rates atomic, no orphan/mixed ownership or duplicate active rate; preserve history. |
| `official/selectedUser/dumpsterMutation` | C; M | Exact resident-owned card plus eligible active shelter in scope; grant/revoke normalized link, preserve other links; deny foreign/rented card or unrelated shelter and concurrent lost update. |
| `official/selectedUser/infoMutation` | C; M | Only eligible synthetic resident in scope, mutable profile fields; explicit allowed activate/block transitions, no canonical identity/status change or password reset. Global profile of multi-community resident requires all affected scopes or deny. |
| `official/selectedUser/mutation` | C; M | Scoped noncanonical resident only; block instead of delete; cancel pending requests, disable cards and preserve addresses/records consistently. Deny partial cross-community cascade and repeated block. |
| `official/superOfficial` | C; S | Create/manage role-5 synthetic officials only, in actor-authorized communities; all affected addresses in scope (not merely one historical address); block/restore atomically, no canonical/protected target or password reset. |
| `user/addressInfo` | C; R | Own active address for edit/delete, eligible community/type for add; submit pending (9) with immutable target and review community; prevent duplicate pending and last required address removal; supersede only own related pending requests atomically. |
| `user/applications` | C; R | Own pending application of valid category only; conditional 9→12 cancellation with no domain effect. Deny other owner, unknown type and terminal state; cancel/review race yields one winner. |
| `user/cards` | C; R | Own active resident card or eligible requested shelter(s); submit pending card request with explicit review community; block own non-rented card (4→5), cancel dependent pending requests and write history atomically. Deny foreign/rented/blocked card and invalid shelter. |
| `user/dumpsters` | C; R | Own active card, eligible active shelter; add creates pending request; remove existing link and history atomically (if approved policy), never mutate renter/other owner's card. Deny foreign shelter, duplicate pending and concurrent link loss. |
| `user/info` | C; R | Own allowed fields: name change through pending application, synthetic phone/contact update directly; preserve canonical login and identity, constrain fields. Password/PIN changes deferred; no credential flow. Deny other role, empty/invalid values and duplicate pending. |
| `user/recoveryPassword` | Excluded; none | Keep get null and resetPassword error; disabled proof/recovery flows stay closed, no account enumeration or external contact. Test both direct requests and /forgot. |

### Exact mutation resolver and UI trace

Paths are relative to [server/src/graphql/routes](../server/src/graphql/routes). Leaf identifiers are Nexus parent type + field; the full route is derived from the exported parent tree (e.g. `Mutation.official.applications.cards.verify`). UI operation names map to the typed GraphQL definitions in the cited client paths. A dash means no matching typed operation found, not permission to expose the leaf. The policy group above determines owning PR, actor, scope, effects and acceptance for **every** row; row-specific exceptions override defaults. All 70 source files are accounted for: 69 exported leaves and one orphan duplicate. No mutation is approved for the public master.

| Source resolver | Nexus leaf | UI operation / source component(s) | Exception or disposition |
| --- | --- | --- | --- |
| `admin/cardsOrders/mutation/mutation.verifyAdd.ts` | `AdminCardsOrdersMutation.verifyAdd` | `AdminCardsOrdersVerifyAdd` (AdminCardsOrders.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `admin/dumpsters/mutation/mutation.add.ts` | `AdminDumpstersMutation.add` | `AdminDumpstersAdd` (AdminDumpsterCreateForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `admin/dumpsters/mutation/mutation.delete.ts` | `AdminDumpstersMutation.delete` | `AdminDumpstersDelete` (AdminDumpsterDeleteForm.tsx) | Retire in transaction; preserve historical readings and contract data. |
| `admin/dumpsters/mutation/mutation.edit.ts` | `AdminDumpstersMutation.edit` | `AdminDumpstersEdit` (AdminDumpsterEditForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `admin/dumpsters/mutation/mutation.editBin.ts` | `AdminDumpstersMutation.bin` | `AdminDumpstersBinEdit` (AdminDumpsterBinEditForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `admin/officials/mutation/mutation.add.ts` | `AdminOfficialsMutation.add` | `AdminOfficialsAdd` (AdminOwnerAddForm.tsx); `AdminOfficialsAdd` (AdminOfficialCreateForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `admin/officials/mutation/mutation.changeOfficialPassword.ts` | `AdminOfficialsMutation.changePassword` | `AdminChangePassword` (AdminOfficialChangePasswordModal.tsx) | DEFER password change; no real authentication/credentials in demo. |
| `admin/officials/mutation/mutation.delete.ts` | `AdminOfficialsMutation.delete` | `AdminOfficialsDelete` (AdminOfficialDeleteForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `admin/owners/mutation/mutation.add.ts` | `AdminOwnersMutation.add` | `AdminOwnersAdd` (AdminOwnerAddForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `admin/owners/mutation/mutation.delete.ts` | `AdminOwnersMutation.delete` | `AdminOwnersDelete` (AdminOwnerDeleteForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `auth/mutation/mutation.login.ts` | `AuthMutation.login` | `Login` (LocalLoginView.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `auth/mutation/mutation.register.ts` | `AuthMutation.register` | `CreateUser` (RegisterView.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `company/addresses/mutation/mutation.address.add.ts` | `CompanyAddressMutation.add` | `CompanyAddressAdd` (CompanyAddressAdd.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `company/addresses/mutation/mutation.address.delete.ts` | `CompanyAddressMutation.delete` | `CompanyAddressDelete` (CompanyAddressDelete.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `company/addresses/mutation/mutation.address.edit.ts` | `CompanyAddressMutation.edit` | `CompanyAddressEdit` (CompanyAddressEdit.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `company/applications/cards/mutation.cards.add.ts` | `CompanyCardsMutation.add` | `CompanyCardsAdd` (CompanyCardsOrdersAdd.tsx) | ORPHAN: duplicate not exported by cards/index.ts or mutation/index.ts; remove after reference check; never register. |
| `company/applications/cards/mutation/mutation.cards.add.ts` | `CompanyCardsMutation.add` | `CompanyCardsAdd` (CompanyCardsOrdersAdd.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `company/cards/mutation/mutation.cardsRent.add.ts` | `CompanyCardsRentMutation.add` | `CompanyCardsRentAdd` (HousingAssociationAddOccupantAccess.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `company/cards/mutation/mutation.cardsRent.delete.ts` | `CompanyCardsRentMutation.delete` | `CompanyCardsRentDelete` (HousingAssociationDeleteOccupantAccess.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `company/dumpsters/mutation/mutation.add.ts` | `CompanyDumpstersMutation.add` | `CompanyDumpstersAdd` (UserAddDumpsterForm.tsx) | Add separate organization-owned revoke flow; no current company revoke leaf. |
| `company/houseAssociationsOccupants/mutation/mutation.add.ts` | `CompanyOccupantsMutation.add` | `CompanyOccupantsAdd` (CompanySearchUserList.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `company/houseAssociationsOccupants/mutation/mutation.delete.ts` | `CompanyOccupantsMutation.delete` | `CompanyOccupantsDelete` (CompanyOccupantsPanel.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `company/info/mutation/mutation.PINnumber.ts` | `CompanyInfoMutation.pin` | — | DEFER PIN; CompanyPINUpdate is commented out and uses an outdated input type. |
| `company/info/mutation/mutation.profile.ts` | `CompanyInfoMutation.profile` | `CompanyProfileUpdate` (CompanyProfileEdit.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/applications/addressInfo/mutation/mutation.verifyAdd.ts` | `OfficialAddressInfoApplicationsMutation.verifyAdd` | `OfficialAddressInfoApplicationsVerifyAdd` (OfficialApplicationNewAddress.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/applications/addressInfo/mutation/mutation.verifyDelete.ts` | `OfficialAddressInfoApplicationsMutation.verifyDelete` | `OfficialAddressInfoApplicationsVerifyDelete` (OfficialApplicationDeleteAddress.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/applications/addressInfo/mutation/mutation.verifyEdit.ts` | `OfficialAddressInfoApplicationsMutation.verifyEdit` | `OfficialAddressInfoApplicationsVerifyEdit` (OfficialApplicationEditAddressForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/applications/cards/mutation/mutation.verify.ts` | `OfficialCardsApplicationsMutation.verify` | `OfficialCardsApplicationsVerify` (OfficialApplicationCards.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/applications/dumpsters/mutation/mutation.verifyAdd.ts` | `OfficialDumpstersApplicationsMutation.verifyAdd` | `OfficialDumpstersApplicationsVerifyAdd` (OfficialApplicationDumpsterAdd.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/applications/newUsers/mutation/mutation.verify.ts` | `OfficialNewUserApplicationMutation.verify` | `OfficialNewUserApplicationVerify` (OfficialApplicationNewUsers.tsx) | Replace destructive rejection with retained terminal record. |
| `official/applications/userInfo/mutation/mutation.verifyEdit.ts` | `OfficialUserInfoApplicationsMutation.verifyEdit` | `OfficialUserInfoApplicationsVerifyEdit` (OfficialApplicationEditPersonalData.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/contracts/mutation/mutation.add.ts` | `OfficialContractsMutation.add` | `OfficialContractsAdd` (CompanyAddContractToDumpster.tsx); `OfficialContractsAdd` (OfficialAddContractToDumpster.tsx) | Company UI uses this official-only leaf; dedicated organization operation required in D. |
| `official/contracts/mutation/mutation.archivize.ts` | `OfficialContractsMutation.archivize` | `OfficialContractsArchivize` (CompanyDumpsterContractsCollapse.tsx); `OfficialContractsArchivize` (OfficialDumpsterContractsCollapse.tsx) | Company UI uses this official-only leaf; dedicated organization operation required in D. |
| `official/contracts/mutation/mutation.delete.ts` | `OfficialContractsMutation.delete` | — | Retire duplicate archive leaf; no corresponding active form. |
| `official/contracts/mutation/mutation.edit.ts` | `OfficialContractsMutation.edit` | `OfficialContractsEdit` (CompanyEditContract.tsx); `OfficialContractsEdit` (OfficialEditContract.tsx) | Company UI uses this official-only leaf; dedicated organization operation required in D. |
| `official/createUser/mutation/mutation.add.ts` | `OfficialCreateUserMutation.add` | `OfficialCreateUserAdd` (OfficialCreateUser.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/rates/mutation/mutation.add.ts` | `OfficialRatesMutation.add` | `OfficialRatesAdd` (CompanyAddRate.tsx); `OfficialRatesAdd` (OfficialAddRate.tsx) | Company UI uses this official-only leaf; dedicated organization operation required in D. |
| `official/rates/mutation/mutation.delete.ts` | `OfficialRatesMutation.delete` | `OfficialRatesDelete` (CompanyDeleteRate.tsx); `OfficialRatesDelete` (OfficialDeleteRate.tsx) | Company UI uses this official-only leaf; dedicated organization operation required in D. |
| `official/rates/mutation/mutation.edit.ts` | `OfficialRatesMutation.edit` | `OfficialRatesEdit` (CompanyEditRate.tsx); `OfficialRatesEdit` (OfficialEditRate.tsx) | Company UI uses this official-only leaf; dedicated organization operation required in D. |
| `official/selectedUser/addressMutation/mutation.address.add.ts` | `OfficialAddressInfoMutation.add` | `OfficialAddressInfoAdd` (OfficialCreateAddressForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/addressMutation/mutation.address.delete.ts` | `OfficialAddressInfoMutation.delete` | `OfficialAddressInfoDelete` (OfficialDeleteAddressInfo.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/addressMutation/mutation.address.edit.ts` | `OfficialAddressInfoMutation.edit` | `OfficialAddressInfoEdit` (OfficialPanelAddress.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/cardMutation/mutation.cards.add.ts` | `OfficialCardsMutation.add` | `OfficialCardsAdd` (OfficialCreateCardForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/cardMutation/mutation.cards.delete.ts` | `OfficialCardsMutation.delete` | — | Restore block behavior only via explicit reviewed operation; no matching form operation. |
| `official/selectedUser/cardMutation/mutation.cards.edit.ts` | `OfficialCardsMutation.edit` | `OfficialCardsEdit` (OfficialEditCardForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/contractMutation/mutation.add.ts` | `OfficialUserContractsMutation.add` | `OfficialUserContractsAdd` (OfficialCreateContract.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/contractMutation/mutation.archivize.ts` | `OfficialUserContractsMutation.archivize` | `OfficialUserContractsArchivize` (OfficialArchivizeContract.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/contractMutation/mutation.edit.ts` | `OfficialUserContractsMutation.edit` | `OfficialUserContractsEdit` (OfficialPanelUserContracts.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/dumpsterMutation/mutation.dumpster.add.ts` | `OfficialDumpstersMutation.add` | `OfficialDumpstersAdd` (OfficialCreateDumpsterForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/dumpsterMutation/mutation.dumpster.delete.ts` | `OfficialDumpstersMutation.delete` | `OfficialDumpstersDelete` (OfficialDeleteDumpster.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/selectedUser/infoMutation/mutation.info.edit.ts` | `OfficialUserInfoMutation.edit` | `OfficialUserInfoEdit` (OfficialActivateUser.tsx) | Split profile and status, remove credential fields; current UI activation uses same leaf. |
| `official/selectedUser/mutation/mutation.delete.ts` | `OfficialDeleteUserMutation.delete` | `OfficialUsersDelete` (OfficialDeleteUserForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/superOfficial/mutation/mutation.addOfficial.ts` | `SuperOfficialOfficialsMutation.add` | `SuperOfficialOfficialAdd` (SuperOfficialCreateOfficialForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/superOfficial/mutation/mutation.deleteOfficial.ts` | `SuperOfficialOfficialsMutation.delete` | `SuperOfficialOfficialDelete` (SuperOfficialDeleteOfficialForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `official/superOfficial/mutation/mutation.editOfficial.ts` | `SuperOfficialOfficialsMutation.edit` | `SuperOfficialOfficialEdit` (SuperOfficialEditOfficialForm.tsx) | Remove password edit and constrain all affected addresses. |
| `official/superOfficial/mutation/mutation.restoreOfficial.ts` | `SuperOfficialOfficialsMutation.restore` | `SuperOfficialOfficialRestore` (SuperOfficialPanel.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/addressInfo/mutation/mutation.address.add.ts` | `UserAddressInfoMutation.add` | `UserAddressInfoAdd` (UserCreateAddressForm.tsx); `UserAddressInfoAdd` (UserCreateCorrespondenceAddressForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/addressInfo/mutation/mutation.address.delete.ts` | `UserAddressInfoMutation.delete` | `UserAddressInfoDelete` (UserDeleteAddressForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/addressInfo/mutation/mutation.address.edit.ts` | `UserAddressInfoMutation.edit` | `UserAddressInfoEdit` (UserEditAddressForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/applications/mutation/mutation.cancel.ts` | `UserApplicationsMutation.cancel` | `UserApplicationCancel` (UserCancelApplicationForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/cards/mutation/mutation.add.ts` | `UserCardsMutation.add` | `UserCardsAdd` (UserCreateCardForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/cards/mutation/mutation.delete.ts` | `UserCardsMutation.delete` | `UserCardsDelete` (UserDeleteCardForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/dumpsters/mutation/mutation.add.ts` | `UserDumpstersMutation.add` | `UserDumpstersAdd` (UserAddDumpsterForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/dumpsters/mutation/mutation.delete.ts` | `UserDumpstersMutation.delete` | `UserDumpstersDelete` (UserDeleteDumpsterForm.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/info/mutation/mutation.contacts.ts` | `UserInfoMutation.contacts` | `ContactUpdate` (BaseDataUpdate.tsx) | Split contact field from canonical login; keep role-login immutable. UI needs synthetic editable contact replacement. |
| `user/info/mutation/mutation.password.ts` | `UserInfoMutation.password` | `PasswordUpdate` (PasswordUpdate.tsx) | DEFER credential change; canonical role picker replaces password workflow. |
| `user/info/mutation/mutation.pin.ts` | `UserInfoMutation.pin` | `PINUpdate` (PINUpdate.tsx) | DEFER secret/PIN change until review; no plaintext or authentication. |
| `user/info/mutation/mutation.profile.ts` | `UserInfoMutation.profile` | `BaseDataUpdate` (BaseDataUpdate.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/recoveryPassword/mutation/mutation.changePassword.ts` | `UserRecoveryMutation.resetPassword` | `ChangePasswordMutation` (ChangePassword.tsx) | Rewrite/validate under group policy; keep closed until tested. |
| `user/recoveryPassword/mutation/mutation.isUserExist.ts` | `UserRecoveryMutation.get` | `IsUserExist` (RecoveryByEmail.tsx) | Rewrite/validate under group policy; keep closed until tested. |

### Read resolver inventory and route coverage

The 35 query resolver files below are retained for existing role-scoped reads, except recovery/verification placeholders (not authentication proof). Every resolver needs the same lease-selected Prisma client as the writes. Re-run existing read/relationship/limit tests against two isolated slots; test newly created or changed entities and historical records after each mutation. No broad resident search for organizations.

| Namespace | Query source paths (relative to server/src/graphql/routes; query leaf generally get) |
| --- | --- |
| admin | `admin/cardsOrders/query/query.get.ts`, `admin/dumpsters/query/query.search.ts`, `admin/officials/query/query.get.ts` |
| common | `common/dumpsters/query/query.get.ts`, `common/user/query/query.get.ts` |
| company | `company/addresses/query/query.get.ts`, `company/applications/cards/query/query.get.ts`, `company/dumpsters/query/query.get.ts`, `company/garbage/query/query.get.ts`, `company/houseAssociationsOccupants/query/query.get.ts` |
| official | `official/applications/addressInfo/query/query.get.ts`, `official/applications/applicationsArchive/query/query.get.ts`, `official/applications/cards/query/query.get.ts`, `official/applications/dumpsters/query/query.get.ts`, `official/applications/newUsers/query/query.get.ts`, `official/applications/userInfo/query/query.get.ts`, `official/bins/query/query.get.ts`, `official/dumpsters/query/query.get.ts`, `official/selectedUser/query/query.get.ts`, `official/superOfficial/query/query.get.ts`, `official/usersList/query.get.ts` |
| territorialDivision | `territorialDivision/community/query/query.get.ts`, `territorialDivision/fullData/query/query.get.ts`, `territorialDivision/municipality/query/query.get.ts`, `territorialDivision/voivodeship/query/query.get.ts` |
| user | `user/addressInfo/query/query.get.ts`, `user/applications/query/query.get.ts`, `user/cards/query/query.cardsWithDumpsters.ts`, `user/cards/query/query.get.ts`, `user/contracts/query/query.get.ts`, `user/dumpsters/query/query.get.ts`, `user/garbage/query/query.get.ts`, `user/info/query/query.get.ts`, `user/info/query/query.verification.ts`, `user/recoveryPassword/query/query.recoveryToken.ts` |

UI route inventory from `client/src/routes/index.tsx`, `navigation.ts`, and `AppRoute/AppRoute.tsx`:

| Role | Route or view | Write controls to restore only after matching capability passes |
| --- | --- | --- |
| R | /home, /profile, /cards, /applications, /statistics | Profile/contact/address forms, card request/block, shelter request/remove, cancel application; statistics read-only. Password/PIN deferred. |
| M | /home, /users, /user/:id, /create-user, /dumpster, /archived-applications | Review queue cards/address/new user/personal data/shelter; resident search/details and activate/block; address/card/access/contract/rate forms. Archive read-only. |
| S | M routes + /officials | Create/edit/block/restore officials; no protected account or password edit. |
| O | /home, /company-profile, /company-dumpsters, /cards, /card-orders | Address/profile, shelter access and own card orders; company contract/rate forms currently invoke official-only API, must be replaced with O-owned commands. Organization bin/shelter edit and access revoke need dedicated reviewed leaves and UI. |
| H | O routes + /company-occupants | Scoped candidate search, add/remove occupants, lend/return cards; no general resident search. |
| A | /home (AdminView panels) | Order approval/rejection; shelter create/edit/retire, bin edit, owners add/remove, superofficial create/block. Password change deferred. |
| Guest | /, /login, /register, /forgot, wildcard | Role picker and lease controls only; local credential login/registration/recovery stay unavailable in public sandbox. Make /forgot explicitly unavailable. |

Shared `auth/WriteOnly.tsx`, `common/FormModal`, `common/ConfirmModal`, disabled buttons, route/menu gates and direct event handlers must migrate to **per-capability** UI state derived from server session. Do not equate `local` mode with writable demo; a UI gate is not authorization. Forms must await committed success, preserve input on validation or conflict, distinguish error/partial GraphQL results, prevent duplicate submit and refresh affected views; reset/role switch clears stale observers. Verify each supported control by testing via its real route, including mobile/keyboard and a direct API denial with hidden controls bypassed. For missing/retired actions use a clear unavailable explanation, never fake success.

Additional shared/UI gate inventory (77 source files matching writeOnly, FormModal, ConfirmModal or useWriteAllowed on this baseline; includes common wrappers and routes, not necessarily independently actionable controls):

- `auth/WriteOnly.tsx`: `WriteOnly.tsx`.
- `components/domains/admin`: `AdminCardsOrders.tsx`, `AdminDumpsterBinEditForm.tsx`, `AdminDumpsterCreateForm.tsx`, `AdminDumpsterDeleteForm.tsx`, `AdminDumpsterEditForm.tsx`, `AdminDumpstersList.tsx`, `AdminOwnerAddForm.tsx`, `AdminOwnerDeleteForm.tsx`, `AdminOfficialChangePasswordModal.tsx`, `AdminOfficialCreateForm.tsx`, `AdminOfficialDeleteForm.tsx`.
- `components/domains/common`: `ConfirmModal.tsx`, `FormModal.tsx`.
- `components/domains/company`: `CompanyCardsOrdersAdd.tsx`, `HousingAssociationAddOccupantAccess.tsx`, `HousingAssociationDeleteOccupantAccess.tsx`, `CompanyAddContractToDumpster.tsx`, `CompanyDumpsterContractsCollapse.tsx`, `CompanyEditContract.tsx`, `CompanyAddRate.tsx`, `CompanyDeleteRate.tsx`, `CompanyEditRate.tsx`, `CompanyOccupantsPanel.tsx`, `CompanySearchUserList.tsx`, `CompanyAddressAdd.tsx`, `CompanyAddressDelete.tsx`, `CompanyAddressEdit.tsx`, `CompanyProfileEdit.tsx`, `CompanyGarbageSearchForm.tsx`.
- `components/domains/official`: `OfficialCreateUser.tsx`, `OfficialApplicationCards.tsx`, `OfficialApplicationDeleteAddress.tsx`, `OfficialApplicationDumpsterAdd.tsx`, `OfficialApplicationEditAddressForm.tsx`, `OfficialApplicationEditPersonalData.tsx`, `OfficialApplicationNewAddress.tsx`, `OfficialApplicationNewUsers.tsx`, `OfficialDumpsterContractsCollapse.tsx`, `OfficialAddContractToDumpster.tsx`, `OfficialEditContract.tsx`, `OfficialAddRate.tsx`, `OfficialDeleteRate.tsx`, `OfficialEditRate.tsx`, `OfficialActivateUser.tsx`, `OfficialCreateAddressForm.tsx`, `OfficialCreateCardForm.tsx`, `OfficialCreateContract.tsx`, `OfficialDeleteUserForm.tsx`, `OfficialDeleteAddressInfo.tsx`, `OfficialEditAddressForm.tsx`, `OfficialPanelAddress.tsx`, `OfficialCreateDumpsterForm.tsx`, `OfficialDeleteDumpster.tsx`, `OfficialEditCardForm.tsx`, `OfficialPanelEditUserCards.tsx`, `OfficialArchivizeContract.tsx`, `OfficialEditContractForm.tsx`, `SuperOfficialCreateOfficialForm.tsx`, `SuperOfficialDeleteOfficialForm.tsx`, `SuperOfficialEditOfficialForm.tsx`, `SuperOfficialPanel.tsx`.
- `components/domains/user`: `UserCancelApplicationForm.tsx`, `UserAddDumpsterForm.tsx`, `UserCreateCardForm.tsx`, `UserDeleteCardForm.tsx`, `UserDeleteDumpsterForm.tsx`, `BaseDataUpdate.tsx`, `PINUpdate.tsx`, `PasswordUpdate.tsx`, `UserPanelProfile.tsx`, `UserCreateAddressForm.tsx`, `UserCreateCorrespondenceAddressForm.tsx`, `UserDeleteAddressForm.tsx`, `UserEditAddressForm.tsx`, `UserPanelAddresses.tsx`.
- `routes/index.tsx`: `index.tsx`.

HTTP route inventory from `server/src/api/app.ts`, `api/demoRoutes.ts`, `auth/index.ts`, `api/index.ts`:

| Endpoint | Current contract / sandbox plan |
| --- | --- |
| GET /api/health | Master health and optional release header; B separate sandbox readiness without exposing slot info. |
| GET /api/demo | Fail-closed config discovery; B includes server-selected lease/capabilities and expiry, not credential/slot identifier. |
| POST /api/demo/login | Canonical role selection; B binds role to valid workspace generation, same workspace on role switch. |
| POST /api/auth/logout | Clears cookies in demo; B define lease release vs role switch and revocation semantics explicitly. |
| GET /api/auth/renew | Local-only renewal; blocked in demo; no public legacy refresh. |
| /graphql | Current single JSON POST query only; B/C/D approved command path in isolated disposable sandbox only, E gated release. |
| Other /api/*; SPA fallback | API 404/403 as appropriate; never accept state changes by GET or serve shell as successful API response. |

B adds explicit POST start/reset and a read-only status endpoint; names and cookie semantics to be finalized with proof of concept. No endpoint added in A.


## Stage 8 local command increment

The new command allowlist is `server/src/sandbox/commands.ts`; `scripts/test-sandbox-commands.cjs` is the representative integration proof. The separate role-capability panel submits the fixed command document; legacy UI mutations remain explicitly disabled. No public release yet. See [Stage 8](STAGE8.md#local-interactive-workflow-increment-cd-and-e-preview) for covered roles, scope, and remaining gaps. Never treat a legacy leaf or a visible ID as permission. A supplied object ID must pass the command's relationship/state checks inside the lease transaction.

### Follow-up command coverage (48 local kinds)

The local follow-up covers direct municipal card issuance and scoped shelter grant/revoke, direct resident address changes, organization address changes, shelter-contract date editing and rate retirement, official name changes and single-address restore, and a synthetic contact update. The original card/request screens and municipal card-review queue now use explicit sandbox-only actions; no legacy mutation has been reopened. The tested native browser flow is resident card request → official approval → exact reset. See [Stage 8](STAGE8.md) for the remaining operations and release gates.

### Follow-up command coverage (58 local kinds)

Pending resident approval/rejection, scoped resident name/block, resident contracts (add/edit/archive), resident rates (set/retire), ownership retirement and shelter retirement now have dedicated commands. Lifecycle commands close active dependent records without deleting their history and protect canonical and out-of-scope records. Official application decisions, admin order review, resident shelter access changes, cooperative lending/return, and admin/superofficial retirement now have explicit native action controls. The 58-kind count is not equivalence to the 69 historic registered leaves; remaining legacy forms and full browser acceptance are still open. See [Stage 8](STAGE8.md).
