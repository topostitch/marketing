import { createOrderStatusToken } from "./order-access";
import { verifyPilotPayment } from "./pilot-checkout";
import { airtable } from "./pilot-storage";

// Called by the signed webhook after durable payment reconciliation, never by an unverified redirect.
export async function sendPilotIntakeEmail(id: string) {
  const verified = await verifyPilotPayment(id);
  if (
    !verified ||
    verified.order.fields["Payment Status"] !== "Paid" ||
    verified.order.fields["Stripe Checkout Session ID"] !== id
  )
    throw new Error("Reconcile payment before sending intake.");
  if (verified.order.fields["Intake Email ID"]) return;
  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const host = process.env.VERCEL_URL;
  const email = verified.session.customer_details?.email?.trim().toLowerCase();
  if (
    !key ||
    !from ||
    !email ||
    !host ||
    !/^[a-z0-9.-]+\.vercel\.app$/i.test(host)
  )
    throw new Error("Sandbox order email is not configured.");
  const url = new URL("/order/complete", `https://${host}`);
  url.searchParams.set("session_id", id);
  const orderId = String(verified.order.fields["Order ID"]);
  const statusUrl = new URL("/order/status", `https://${host}`);
  // Stable across webhook retries: use the Stripe session creation timestamp.
  const issuedAt = Number(verified.session.created) * 1000;
  if (!Number.isFinite(issuedAt))
    throw new Error("Missing payment creation time.");
  statusUrl.searchParams.set(
    "token",
    createOrderStatusToken(orderId, issuedAt),
  );
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `pilot-intake/${orderId}`,
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "TopoStitch sandbox payment confirmed — complete your intake",
      text: `Your sandbox payment has been verified. Order: ${orderId}\n\nComplete your order intake: ${url.href}\n\nPrivate order status (link expires seven days after checkout): ${statusUrl.href}\nKeep this link private. Contact TopoStitch if it expires.\n\nThis is a test order. Do not ship a product or upload a real capture dataset. Shipping and secure submission instructions require operational approval. This transactional message does not subscribe you to marketing.`,
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Order email was not accepted.");
  const result = await response.json();
  if (typeof result.id !== "string" || !result.id || result.error)
    throw new Error("Order email was not confirmed.");
  await airtable(
    `${process.env.AIRTABLE_ORDERS_TABLE_ID}/${verified.order.id}`,
    "PATCH",
    {
      fields: { "Intake Email ID": result.id },
    },
  );
}
