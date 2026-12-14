# Company Management System — Frontend

React + TypeScript single-page app for the Company Management System backend (`../Backend`, .NET 8). It covers employees, departments, teams, clients, projects, tasks, repositories, attendance, time tracking, leave, support tickets, IT assets, meetings, notifications, roles and permissions, activity logs, dashboards and reports. The UI defaults to Arabic (RTL) and also offers English (LTR), with light, dark and system themes.

## Requirements

- Node.js 20.19+ or 22.12+ (required by Vite 7)
- npm 10+
- The backend API running (by default on `https://localhost:7180`)

## Getting started

```bash
cd Frontend
cp .env.example .env
npm install
npm run dev
```

The dev server runs on **http://localhost:4200** (`strictPort`). That port matters for two reasons:

- the backend CORS policy allows it;
- the backend password-reset emails link to `http://localhost:4200/reset-password`.

To use another origin, update the backend `Cors:AllowedOrigins` and frontend URL settings first.

The development HTTPS certificate must be trusted (`dotnet dev-certs https --trust`). Otherwise the browser blocks calls to `https://localhost:7180`.

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://localhost:7180` | Backend origin. Leave out the trailing `/api`. The SignalR hub URL is derived from it as `/hubs/notifications`. |
| `VITE_API_TIMEOUT_MS` | `30000` | Axios request timeout. |
| `VITE_APP_NAME` | `Company Management System` | Fallback application name. |

The app needs no secrets: nothing in `.env` is sensitive, and none should be added. Anything starting with `VITE_` is bundled into public JavaScript.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on port 4200 |
| `npm run build` | `tsc -b` then the production build into `dist/` |
| `npm run preview` | Serves the production build |
| `npm run typecheck` | TypeScript project check |
| `npm run lint` | ESLint (TypeScript, React Hooks, `no-console`) |
| `npm test` | Vitest unit and component tests (jsdom + MSW) |

## Architecture

```
src/
  app/        router (routes, guards, status pages), providers, layouts (sidebar, top bar, global search), config (env, i18n, navigation)
  features/   one folder per business module: pages, components, hooks, services, types, schemas, index.ts
  shared/     design-system components, hooks, HTTP/session services, enums, permissions, utilities, shared Zod rules
  locales/    ar/*.json and en/*.json, one file per namespace
  styles/     Tailwind 4 entry and design tokens (CSS variables for light and dark)
  test/       test setup and MSW server
```

- **Server state** lives in TanStack Query. Each feature has a query-key factory, and a mutation invalidates only the keys it affects. List filters, paging, sorting and tabs are kept in the URL (`useListState`, `useTabParam`), so views can be shared and survive a reload.
- **Client state** lives in Zustand: the auth session, preferences (theme, language, sidebar) and the realtime connection status.
- **Forms** use React Hook Form with Zod. Schemas are factories that take `t`, so validation messages follow the active language. Field errors from the backend (ProblemDetails `errors`) are mapped back onto form fields.
- **HTTP** goes through one Axios instance (`shared/services/http.ts`):
  - it attaches the bearer token and the `Accept-Language` header;
  - array query values are serialized as repeated keys (`statuses=A&statuses=B`);
  - on a 401 it refreshes the token once and retries;
  - every error becomes a typed `ApiError` (validation, unauthorized, forbidden, notFound, conflict, business, rateLimited, server, network, timeout).
- **Routing** uses lazy-loaded pages, with route-level permission checks (`handle.anyOf` plus `PermissionOutlet`) and an error boundary.

## Authentication and token storage

The backend returns both tokens in the response body. The frontend handles them as follows:

- **Access token:** kept **in memory only**. It is never written to storage and never logged.
- **Refresh token:**
  - with "Remember me" it is stored in `localStorage`, so the session survives closing the browser;
  - without it, it is stored in `sessionStorage`, so the session ends when the tab closes;
  - the key is `cms.session`, and the value holds only the refresh token and its expiry.
- **Refreshing:**
  - it is single-flight inside a tab;
  - it is serialized across tabs with the Web Locks API (`cms.session.refresh`), which matters because the backend rotates refresh tokens and revokes the whole family when an old one is reused;
  - a rejected refresh (4xx) clears the session and sends the user to the login page with a "session expired" notice;
  - a network or 5xx failure keeps the session.
- **Logout** revokes the refresh token on the server and clears storage. Signing out in one tab signs out the others (`storage` event).
- **SignalR** receives the access token through `accessTokenFactory`, which always returns a fresh token.

Storing a refresh token in web storage means any XSS bug could expose it. The safer design is an `HttpOnly` cookie, but that would require backend changes (cookie issuance and CSRF protection), which were out of scope.

## Permissions

The frontend uses the backend permission strings as-is (`shared/constants/permissions.ts`) and loads them from `GET /api/auth/me`.

- Sidebar items, routes, buttons, tabs and form sections are shown only when the user holds the matching permission.
- These checks only shape the UI. The backend enforces every permission again.
- If a page is opened without the required permission, it shows a localized "Access denied" page.

## Internationalization, RTL and theming

