import { z } from "zod";

// Every event from the mobile outbox carries a client UUID (idempotency key)
// and the device timestamp. The server stamps its own time on receipt.

const uuid = z.string().uuid();
const isoDateTime = z.string().datetime({ offset: true });

export const locationFixSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  accuracyM: z.number().nonnegative(),
  recordedAt: isoDateTime,
  isMock: z.boolean(),
});

export const checkInSchema = z.object({
  visitId: uuid,
  customerId: uuid,
  routeStopId: uuid.nullable(),
  fix: locationFixSchema,
  deviceId: z.string().min(4),
  integrityToken: z.string().nullable(), // Play Integrity token, checked server-side
});

export const checkOutSchema = z.object({
  visitId: uuid,
  fix: locationFixSchema,
  outcome: z.string(),
  notes: z.string().max(1000).optional(),
  followUpDate: z.string().date().optional(),
});

export const orderSchema = z.object({
  orderId: uuid,
  visitId: uuid,
  customerId: uuid,
  orderType: z.enum(["direct", "primary", "secondary"]),
  items: z
    .array(z.object({ productId: uuid, unit: z.string(), qty: z.number().positive() }))
    .min(1),
  createdAtDevice: isoDateTime,
});

export type CheckIn = z.infer<typeof checkInSchema>;
export type CheckOut = z.infer<typeof checkOutSchema>;
export type OrderInput = z.infer<typeof orderSchema>;
