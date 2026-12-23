# ADR 0004: Offline outbox with client UUIDs

**Status:** accepted · **Date:** 2026-12-22

**Decision:** Every mobile write goes to a SQLite outbox with a device-generated UUID. Sync uploads in
order with retries. Server upserts on the UUID, so retries never duplicate.

**Consequences:** The app never blocks on network. Device time is stored but never trusted for ordering.
