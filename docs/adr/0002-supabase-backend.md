# ADR 0002: Supabase as the backend

**Status:** accepted · **Date:** 2026-12-22

**Context:** Small team; need auth (phone OTP), Postgres with PostGIS, file storage, realtime, scheduled jobs.

**Decision:** Supabase. Business rules that must not be trusted to clients run in Edge Functions or
security-definer SQL functions.

**Consequences:** No separate API server for MVP. Vendor features (RLS, Realtime) become core; portability
is kept by using plain Postgres SQL in migrations.
