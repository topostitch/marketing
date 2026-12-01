import OrderDownloads from "@/components/order-downloads";
import type { Metadata } from "next";
import Link from "next/link";
import OrderProgress from "@/components/order-progress";
import { getOrderStatus } from "@/lib/order-access";
import s from "../../marketing-layout.module.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Your deliverables",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; access?: string; order?: string }>;
}) {
  const { token, access, order } = await searchParams;
  let progress;
  try {
    if (token) progress = await getOrderStatus(token);
  } catch {}
  return (
    <main id="main-content" className={s.page}>
      <header className={s.salesIntro}>
        <h1>Your deliverables</h1>
        <p>Private sandbox order information</p>
      </header>
      <div className={s.editorial}>
        {access && order && <OrderDownloads orderId={order} access={access} />}
        {progress ? (
          <>
            <OrderProgress progress={progress} />
            <p>
              Downloads require separate authorization through the existing
              secure delivery service. This status link does not grant access to
              assets. Follow your verified delivery instructions; no files are
              released from this preview page.
            </p>
            <Link href={`/order/status?token=${encodeURIComponent(token!)}`}>
              View order status
            </Link>
          </>
        ) : (
          <>
            <h2>Order link unavailable</h2>
            <p>
              This private link may have expired, or the order service may be
              unavailable. Contact TopoStitch for assistance. No order
              information is shown without a valid link.
            </p>
            <Link href="/contact">Contact TopoStitch</Link>
          </>
        )}
      </div>
    </main>
  );
}
