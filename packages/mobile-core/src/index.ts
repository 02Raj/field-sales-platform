// Shared code for the two mobile apps (apps/admin, apps/sales). React Native only.
export * from "./theme";
export * from "./auth";
export { Placeholder } from "./components/Placeholder";
export { createMobileSupabase } from "./lib/supabase";
export { chunkedStorage, type KeyValueStorage, type SecureStoreLike } from "./lib/secureStorage";
export {
  BACKOFF_SECONDS,
  LOCAL_SCHEMA,
  MAX_ATTEMPTS_BEFORE_ALERT,
  UPLOAD_ORDER,
  newEvent,
  sortForUpload,
  type EventSource,
  type OutboxRow,
  type OutboxType,
} from "./lib/outbox";
