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

## Resident application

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
