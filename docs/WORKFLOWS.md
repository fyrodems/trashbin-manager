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

[Stage 8](STAGE8.md) is the active plan to restore these historical business workflows through isolated sandbox sessions, preserving all six roles. The current live demo does not perform those writes.
