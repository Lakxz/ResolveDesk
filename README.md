# ResolveDesk

ResolveDesk is a role-based IT support ticket application with a React/Vite frontend and a separate Express/Mongoose API. The existing frontend remains usable in local demo mode; the API is an independent service in `server/`.

## Project structure

```text
src/
  components/       Shared dashboard, layout, ticket, and UI components
  context/          Session and application feedback state
  data/             Demo identities, tickets, comments, and chart data
  pages/            Login, role dashboards, tickets, directories, analytics
  services/         Axios client and demo/API adapters
  App.jsx           Role-aware frontend routes
server/
  config/           Environment and MongoDB connection
  controllers/      Auth, ticket, user, and dashboard handlers
  middleware/       Authentication, role checks, validation, and errors
  models/           User, Ticket, Comment, ActivityLog, and ticket counter
  routes/           Versioned API route groups mounted at /api
  scripts/          MongoDB diagnostics and initial administrator setup
  tests/            API integration tests using an ephemeral MongoDB
```

## Frontend

The demo remains the default and uses the existing sample data and local role switcher:

```powershell
npm install
npm run dev
```

For API-backed mode, copy `.env.example` to `.env`, set `VITE_USE_DEMO_DATA=false`, and use `VITE_API_BASE_URL=http://localhost:5000/api`. The API mode uses HTTP-only cookie sessions and server-backed tickets, profile updates, account management, dashboard statistics, and analytics.

## Backend setup

From the project root:

```powershell
Set-Location .\server
npm install
Copy-Item .env.example .env
```

Set private values in `server/.env`:

- `MONGO_URI`: your MongoDB Atlas connection string
- `JWT_SECRET`: a private random value of at least 32 characters
- `CLIENT_URL`: the exact frontend origin, normally `http://localhost:5173`
- `COOKIE_SAME_SITE`: normally `lax` when frontend and API are same-site; `none` is allowed only with production HTTPS

Then start the API:

```powershell
npm run dev
```

The health endpoint is `http://localhost:5000/api/health`. Placeholder values in the checked-in example and local starter `.env` are intentionally rejected at startup; no Atlas credentials are included or assumed.

To test the configured Atlas connection without printing its URI or credentials, run from `server/`:

```powershell
npm run diagnose:db
```

The diagnostic reports only connection success or sanitized URI-shape and MongoDB error-code details.

Create the first administrator only after configuring the database and adding `ADMIN_NAME`, `ADMIN_EMAIL`, and an `ADMIN_PASSWORD` of at least 12 characters to the private `server/.env`:

```powershell
npm run create-admin
```

The script refuses to create another initial admin if an administrator already exists. The password is hashed before storage and is never printed.

## Postman walkthrough

1. Create a Postman environment with `base_url` set to `http://localhost:5000/api`.
2. Sign in with `POST {{base_url}}/auth/login` and JSON `{ "email": "...", "password": "..." }`. Postman should retain the `resolvedesk_token` cookie automatically; do not copy it into a bearer-token field.
3. Call `GET {{base_url}}/auth/me` to confirm the session and role.
4. As a User, create a ticket with `POST {{base_url}}/tickets` and JSON fields `title`, `description`, `category`, and `priority`. The server sets its creator, initial status, and ticket ID.
5. Sign in as an Admin to assign/reassign it with `PATCH {{base_url}}/tickets/:id/assign` and `{ "agentId": "<active-agent-object-id>" }`; send `{ "agentId": null }` to unassign.
6. Sign in as the assigned Agent to update it with `PATCH {{base_url}}/tickets/:id/status` and `{ "status": "In Progress" }`, and add a comment with `POST {{base_url}}/tickets/:id/comments` and `{ "message": "..." }`.
7. Verify ticket visibility and role restrictions by repeating list/detail requests under each account. A non-owner/non-assigned user receives `404` for inaccessible tickets.

Postman requests without an `Origin` header are supported for development. Browser requests must use the exact configured `CLIENT_URL`.

## API overview

All responses use JSON. Authenticated endpoints require the `resolvedesk_token` HTTP-only cookie.

| Route | Access | Purpose |
| --- | --- | --- |
| `POST /api/auth/register` | Public | Create a User account only |
| `POST /api/auth/login`, `/logout`, `GET /me`, `PATCH /me` | Public/session | Sign in/out and manage the current profile |
| `GET/POST /api/tickets` | Authenticated | Role-scoped ticket listing and user/admin creation |
| `GET/PUT/DELETE /api/tickets/:id` | Owner, assigned agent, or admin | View or manage a permitted ticket |
| `PATCH /api/tickets/:id/status` | Assigned agent or admin | Change ticket status |
| `PATCH /api/tickets/:id/assign` | Admin | Assign, reassign, or unassign a ticket |
| `GET/POST /api/tickets/:id/comments` | Ticket participant or admin | Read and add comments |
| `GET /api/tickets/:id/activity` | Ticket participant or admin | Read ticket activity |
| `GET /api/users`, `GET /api/users/:id` | Admin | List and inspect accounts |
| `PATCH /api/users/:id/role`, `PATCH /api/users/:id/active` | Admin | Change roles and account active state |
| `GET /api/dashboard/stats` | Authenticated | Role-specific dashboard statistics |
| `GET /api/dashboard/analytics` | Admin | Status, priority, and agent workload analytics |

Users can access only their tickets; agents can access only tickets assigned to them; administrators can access the full workspace. These checks are enforced by the API independently of frontend routing. Public registration cannot set a privileged role. Admin account controls prevent self-demotion/deactivation and removal of the final active administrator.

## Validation

From `server/`, run the API integration suite:

```powershell
npm test
```

The suite uses `mongodb-memory-server` and does not require Atlas credentials. Its first database-backed run downloads a local MongoDB binary (about 600 MB on this Windows environment). The HTTP/middleware-only tests can be run without that binary with `npm run test:http`. The frontend production build remains:

```powershell
Set-Location ..
npm run build
```

## AI-assisted development

AI tools were used selectively to support ResolveDesk development. Tool attribution below reflects the developer's confirmed account; no Code0 activity export or record IDs were available.

### Code0 (Frigga)

Code0 was used for application review and testing support, not attributed here with implementation work:

1. **Backend testing:** Helped examine backend behavior and identify potential issues. The developer independently reviewed the behavior and test results.
2. **API review:** Helped review API behavior, validation, and error-handling paths. The developer checked the implementation and exercised API workflows.
3. **Test coverage and results:** Helped examine test coverage and backend test results. The backend test suite passed **14/14 tests**.

### GitHub Copilot

GitHub Copilot was used separately as a development assistant for debugging, understanding unfamiliar code, reviewing existing implementation, troubleshooting frontend/backend integration, and improving validation and error handling. These activities are not attributed to Code0.

### Independent development and verification

The developer remained responsible for implementation, technical decisions, integration, and final verification. Checks included the backend automated test suite (**14/14 passed**), frontend production build, MongoDB Atlas connectivity and test-record persistence checks, API authentication/integration workflows, and application behavior and error handling.

File attachments, invitations, password recovery, and persisted notifications are not represented as working API features.
