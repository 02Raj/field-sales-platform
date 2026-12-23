// Shared domain model. Mirrors the enums in supabase/migrations/20261222000001_foundation.sql.
// Build-order mnemonic "O-C-V-O-T": Org -> Customer -> Visit -> Order -> Target.

export type OrgKind = "manufacturer" | "distributor";

export type AppRole = "company_admin" | "manager" | "sales_executive" | "back_office";

export type CustomerType = "distributor" | "dealer" | "retailer" | "b2b";

export type LocationStatus = "unverified" | "verified" | "correction_pending";

/** Visit lifecycle. Only the server (verify-visit) moves a visit out of in_progress. */
export type VisitStatus =
  | "planned"
  | "in_progress"
  | "verified"
  | "pending_review"
  | "rejected"
  | "missed"
  | "rescheduled"
  | "exception"
  | "not_required";

export type RiskLevel = "low" | "medium" | "high";

/** Machine-readable reasons shown to managers beside a status. */
export type RiskReason =
  | "outside_geofence"
  | "poor_gps_accuracy"
  | "stale_location"
  | "mock_location"
  | "device_not_registered"
  | "device_integrity_failed"
  | "impossible_travel"
  | "same_spot_multiple_customers"
  | "reused_photo"
  | "customer_location_unverified"
  | "short_dwell";

export type VisitOutcome =
  | "order_placed"
  | "no_order_stock_available"
  | "no_order_not_interested"
  | "shop_closed"
  | "owner_not_available"
  | "product_not_available"
  | "payment_issue"
  | "follow_up_required"
  | "new_customer_lead"
  | "demo_given"
  | "display_checked"
  | "competitor_info"
  | "complaint"
  | "other";

export type OrderType = "direct" | "primary" | "secondary";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface LocationFix extends GeoPoint {
  accuracyM: number;
  recordedAt: string; // ISO string, device clock
  isMock: boolean;
}

export interface VerificationResult {
  status: Extract<VisitStatus, "verified" | "pending_review" | "rejected">;
  risk: RiskLevel;
  reasons: RiskReason[];
  distanceM: number;
}
