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
