# OpsWatch API

An incident reporting API built with Express and MongoDB. Employees report incidents, managers escalate and resolve them, admins run the show. Everything gets logged.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in your values
3. `npm run seed`
4. `npm run dev`

## Environment Variables
```
PORT=3000
MONGO_URI=your_mongo_uri
JWT_SECRET=any_long_string
JWT_REFRESH_SECRET=another_long_string
NODE_ENV=development
```

## Test Credentials

All use password `Password123!`

## API Structure

All routes are prefixed with `/api/v1`.

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

### Incidents
- `POST /incidents`
- `GET /incidents`
- `GET /incidents/:id`
- `PATCH /incidents/:id`
- `POST /incidents/:id/resolve` — manager/admin only
- `POST /incidents/:id/close` — admin only
- `POST /incidents/:id/archive` — admin only

### Comments
- `POST /incidents/:id/comments`
- `GET /incidents/:id/comments`
- `DELETE /comments/:commentId`

### Escalations
- `POST /incidents/:id/escalations`
- `GET /incidents/:id/escalations`
- `POST /escalations/:id/approve`
- `POST /escalations/:id/reject`

### Audit Logs
- `GET /audit-logs` — admin only


## Security Features

- **Helmet** — hides X-Powered-By, blocks clickjacking, prevents MIME sniffing
- **JWT** — access tokens expire in 15 min, refresh tokens rotate on every use
- **Account lockout** — 5 failed logins locks account for 15 minutes. Login errors are always generic — never reveals if it was the email or password that was wrong
- **bcrypt** — passwords hashed at 12 rounds, never returned in responses
- **Input sanitization** — strips `$` and `.` keys from request bodies to prevent NoSQL injection

## Rate Limiting

- Auth endpoints — 5 requests per 15 minutes
- List/search endpoints — 30 requests per minute
- Global fallback — 100 requests per 15 minutes

## Validation Strategy

Everything goes through Zod before hitting the controller. Incident validation is tiered — basic fields first, then array rules, then business logic. Critical incidents have extra requirements: at least 2 affected services, escalation justification, and restricted visibility. Status can't be set to resolved or closed via PATCH — dedicated endpoints only.

## Assumptions I Made

- Source systems: `manual`, `monitoring`, `alert`, `external` — spec didn't specify
- Affected services: auth-service, payment-service, api-gateway, database, storage, cdn, notification-service, email-service
- Comment deletion window: 15 minutes for authors, admins can always delete
- Departments: security, payments, infrastructure, compliance
- Refresh tokens accumulate on the user document with no cleanup — known limitation, would need a TTL job in production