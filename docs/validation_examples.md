# Validation Examples

## Short title — should fail

This is the most basic one. Title has a 10 character minimum.

Request:
```json
POST /api/v1/incidents
{
  "title": "Down",
  "description": "The payment service has been returning 500 errors for the last 10 minutes affecting all transactions",
  "severity": "high",
  "department": "payments",
  "detectedAt": "2026-03-26T08:00:00.000Z"
}
```


---

## Critical incident without escalation justification — should fail

Critical incidents have extra rules. Need at least 2 affected services, restricted visibility, and an escalation justification. If any of those are missing it gets rejected.

Request:
```json
POST /api/v1/incidents
{
  "title": "Critical security breach on authentication service",
  "description": "Unauthorized access detected on the authentication service exposing customer credentials and session tokens",
  "severity": "critical",
  "department": "security",
  "detectedAt": "2026-03-26T08:00:00.000Z",
  "affectedServices": ["auth-service", "database"],
  "visibility": "restricted"
}
```

---

## Valid incident creation — should succeed

Request:
```json
POST /api/v1/incidents
{
  "title": "Payment service returning 500 errors",
  "description": "The payment service has been returning 500 errors for the last 10 minutes affecting all transactions in production",
  "severity": "high",
  "department": "payments",
  "detectedAt": "2026-03-26T08:00:00.000Z",
  "affectedServices": ["payment-service", "api-gateway"],
  "tags": ["payments", "production", "outage"]
}
```

---

## Wrong password — generic error

Login errors never say whether it was the email or the password that was wrong. Both cases return the same message.

Request:
```json
POST /api/v1/auth/login
{
  "email": "kate@opswatch.com",
  "password": "WrongPassword!"
}
```

---

## Employee trying to access a restricted incident they didn't create

Request:
```
GET /api/v1/incidents/:id
Authorization: Bearer <kate_token>
```

---

## Trying to resolve via PATCH instead of the dedicated endpoint

The general PATCH endpoint blocks status changes to resolved or closed. You have to use `/resolve` and `/close`.

Request:
```json
PATCH /api/v1/incidents/:id
{
  "status": "resolved"
}
```
