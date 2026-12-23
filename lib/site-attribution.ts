"use client";

export const attributionStorageKey = "topostitch.analytics.attribution";
export const campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
const lifetimeMs = 30 * 60 * 1000;
const placementLabels = new Set(["company_post", "jacob_post"]);

type Attribution = Record<string, string>;
type Snapshot = { expiresAt: number; values: Attribution };
let snapshot: Snapshot | undefined;

function campaignValue(key: typeof campaignKeys[number], value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (key === "utm_content") return placementLabels.has(value);
  return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(value) && !/^[0-9_-]+$/.test(value);
}

function safeArticlePath(value: unknown): value is string {
  return typeof value === "string" && /^\/blog\/[a-z0-9][a-z0-9-]{0,100}$/.test(value);
}

function safeReferrer(value: unknown): string {
  if (typeof value !== "string") return "$direct";
  try {
    const url = new URL(value);
    if (url.hostname !== window.location.hostname && (url.protocol === "https:" || url.protocol === "http:")) {
      return url.origin;
    }
  } catch { /* No usable referrer. */ }
  return "$direct";
}

function reference(referrer: string): Attribution {
  return { $referrer: referrer, $referring_domain: referrer === "$direct" ? "$direct" : new URL(referrer).hostname };
}

function storedSnapshot(now: number) {
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(attributionStorageKey) || "null");
    if (stored && typeof stored.expiresAt === "number" && stored.expiresAt >= now && stored.expiresAt <= now + lifetimeMs && stored.values) {
      const values = reference(safeReferrer(stored.values.$referrer));
      for (const key of campaignKeys) {
        if (campaignValue(key, stored.values[key])) values[key] = stored.values[key];
      }
      if (safeArticlePath(stored.values.article_path)) values.article_path = stored.values.article_path;
      return { expiresAt: stored.expiresAt as number, values };
    }
    return undefined;
  } catch { /* No usable browser storage. */ }
}

export function clearSiteAttribution() {
  snapshot = undefined;
  try { window.sessionStorage.removeItem(attributionStorageKey); } catch { /* Memory has already been cleared. */ }
}

export function getSiteAttribution(pathname: string, publishedBlogArticle: boolean) {
  const now = Date.now();
  const previous = snapshot?.expiresAt && snapshot.expiresAt >= now ? snapshot : storedSnapshot(now);
  const referrer = safeReferrer(document.referrer);
  const params = new URLSearchParams(window.location.search);
  const incoming: Attribution = {};
  for (const key of campaignKeys) {
    const value = params.get(key);
    if (campaignValue(key, value)) incoming[key] = value;
  }
  // An explicitly tagged new landing wins. Unmodified internal links preserve
  // the tab's existing source, including on a full load of Contact.
  const changedSource = Object.keys(incoming).some((key) => previous?.values[key] !== incoming[key]);
  const newExternalLanding = !snapshot && referrer !== "$direct";
  const values = changedSource || newExternalLanding || !previous
    ? { ...reference(referrer), ...incoming }
    : { ...previous.values };
  if (publishedBlogArticle && safeArticlePath(pathname) && !values.article_path) values.article_path = pathname;
  snapshot = { expiresAt: now + lifetimeMs, values };
  try { window.sessionStorage.setItem(attributionStorageKey, JSON.stringify(snapshot)); } catch { /* Retain attribution in memory only. */ }
  return values;
}
