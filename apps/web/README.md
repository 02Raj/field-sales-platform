# @beatline/web

Admin app for company admins and managers. Next.js App Router + Supabase SSR auth.

## Structure

```
src/
  app/
    (auth)/login/        public login page
    (app)/               signed-in shell (sidebar + top bar)
      dashboard/         KPIs and exception list (MVP-0 step 6)
      live/              live map (MVP-0 step 6)
      visits/            verification review queue (MVP-0 step 5)
      customers/         customer master + location approvals (MVP-0 step 2)
      team/              hierarchy and employees (MVP-0 step 1)
      territories/       territories and beats (MVP-0 step 2)
  features/<name>/       feature logic: queries, actions, components
  components/            app-wide UI primitives (Button, StatusPill, Table)
  lib/supabase/          server and browser clients
  middleware.ts          refreshes session, guards (app) routes
```

Rule: pages stay thin. Data access lives in `features/<name>/queries.ts` and server actions in
`features/<name>/actions.ts`.
