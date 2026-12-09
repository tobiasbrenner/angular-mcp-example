# Meetup Hub – Angular WebMCP Support

Demo repository for the talk **"The Web Is Getting a New User – Angular's experimental WebMCP support"**
(AngularRuhr 2026).

[WebMCP](https://angular.dev/ai/webmcp) is a proposed web standard that lets a web page expose structured
**tools** to AI agents running in the browser. Angular v22 ships experimental support for it
(`provideExperimentalWebMcpTools` & co.).

The app ("Meetup Hub") is a small meetup organizer app that implements every API example from the
Angular WebMCP docs plus three production concerns: security/user context, rate limiting and usage tracking.

> WebMCP support in Angular is **experimental** (Angular v22). APIs may change outside of major versions.

## Quick start

```bash
git clone https://github.com/tobiasbrenner/angular-mcp-example.git
cd angular-mcp-example
nvm use          # Node 24.22.1 (see .nvmrc) – Angular 22 needs Node ^22.22.3 || ^24.15
npm install
npm start        # http://localhost:4200
npm test         # Vitest unit tests
```

The **Agent inspector** on the right of every page plays the role of a browser agent: it lists the tools via
`document.modelContext.getTools()`, shows registration changes live and executes tools via `executeTool()`.

### Where does `document.modelContext` come from?

`src/main.ts` installs [`@w3c/webmcp-polyfill`](https://www.npmjs.com/package/@w3c/webmcp-polyfill) when the
browser has no native WebMCP. The inspector shows which runtime is active (`native` / `polyfill`).

To try a real browser agent, use a Chrome version with WebMCP enabled (search for "WebMCP" in
`chrome://flags`) and the
[Model Context Tool Inspector](https://chromewebstore.google.com/detail/model-context-tool-inspec/gbpdfapgefenggkahomfgkhfehlcenpd)
extension. The polyfill never replaces a native implementation.

## The examples

| #   | Docs section                                                                                                                                                                          | API                                                                              | Tools                                    | Code                                                                                                                                   | Page         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1   | [Provide tools for the application](https://angular.dev/ai/webmcp#provide-tools-for-the-application) + [Define tool parameters](https://angular.dev/ai/webmcp#define-tool-parameters) | `provideExperimentalWebMcpTools()`                                               | `greet`, `searchTalks`, `getCurrentUser` | [`webmcp/meetup-tools.ts`](src/app/webmcp/meetup-tools.ts)                                                                             | `/talks`     |
| 2   | [Provide tools for a route](https://angular.dev/ai/webmcp#provide-tools-for-a-route)                                                                                                  | route `providers` + `withAutoCleanupInjectors()`                                 | `exportDashboardReports`                 | [`dashboard/dashboard-tools.ts`](src/app/dashboard/dashboard-tools.ts), [`app.routes.ts`](src/app/app.routes.ts)                       | `/dashboard` |
| 3   | [Provide tools within services](https://angular.dev/ai/webmcp#provide-tools-within-services)                                                                                          | `declareExperimentalWebMcpTool()`                                                | `getPizzaCount`, `orderPizza`            | [`pizza/pizza-counter.ts`](src/app/pizza/pizza-counter.ts)                                                                             | `/pizza`     |
| 4   | [Implicit tools in Signal Forms](https://angular.dev/ai/webmcp#implicit-tools-in-signal-forms)                                                                                        | `provideExperimentalWebMcpForms()` + `experimentalWebMcpTool`                    | `registerAttendee`                       | [`rsvp/rsvp-page.ts`](src/app/rsvp/rsvp-page.ts)                                                                                       | `/rsvp`      |
| 5   | Security & user context                                                                                                                                                               | `declareExperimentalWebMcpTool(tool, injector)`, role checks, human confirmation | `listAttendeeContacts`, `removeAttendee` | [`attendees/organizer-tools.ts`](src/app/attendees/organizer-tools.ts)                                                                 | `/attendees` |
| 6   | Rate limiting                                                                                                                                                                         | `withRateLimit(tool, { maxCalls, windowMs })`                                    | `submitQuestion`                         | [`webmcp/with-rate-limit.ts`](src/app/webmcp/with-rate-limit.ts), [`questions/question-tools.ts`](src/app/questions/question-tools.ts) | `/questions` |
| 7   | Automatic usage tracking                                                                                                                                                              | `provideWebMcpUsageTracking()` (`registerTool` interceptor)                      | all tools                                | [`webmcp/provide-webmcp-usage-tracking.ts`](src/app/webmcp/provide-webmcp-usage-tracking.ts)                                           | `/usage`     |

All wiring happens in [`app.config.ts`](src/app/app.config.ts).

### Input validation with Zod

Angular does **not** validate agent input against `inputSchema`. Every tool with parameters therefore uses
a Zod schema as the single source of truth ([`webmcp/zod-input.ts`](src/app/webmcp/zod-input.ts)):

- `toInputSchema(schema)` → JSON schema advertised to the agent (`z.toJSONSchema`)
- `parseToolInput(schema, args)` → typed data, or an error result the agent can read and self-correct from

The Signal Form (example 4) uses the same Zod idea via `validateStandardSchema()`; the errors flow back to the agent
automatically.

### Example 5 – security in a nutshell

- **Least privilege:** organizer tools only exist while an organizer is signed in. They are declared against a
  dedicated `EnvironmentInjector` that is destroyed whenever the user changes, which unregisters them.
- **Defense in depth:** each call re-checks the role (also after awaiting the user's approval).
- **Identity from the session, not from arguments:** no tool accepts a "user" parameter.
- **Human in the loop:** `removeAttendee` waits for an explicit approval dialog; cancelled calls close it.
- **Untrusted content:** `listAttendeeContacts` sets `untrustedContentHint` – the seeded attendee _Mallory_
  carries a prompt injection in her favorite topics.
- WebMCP tools run in the user's browser – your backend still has to authorize every request.

## Learnings & gotchas (good talking points)

- `inject()` works inside `execute` – but **only synchronously**, before the first `await`.
- Prefer **returning error results** (`isError: true`) over throwing: the polyfill reports thrown errors
  only as a generic `OperationError`.
- Root services are created lazily: tools declared in a service constructor appear on first injection
  (the shell injects `PizzaCounter` at startup).
- Tool names must be unique – put form tools only on components rendered at most once.
- Signal Form schemas are inferred from the **initial** model: no `null`/`undefined`, no empty arrays.
- Route tools without `withAutoCleanupInjectors()` stay registered after navigating away.
- Signal Form tools return structured output `{ success, errors }` (with an `outputSchema`) since
  `@angular/forms` 22.3.2 – in 22.3.0 they returned plain text. The usage tracker and the inspector treat
  `success: false` as an error. Yes, this changed in a patch release: experimental means experimental.

## Testing

jsdom has no WebMCP and the W3C polyfill depends on real browser window internals, so the unit tests use a
tiny in-memory fake: [`src/testing/fake-model-context.ts`](src/testing/fake-model-context.ts).
`setupWebMcpTest()` installs it on `document.modelContext` and boots TestBed – then tests call tools exactly
like an agent would:

```ts
const context = await setupWebMcpTest([provideMeetupTools()]);
expect(await context.call('searchTalks', { query: 'beginner' })).toContain('beginner');
```

## Talk & article

- [docs/AngularRuhr-WebMCP.pptx](docs/AngularRuhr-WebMCP.pptx) – the slides of the talk.
- [docs/talk-script.md](docs/talk-script.md) – a suggested live-demo flow.
- [docs/article-openengineering-webmcp.md](docs/article-openengineering-webmcp.md) – a hands-on article about
  WebMCP that walks through the code of this repository, including the security, rate-limit and tracking
  patterns, and ends with exercises for a community learning session.

## Project structure

```text
src/
├── main.ts                      # installs the WebMCP polyfill, bootstraps the app
├── testing/                     # FakeModelContext + TestBed helper
└── app/
    ├── app.config.ts            # all WebMCP providers
    ├── app.routes.ts            # route-level tools (dashboard)
    ├── webmcp/                  # app tools, Zod helpers, rate limit, usage tracking
    ├── auth/                    # current user + human confirmation dialog
    ├── attendees/               # example 5 – organizer tools
    ├── dashboard/               # example 2 – route tools
    ├── pizza/                   # example 3 – service tools
    ├── rsvp/                    # example 4 – Signal Forms tool
    ├── questions/               # example 6 – rate-limited tool
    ├── usage/                   # example 7 – usage dashboard
    ├── inspector/               # the agent inspector panel
    └── meetup/                  # shared domain services (talks, attendees, host)
```

## License

[MIT](LICENSE) © 2026 Tobias Brenner