- Arabic (Saudi, `ar-SA` with the Gregorian calendar and Latin digits) is the default; English (`en-GB`) is the alternative. Switching language updates `<html lang dir>` immediately, and the choice is saved in `cms.language`.
- Layouts use logical CSS properties (`ms-`, `pe-`, `start-`, `end-`), so they mirror correctly in RTL. Directional icons flip in RTL.
- Dates, numbers, percentages, currency (SAR) and relative times use `Intl` in the active locale.
- Fonts: IBM Plex Sans Arabic for Arabic and Inter for English. Both are bundled, with no CDN.
- Themes are light, dark or system, saved in `cms.theme`. The tiny `public/preferences-init.js` script runs before the app and applies the theme and direction first, so pages load without a wrong-theme flash.

## Module → backend endpoints

| Module | Main endpoints |
| --- | --- |
| Authentication | `/api/auth/login`, `refresh`, `logout`, `logout-all`, `me`, `change-password`, `forgot-password`, `reset-password` |
| Dashboard | `/api/dashboard/overview`, `workload`, `project-progress`, `department-performance`, `upcoming-deadlines`, `recent-activity` |
| Reports | `/api/reports/{kind}` and `/api/reports/{kind}/export` (CSV) |
| Employees | `/api/employees` (+ details, projects, tasks, workload, history, profile image) |
| Departments / Teams | `/api/departments`, `/api/teams` (+ members, performance, workload) |
| Clients | `/api/clients` (+ contracts, notes) |
| Projects | `/api/projects` (+ members, milestones, reports, archive) |
| Tasks | `/api/tasks` (+ workflow commands, comments, subtasks, dependencies, reviews, history, time summary, `by-key/{key}`) |
| Repositories | `/api/repositories` (+ sync, commits, pull requests, branches, activity) |
| Attendance | `/api/attendance` (+ `today`, `check-in`, `check-out`, corrections, daily and monthly reports) |
| Time tracking | `/api/time` (+ `timer`, entries, weekly timesheets, approvals) |
| Leave requests | `/api/leave-requests` (+ decisions, balances) |
| Support | `/api/support-tickets` (+ comments, assignment, status, SLA) |
| Networking / IT assets | `/api/assets` (+ assignment, maintenance, history, credentials reveal) |
| Meetings | `/api/meetings` (+ RSVP, minutes, decisions, action items) |
| Notifications | `/api/notifications`, `unread-count`, `read-all`, `{id}/read`, and the SignalR hub `/hubs/notifications` (`notification`, `unreadCount`) |
| Roles / Users | `/api/roles`, `/api/roles/permissions`, `/api/users` (+ roles, permissions, status) |
| Activity logs | `/api/activity-logs` |
| Attachments | `/api/attachments/{ownerType}/{ownerId}`, `/api/attachments/{id}/download` (multipart field `file`, 25 MB, extension allow-list) |

The request and response types in `features/*/types` were written against the backend DTOs in `../Backend/src`:

- enums are strings and JSON is camelCase;
- paging uses `pageNumber` / `pageSize` (max 100) and returns `PagedResult<T>`;
- rates are percentages from 0 to 100;
- `204 No Content` from `attendance/today` and `time/timer` means "nothing active".

## Backend gaps

These features were requested but have no backend endpoint. The UI does not fake them:

- **Self-service profile editing:** the Profile page is read-only, plus password change and sessions. Contact details are edited by users with `Employees.Update`.
- **Notification preferences:** there is no API, so Settings shows no preference toggles.
- **Global search:** there is no unified search endpoint. The top-bar search runs the employees, projects, tasks and clients list endpoints in parallel, each only when the user has that module's permission. A typed task key (for example `TASK-1203`) opens that task directly via `/api/tasks/by-key/{key}`.
- **"Tasks created by me":** there is no filter for it, so the task scopes are all, mine, awaiting my review, testing, overdue and blocked.
- **Top-bar profile photo:** `/api/auth/me` returns no photo ID, so the top bar shows initials.
- **Localized error text:** backend `detail` messages are English. The frontend shows a localized title, with the server detail underneath when one exists.
- **Drag and drop on the Kanban:** it is desktop-only (HTML5 drag events). On touch devices, workflow actions are on the task details page. Every drop is checked against the task's `allowedActions` before any request is sent.

## Verification status

What was run while building this version:

- `tsc -b`: no errors.
- `eslint .`: no errors or warnings.
- `vitest run`: 9 files, 89 tests passing. They cover:
  - session storage, rotation, single-flight refresh and the 401 retry;
  - ProblemDetails mapping;
  - query serialization;
  - date, number and percent formatting;
  - Zod schemas;
  - Kanban workflow transitions;
  - Arabic/English key parity and direction switching;
  - theme and language preferences;
  - route guards and navigation filtering;
  - the login flow against an MSW server.
- `vite build`: the production build succeeded.
- Visual check (headless Chrome with stubbed API responses) of the login, dashboard, task list, Kanban, task details, employees, projects, attendance, time tracking, leave, support, assets, roles, reports and notifications pages:
  - Arabic and English, light and dark, at 1440 px, 820 px and 390 px;
  - no horizontal page overflow on any of them.

**Not verified:** end-to-end use against a running backend. The build environment could not restore NuGet packages, so the API could not be started. Integration correctness rests on the types matching the backend source. Run the app against your local API before relying on it in production.

## Database

The frontend never touches the database. Applying migrations to the backend database stays a manual step, as agreed.
