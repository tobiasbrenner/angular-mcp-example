# Suggested demo flow (~25 min)

Preparation: `nvm use && npm install && npm start`, open `http://localhost:4200`, and open the editor with
`src/app/app.config.ts` side by side. Optional: Chrome with native WebMCP + the Model Context Tool Inspector.

## Part 1 – WebMCP building blocks and production concerns (20 min)

1. **App tools** – `meetup-tools.ts`. Execute `greet` in the inspector, then `searchTalks` with
   `{ "query": "" }` → readable Zod error. Point out `toInputSchema()` + `parseToolInput()`.
2. **Route tools** – open `/dashboard`: `exportDashboardReports` appears; navigate away: it disappears
   (activity log). Show `withAutoCleanupInjectors()` in `app.config.ts`.
3. **Service tools** – `pizza-counter.ts`. Execute `orderPizza` and watch the header counter update:
   humans and agents share state.
4. **Signal Forms** – open `/rsvp`, execute `registerAttendee` with an invalid email and watch the form fill
   itself and the errors come back. Then register `ada@example.com` → submission error.
5. **Security** – switch the user to _Tobias (organizer)_: two new tools. Execute `listAttendeeContacts` and
   read Mallory's "topic" out loud (prompt injection → `untrustedContentHint`). Execute `removeAttendee` → approval
   dialog. Deny once, allow once. (Aborting a pending approval on sign-out is covered by
   `organizer-tools.spec.ts`.)
6. **Rate limit** – execute `submitQuestion` four times → the 4th is rejected with a retry hint.
7. **Usage tracking** – open `/usage`: every call from the last minutes, redacted emails, error rates.
   Show the ~20 lines of `provide-webmcp-usage-tracking.ts`.

## Part 2 – Learnings (5 min)

Go through "Learnings & gotchas" in the [README](../README.md) – especially "`inject()` only before the first
`await`" and "return errors, don't throw".
