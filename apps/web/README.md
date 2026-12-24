# @beatline/web

Marketing website only (also the privacy policy URL for the Play listing, D13): landing, features, pricing, contact (demo request), privacy policy and terms.
There is no login and no app screen here. The product is two Android apps, `apps/admin` and `apps/sales`
(see `docs/adr/0012-two-apps-and-background-tracking.md`).

The earlier web admin, auth pages, role areas and Supabase clients were removed; they are in git
history up to commit `ba9d83a`.

## Run

```bash
npm run dev:web      # from the repo root, http://localhost:3000
npm run build -w @beatline/web
```

No environment variables are needed.

## Structure

```
src/
  app/
    page.tsx              landing
    features/ pricing/ contact/ privacy/ terms/
    marketing.module.css  section, card and button styles
  components/site/        header, footer, page intro, site constants (contact email)
```

Styles follow `docs/DESIGN_SYSTEM.md` (Ledger): tokens from `@beatline/ui/src/tokens.css`, IBM Plex,
4 px radius, 1 px borders, no gradients, no emoji.

Before launch: replace `SITE.contactEmail` in `src/components/site/site.ts`, and have the privacy policy
and terms reviewed.
