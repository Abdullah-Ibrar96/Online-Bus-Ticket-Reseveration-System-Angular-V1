# SRC Travel Agencies Angular Frontend

Angular 22 standalone frontend for the SRC Travel Agencies bus reservation operations portal.

## API Integration

The application uses ASP.NET Core Web API endpoints configured in:

- `src/environments/environment.ts` for development
- `src/environments/environment.production.ts` for production

Set `apiBaseUrl` to the API origin. Development defaults to `https://localhost:7001/api`.

Production builds use a relative `/api` base URL.

## Required API Areas

- Authentication and password management
- Admin bus management
- Employee management
- Pricing management
- Dashboard data
- Bus enquiry and seat availability
- Booking and passenger management
- Tickets and printable ticket data
- Booking search
- Cancellation preview and confirmation

## Running Locally

```bash
npm.cmd install
npm.cmd start
```

The Angular application requires a running ASP.NET Core API that:

- Uses HTTPS with CORS configured for the Angular origin.
- Implements server-side authorization and role checks.
- Recalculates fares, validates seats, and creates bookings atomically.
- Uses the database as the source of truth.

## Testing

```bash
npm.cmd test -- --watch=false
npm.cmd run build
```
