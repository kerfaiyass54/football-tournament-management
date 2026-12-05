# Core actor CRUD contract

This branch aligns the CRUD surface across the independently deployed actor services. Each service remains the owner of its own datastore; references to entities in another service are identifiers, not cross-database JPA relationships.

## CRUD coverage

| Actor | Service | Read/list | Create | Update | Delete |
|---|---|---|---|---|---|
| Builder | `fta-backend/builder` | `GET /builder/{id}`, paged `GET /builder/` | `POST /builder/` | `PUT /builder/{id}`; legacy price patch retained | `DELETE /builder/{id}` |
| Team | `fta-backend/team` | `GET /team`, `GET /team/{id}` | `POST /team` | `PUT /team/{id}` plus status/budget patches | `DELETE /team/{id}` |
| Player | `fta-backend/player` | `GET /player/{id}`, paged `GET /player/` | `POST /player/` | `PUT /player/{id}` | `DELETE /player/{id}`; missing IDs now return 404 |
| Organizer | `fta-backend/organizer` | `GET /organizer/{id}`, paged `GET /organizer/` | `POST /organizer` | `PUT /organizer/{id}`; legacy patch retained | `DELETE /organizer/{id}` |
| Referee | `fta-backend/referee` | `GET /referee/{id}`, paged `GET /referee`, `GET /referee/search` | `POST /referee/` | `PUT /referee/{id}` | `DELETE /referee/{id}` |
| Manager | `fta-backend/manager` | `GET /manager/{id}`, paged `GET /manager/` | `POST /manager/` | `PUT /manager/{id}`; status patch retained | `DELETE /manager/{id}` |
| Supporter | `fta-backend/supporter` | `GET /supporter/{id}`, paged/filterable `GET /supporter` | `POST /supporter` | `PUT /supporter/{id}`, location assignment patch | `DELETE /supporter/{id}` |
| Location | `fta-backend/location` | Location resource endpoints | Existing location create operation | Existing location update operation | Existing location delete operation |

## API conventions

- Use resource IDs in path segments for item operations.
- Use `POST` for creation, `GET` for reads, `PUT` for full replacement, `PATCH` for partial updates, and `DELETE` for deletion.
- Return `201 Created` for creation, `200 OK` for reads/updates, `204 No Content` for successful deletion, `400` for invalid input, and `404` for unknown IDs.
- Paginated collection endpoints should accept zero-based `page` and bounded positive `size`.
- Validate request DTOs at controller boundaries and do not expose persistence entities as API contracts.
- Evict affected caches after every write.
- Never create direct persistence relationships across microservice databases.

## Changes in this branch

- Added complete Builder replacement update while retaining the existing price-only patch.
- Added Organizer `PUT /organizer/{id}` and consistent not-found responses for read, update, and delete.
- Removed the Referee controller's duplicate `GET /` mappings, introduced distinct item/search routes, and added update support.
- Added Manager replacement update and delete operations.
- Replaced ambiguous Supporter GET mappings with resource, collection, and filter routes; added full supporter update and explicit location assignment.
- Aligned Location DTO, repository, and service with the actual MongoDB document fields (`city`, `number`, `street`), added full location CRUD, and removed the duplicate legacy controller.
- Standardized missing-player handling to return 404 instead of null-driven failures.
- Added consistent not-found behavior and cache eviction to Referee update/delete operations.

## Verification still required

Run each touched Maven module's test suite and compile. The repository's multi-service integration environment is not available from this change operation, so no runtime or database integration test is claimed.
