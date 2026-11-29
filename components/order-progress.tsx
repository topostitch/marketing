import type { OrderProgressView } from "@/lib/order-progress";
import s from "./order-progress.module.css";
export default function OrderProgress({
  progress,
}: {
  progress: OrderProgressView;
}) {
  return (
    <section className={s.progress} aria-label="Order progress">
      <h2>Order progress</h2>
      <ol className={s.stages}>
        {progress.stages.map((stage, i) => (
          <li
            key={i}
            aria-current={stage.state === "Current" ? "step" : undefined}
            className={stage.state === "Current" ? s.current : undefined}
          >
            <span className={s.marker} aria-hidden="true">
              {stage.state === "Completed" ? "✓" : i + 1}
            </span>
            <span>
              <strong>{stage.label}</strong>
              <small>{stage.state}</small>
            </span>
          </li>
        ))}
      </ol>
      <div role="status" aria-live="polite">
        <h3>{progress.status}</h3>
        <p>
          <strong>Next action:</strong> {progress.nextAction}
        </p>
      </div>
      <p>
        <strong>Turnaround estimate:</strong> {progress.estimate}
      </p>
      {progress.returnShipping && (
        <aside className={s.return} aria-label="Return shipping">
          <h3>Product return shipping</h3>
          <p>{progress.returnShipping.status}</p>
          {progress.returnShipping.carrier && (
            <p>Carrier: {progress.returnShipping.carrier}</p>
          )}
          {progress.returnShipping.trackingNumber && (
            <p>Tracking: {progress.returnShipping.trackingNumber}</p>
          )}
          {progress.returnShipping.trackingUrl && (
            <a
              href={progress.returnShipping.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Track your return shipment (opens a new tab)
            </a>
          )}
          <p>Product returns are tracked separately from digital delivery.</p>
        </aside>
      )}
    </section>
  );
}
