# SRC Travel Agencies Angular Frontend

Angular 22 standalone frontend for the SRC Travel Agencies bus reservation operations portal.

## API Integration

The frontend sends requests to `/api`. During development, Angular CLI forwards
those requests through `proxy.conf.json` to the ASP.NET Core API at
`https://localhost:7066`; this matches the backend's `https` launch profile.
The development proxy accepts the local HTTPS development certificate.

Both environment files use the same relative `/api` base URL. In production,
configure the web server or reverse proxy to forward `/api` requests to the
ASP.NET Core API.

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

Start the backend from its project directory:

```powershell
dotnet run --launch-profile https
```

The backend listens on `https://localhost:7066` with this profile. Before
starting it, configure `ConnectionStrings:DefaultConnection` in
`appsettings.json` for a reachable SQL Server instance.

Then start the frontend from this directory:

```powershell
npm.cmd install
npm.cmd start
```

The frontend requires Node.js `22.22.3+`, `24.15.0+`, or `26.0.0+`, as
required by the installed Angular CLI. The development proxy makes API calls
same-origin, so separate CORS configuration is not needed for this local setup.

## Testing

```bash
npm.cmd test -- --watch=false
npm.cmd run build
```
