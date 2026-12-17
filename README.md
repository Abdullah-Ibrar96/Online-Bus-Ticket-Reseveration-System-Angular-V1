# SRC Travel Agencies — Module 1

Standalone Angular 22 frontend for the SRC Travel Agencies operations portal. Module 1 includes mock sign-in, role-protected dashboards, reusable dashboard UI, and clearly marked links to future modules. It does not connect to a server or implement booking/management workflows.

## Run locally

Use Node.js `22.22.3+` (22.x), `24.15.0+` (24.x), or `26+`, as required by Angular 22.

```powershell
npm install
npm start
```

Open the local URL printed by Angular CLI (usually `http://localhost:4200`).
Run `npm run build` for a production build and `npm test` for the auth/route-guard tests.

## Demo accounts

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `Admin@123` |
| Employee | `employee` | `Travel@123` |

Authentication is simulated in `AuthService` with in-memory state. These demo credentials and role checks are for frontend demonstration only; they are not production authentication.

## Main implementation areas

- `src/app/pages/login` — reactive login form and demo credential display
- `src/app/guards` — frontend role and signed-out route guards
- `src/app/shared` — portal shell, navigation, profile menu, page header, stats, and booking/status UI
- `src/app/pages/admin-dashboard` and `src/app/pages/employee-dashboard` — role-specific mock dashboards
- `src/app/data` and `src/app/services` — mock accounts/dashboard data and frontend services

Bootstrap 5.3 and Bootstrap Icons are included as npm dependencies; app-specific styling is in SCSS.
