# Admin UI development

The admin workspace uses standalone Angular components. Keep component logic, templates and styles in separate files.

## Scaffold commands

Run these from `fta-ui/` when creating the structure from scratch. The components and API service already exist in this branch, so do not rerun these commands over the existing files.

```bash
ng g c features/admin/layout/admin-shell --standalone --skip-tests --style=css
ng g c features/admin/details-stats --standalone --skip-tests --style=css
ng g c features/admin/players-manage --standalone --skip-tests --style=css
ng g c features/admin/teams-manage --standalone --skip-tests --style=css
ng g c features/admin/managers-manage --standalone --skip-tests --style=css
ng g c features/admin/referees-manage --standalone --skip-tests --style=css
ng g c features/admin/organizers-manage --standalone --skip-tests --style=css
ng g c features/admin/supporters-manage --standalone --skip-tests --style=css
ng g c features/admin/builders-manage --standalone --skip-tests --style=css
ng g c features/admin/locations-manage --standalone --skip-tests --style=css
ng g c features/admin/shared/admin-record-editor --standalone --skip-tests --style=css
ng g c shared/components/paginated-table --standalone --skip-tests --style=css
ng g s features/admin/core/admin-workspace --skip-tests
```

## Format and verify

```bash
npm run format:admin
npm run format:check
npm run build
```

## UI structure

- `features/admin/layout`: responsive admin shell and navigation.
- `features/admin/details-stats`: Python platform analytics overview.
- `features/admin/*-manage`: role-owned microservice CRUD screens.
- `features/admin/locations-manage`: locations owned by Supporter service.
- `features/admin/shared/admin-record-editor`: reusable create/edit dialog.
- `shared/components/paginated-table`: reusable page controls, local filtering, sorting and row actions.

The table's text filter and sort apply to the currently loaded server page. Pagination is performed by the owning service API.
