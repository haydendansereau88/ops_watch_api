# Database Design

## Collections

### Users
Nothing too crazy here. Email is unique, passwords are hashed with bcrypt (12 rounds). 

I track `failedLoginAttempts` and `lockUntil` directly on the user document for the lockout feature — after 5 failed logins the account locks for 15 minutes. Felt overkill to make a separate collection for that.

Refresh tokens are stored as an array of hashed strings on the user doc. Probably not the most scalable approach but it works for this. The downside is tokens accumulate until the user logs out — no automatic cleanup. I noted this in the README as a known limitation.

### Incidents
This one is the most complex. A few decisions worth explaining:

Incident codes are auto-generated using a Counter collection — one document per department that just holds a sequence number. I use `findOneAndUpdate` with `$inc` to increment it atomically so two incidents created at the same time don't get the same code. Format is `INC-DEPARTMENT-YEAR-000001`.

`reportedBy` and `assignedTo` are references, not embedded user data. Main reason — if someone updates their name I don't want it to be wrong on every incident they've ever touched.

I put a text index on title and description for the search feature, and a compound index on department + status because that's almost always how incidents get filtered together.

Status transitions are enforced using an `allowedTransitions` map in enums.js. Every status change checks this map before going through. open → investigating → escalated → resolved → closed. Investigating can also skip straight to resolved.

### Comments
Pretty simple. References the incident and the author. `isInternal` flag hides comments from employees — they only see public ones.

Comments are their own collection instead of embedded on the incident because they can grow a lot and I didn't want incident documents getting bloated.

### Escalations
References incident, escalatedBy, and approvedBy. Status is pending/approved/rejected. Once something is rejected you have to create a new escalation — can't flip a rejected one back to approved.

When an escalation gets approved it also updates the incident status to `escalated` automatically.

`targetTeam` has to be different from the incident's own department — didn't make sense to escalate something to the same team that already owns it.

### AuditLog
Write only. Never updated, never deleted. Every significant action creates a record — who did it, what they did, what changed (prev and next state), IP address, user agent. Admin only endpoint to read them.

### Counter
One document per department, just a sequence number. Used for incident code generation.

## Embed vs Reference

- **User on incident** → reference. Users can update their info, don't want stale data everywhere.
- **Comments** → separate collection. Unbounded growth, keep incident docs lean.
- **Escalations** → separate collection. Same reason, also need to query them independently.
- **Refresh tokens on user** → embedded array. Simple, works fine at this scale.

## Indexes

- `User.email` — unique, needed for login lookup
- `Incident` text index on title + description — for search
- `Incident` compound on department + status — most common filter combo
- `Incident` on severity + createdAt — severity filtering with sort
- `Incident` on reportedBy and assignedTo — filter by user
- `Counter.department` — unique, one per department