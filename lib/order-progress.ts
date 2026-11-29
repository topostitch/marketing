import { pilotPolicy, type CartItem } from "./fulfillment-policy";
export type FulfillmentProgress = {
  version: 1;
  receiptConfirmedAt?: string;
  productionStartedAt?: string;
  productionCompletedAt?: string;
  deliveryReadyAt?: string;
  deliveredAt?: string;
  exception?:
    | "information"
    | "recapture"
    | "delay"
    | "cancelled"
    | "refund_pending"
    | "refunded";
  returnShipping?: {
    status: "not_arranged" | "preparing" | "shipped" | "delivered";
    carrier?: string;
    trackingNumber?: string;
    trackingUrl?: string;
  };
};
const exceptions = {
  information: [
    "Additional information needed",
    "Contact TopoStitch to confirm the missing product information.",
  ],
  recapture: [
    "Recapture required",
    "Review the corrective guidance from TopoStitch before submitting new captures.",
  ],
  delay: [
    "Production delayed",
    "Contact TopoStitch for a revised estimate. The original turnaround is not a revised delivery promise.",
  ],
  cancelled: [
    "Order cancelled",
    "Review your cancellation confirmation for service-fee and shipping-cost treatment.",
  ],
  refund_pending: [
    "Refund pending",
    "Watch for confirmation that the refund has been issued.",
  ],
  refunded: [
    "Refund issued",
    "Review the refund confirmation for the amount and payment details.",
  ],
} as const;
function recorded(value: unknown) {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}
export function deriveOrderProgress(input: {
  paid: boolean;
  intakeSaved: boolean;
  items: Pick<CartItem, "capture" | "deliverable">[];
  fulfillment?: FulfillmentProgress;
}) {
  const f = input.fulfillment?.version === 1 ? input.fulfillment : undefined;
  const physical = input.items.some((i) => i.capture === "ship");
  const captures = input.items.some((i) => i.capture === "captures");
  const receipt =
    physical && captures
      ? "Products received / captures accepted"
      : physical
        ? "Product receipt"
        : "Capture acceptance";
  // Require every preceding milestone: malformed or incomplete records never skip stages.
  const completed = [input.paid, false, false, false, false];
  completed[1] = completed[0] && input.intakeSaved;
  completed[2] = completed[1] && recorded(f?.receiptConfirmedAt);
  completed[3] =
    completed[2] &&
    recorded(f?.productionStartedAt) &&
    recorded(f?.productionCompletedAt);
  completed[4] =
    completed[3] && recorded(f?.deliveryReadyAt) && recorded(f?.deliveredAt);
  const current = completed.findIndex((v) => !v);
  const exception =
    f?.exception && Object.hasOwn(exceptions, f.exception)
      ? exceptions[f.exception]
      : undefined;
  const stopped = ["cancelled", "refund_pending", "refunded"].includes(
    f?.exception || "",
  );
  const statuses = [
    "Payment awaiting verification",
    "Intake needed",
    physical ? "Awaiting product receipt" : "Awaiting capture acceptance",
    recorded(f?.productionStartedAt)
      ? "Production in progress"
      : "Ready for production",
    recorded(f?.deliveryReadyAt) ? "Deliverables ready" : "Preparing delivery",
  ];
  const actions = [
    "Return after payment verification or contact TopoStitch.",
    "Complete your product intake.",
    "Follow your approved receipt instructions. Do not ship products during this sandbox preview.",
    "No action is needed unless TopoStitch requests additional information.",
    "Use the authorized delivery instructions when your files are ready.",
  ];
  const estimates = [
    ...new Set(
      input.items
        .map((i) => pilotPolicy.turnaround[i.deliverable])
        .filter(Boolean),
    ),
  ];
  const shipping = physical ? f?.returnShipping : undefined;
  let trackingUrl: string | undefined;
  try {
    const u = new URL(shipping?.trackingUrl || "");
    if (u.protocol === "https:" && !u.username && !u.password)
      trackingUrl = u.href;
  } catch {}
  return {
    stages: ["Payment", "Intake", receipt, "Production", "Delivery"].map(
      (label, i) => ({
        label,
        state: completed[i]
          ? "Completed"
          : i === current && !stopped
            ? "Current"
            : stopped
              ? "Not completed"
              : "Upcoming",
      }),
    ),
    status:
      exception?.[0] ||
      (current === -1 ? "Delivery completed" : statuses[current]),
    nextAction:
      (f?.exception === "recapture" && physical
        ? "TopoStitch will confirm the corrective capture plan. Its own capture and processing errors are corrected without additional charges."
        : exception?.[1]) ||
      (current === -1
        ? "Contact TopoStitch if you need help with your deliverables."
        : actions[current]),
    exception: Boolean(exception),
    estimate: stopped
      ? "Turnaround no longer applies to this order."
      : `${estimates.join(" / ") || "Individually quoted"}. ${pilotPolicy.timing} Shipping transit is excluded.${f?.exception === "delay" ? " Revised estimate pending." : ""}`,
    returnShipping: physical
      ? {
          status:
            (
              {
                not_arranged: "Not arranged",
                preparing: "Preparing return",
                shipped: "Shipped",
                delivered: "Delivered",
              } as Record<string, string>
            )[shipping?.status || ""] || "Not arranged",
          carrier: shipping?.carrier,
          trackingNumber: shipping?.trackingNumber,
          trackingUrl,
        }
      : undefined,
  };
}
export type OrderProgressView = ReturnType<typeof deriveOrderProgress>;
