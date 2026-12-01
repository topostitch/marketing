import { fulfillmentSnapshot } from "./fulfillment-bridge";
import { createHmac, timingSafeEqual } from "node:crypto";
import { findRecord } from "./pilot-storage";
import {
  deriveOrderProgress,
  type FulfillmentProgress,
} from "./order-progress";
import type { CartItem } from "./fulfillment-policy";
// Domain-separated, read-only capability. Never authorizes assets or changes to an order.
function signature(payload: string) {
  const key = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || process.env.VERCEL_ENV === "production")
    throw new Error("Sandbox order access unavailable.");
  return createHmac("sha256", key)
    .update(`topostitch-order-status-v1:${payload}`)
    .digest("base64url");
}
export function createOrderStatusToken(orderId: string, now = Date.now()) {
  const payload = Buffer.from(
    JSON.stringify({ orderId, expires: now + 7 * 86400000 }),
  ).toString("base64url");
  return `${payload}.${signature(payload)}`;
}
export function readOrderStatusToken(token: string, now = Date.now()): string {
  if (token.length > 1024) throw new Error("Invalid order link.");
  const parts = token.split(".");
  if (parts.length !== 2) throw new Error("Invalid order link.");
  const expected = Buffer.from(signature(parts[0]));
  const actual = Buffer.from(parts[1]);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual))
    throw new Error("Invalid order link.");
  const data = JSON.parse(Buffer.from(parts[0], "base64url").toString());
  if (
    typeof data.orderId !== "string" ||
    !/^pilot_[a-f0-9-]{36}_[a-f0-9]{16}$/.test(data.orderId) ||
    !Number.isFinite(data.expires) ||
    data.expires <= now ||
    data.expires > now + 7 * 86400000
  )
    throw new Error("Expired order link.");
  return data.orderId;
}
export async function getOrderStatus(token: string) {
  const id = readOrderStatusToken(token);
  const order = await findRecord(
    process.env.AIRTABLE_ORDERS_TABLE_ID!,
    "Order ID",
    id,
  );
  if (!order) throw new Error("Order unavailable.");
  const notes = JSON.parse(String(order.fields["Fulfillment Notes"] || "{}"));
  if (notes.kind !== "pilot-v1" || !Array.isArray(notes.items))
    throw new Error("Order unavailable.");
  const payment = order.fields["Payment Status"];
  // Paid is written only by verified reconciliation; refunds must not erase the historical milestone.
  const paid =
    ["Paid", "Refunded", "Partially Refunded"].includes(String(payment)) &&
    typeof order.fields["Stripe Checkout Session ID"] === "string";
  const fulfillment: FulfillmentProgress | undefined =
    payment === "Refunded"
      ? { ...notes.fulfillment, version: 1, exception: "refunded" }
      : (await fulfillmentSnapshot(id)) || notes.fulfillment;
  return deriveOrderProgress({
    paid,
    intakeSaved: Boolean(notes.intake),
    items: notes.items as CartItem[],
    fulfillment,
  });
}
