# Angular shared UI and actor feature architecture

## Structure

```text
src/app/
  shared/
    components/
      actor-home/
      chart-widget/
      data-card/
      navbar/
      notifications/
      paginated-table/
      sidebar/
    config/api.config.ts
    models/
      actor.model.ts
      page.model.ts
    index.ts
  features/
    admin/
    builder/
    manager/
    organizer/
    player/
    referee/
    supporter/
```

## Principles

- Components are standalone and reusable; shared UI has no actor-specific business rules.
- Actor features are lazy-loaded through `app.routes.ts`.
- API base paths and service paths are centralized in `API_CONFIG`.
- Pagination and actor contracts are typed and shared.
- Components expose inputs/outputs rather than reaching into feature services.
- Keep API calls and state management inside the owning feature; do not put domain workflows in shared presentation components.

## Included components

- `app-paginated-table`: generic record rows, empty state, page controls.
- `app-data-card`: content projection for dashboard cards.
- `app-chart-widget`: lightweight accessible horizontal bar chart.
- `app-navbar`, `app-sidebar`: application navigation shell.
- `app-notifications`: reusable notification list and unread count.

## Actor routes

`/admin`, `/supporter`, `/player`, `/manager`, `/referee`, `/organizer`, and `/builder` each lazy-load their own feature route definition. The shared actor home is a scaffold; feature-specific screens and authorization guards should be implemented within each actor feature as the workflows are added.

## Validation

Run `npm install` and `npm run build` from `fta-ui`. Build execution has not been available during remote repository edits, so the PR must be treated as requiring CI verification.

## Display-data contract

- IDs and foreign keys are internal references. Keep them in typed models and component state when needed for routing, filtering, updates, deletes, or service-to-service relationships; never render them as labels, table values, helper text, placeholders, or user-facing errors.
- Every relationship shown to a person must use a display field such as `playerName`, `teamName`, `stadiumName`, `tournamentName`, `refereeName`, or a meaningful type/category label.
- Backend services own enrichment for their responses. Resolve related names at the service boundary and return presentation DTOs; do not make Angular components reconstruct foreign-key relationships or display raw IDs as fallbacks.
- If a related record cannot be resolved, use a clear fallback such as `Team details unavailable`, `Venue not assigned`, or `Unknown player`. Never fall back to the identifier.
- Convert enum values to readable labels (for example, `IN_PROGRESS` to `In Progress`) while retaining the original enum value internally for API requests and state transitions.
- Select controls may keep IDs as option values, but their visible option text must be a name or other meaningful description.
- Use IDs only for Angular tracking keys and internal action arguments. Do not expose them in visible content or copyable text.

Before adding or changing an actor screen, review both its response DTO and template for visible identifiers and technical enum values. Add tests for DTO enrichment and verify the actor's Angular build.
