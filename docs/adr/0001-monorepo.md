# ADR 0001: npm-workspaces monorepo

**Status:** accepted · **Date:** 2026-12-22

**Context:** Web, mobile and Edge Functions share types, validation and geofence maths.

**Decision:** One repo with `apps/*` and `packages/*` using npm workspaces. No Turborepo/Nx until build
times justify it.

**Consequences:** One PR can change schema, types and both apps together. Mobile Metro config must
watch the repo root.
