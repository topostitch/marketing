# P0 order progress

The shared `OrderProgress` component appears on verified intake, private order status, and the delivery information page. No dashboard, account requirement, pricing change or new infrastructure was introduced.

## Backend contract

Payment comes from the signed-webhook/reconciliation-written Airtable Payment Status and matching session reference. Intake comes from persisted intake. Later milestones use the existing order Fulfillment Notes JSON under `fulfillment`, with `version: 1` and ISO timestamp fields `receiptConfirmedAt`, `productionStartedAt`, `productionCompletedAt`, `deliveryReadyAt`, `deliveredAt`. Each stage requires all preceding milestones. Operations must record actual receipt/acceptance, production QA, authorized delivery readiness and completed delivery; time passage never advances stages. For multi-item orders each milestone means all items reached that milestone. No customer endpoint can write these fields.

Optional `exception`: information, recapture, delay, cancelled, refund_pending, refunded. Refund states must be recorded only after payment-provider evidence; the UI does not issue refunds. Optional `returnShipping`: status (not_arranged, preparing, shipped, delivered), carrier, trackingNumber, trackingUrl (HTTPS only). Returns are independent of asset delivery. Never put internal notes or sensitive addresses in these public-facing fields.

## Private access

Read-only status capabilities expire seven days after issuance, use domain-separated HMAC signing with the existing sandbox webhook secret, and fail closed in production. Status/email links do not authorize downloads or order mutations. Keep links private; rotation of the signing secret revokes them. Pages are dynamic, noindex and no-referrer. Existing verified intake can issue a fresh status link. No intake details, addresses or email are returned in the progress view.

## Remaining integration work

The existing pipeline must write verified milestones to this contract. Do not mark production or delivery completed for the payment-only rehearsal. Secure delivery must retain existing platform authorization and expiring signed asset URLs; the new delivery page is an information surface and does not yet serve assets. Processing/delivery email senders must reuse the same authorized status-link mechanism when those lifecycle senders are implemented. No dataset ownership has been established and no demonstration asset has been published.

## Repeatable verification

1. Complete a Stripe sandbox order; verify webhook reconciliation before Payment completes.
2. Save intake; refresh must show Receipt current. Test unknown/expired/tampered status links without exposing order data.
3. On an explicitly disposable backend fixture record real receipt, production start, QA completion, authorized delivery readiness, and delivery completion in sequence. Check each stage; missing predecessors must never skip stages.
4. Exercise information, recapture, delay, cancellation and provider-confirmed refunds. Preserve completed milestones and suppress active stages on terminal exceptions.
5. Check customer-capture receipt wording with a fixture only; paid customer-capture remains disabled.
6. Record insured return tracking independently; digital delivery must not mark returns delivered.
7. Verify delivery access rejects wrong-user/expired links using the existing platform.
8. Run npm test, npm run lint, npm run build, npm run test:responsive. Model tests use fixtures; they are not evidence of real production or asset delivery.
