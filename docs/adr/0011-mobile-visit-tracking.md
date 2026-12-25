# ADR 0011: Mobile-only app, visit tracking first

**Status:** accepted · **Date:** 2026-12-25

**Context.** The first customers need proof of shop visits, not a full SFA suite. The product owner closed D1 as React Native and limited this release to visit tracking.

**Decision.**

- One Expo React Native app (`apps/mobile`) for owner/manager and salesperson.
- `apps/web` is a marketing website: landing, features, pricing, contact, privacy, terms.
- Location at start/end day and check-in/out only. No background trail in this release.
- Server RPCs recompute distance and write verification results.

**Consequences.** Update ARCHITECTURE.md, IMPLEMENTATION_PLAN.md, AGENTS.md and the mobile README. Orders, payments and live tracking stay later.
