"use client";

import type { CaptureResult } from "posthog-js";

const allowedPages = new Set([
  "/", "/services", "/about", "/contact", "/privacy",
  "/for/brands", "/for/agencies", "/for/manufacturers", "/for/developers",
]);
const campaignKeys = ["utm_source", "utm_medium", "utm_campaign"] as const;
type EventName = "$pageview" | "project_inquiry_submitted" | "updates_signup_submitted";
const events = new Set<EventName>(["$pageview", "project_inquiry_submitted", "updates_signup_submitted"]);
let client: Promise<typeof import("posthog-js/no-external").default> | undefined;
let lastPage: string | undefined;
let attribution: Record<string, string> | undefined;

function privacyRequested() {
  return navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

function getAttribution() {
  if (attribution) return attribution;
  let referrer = "$direct";
  let referrerDomain = "$direct";
  try {
    const url = new URL(document.referrer);
    if (url.hostname !== window.location.hostname && (url.protocol === "https:" || url.protocol === "http:")) {
      referrer = url.origin;
      referrerDomain = url.hostname;
    }
  } catch { /* No referrer. */ }
  const params = new URLSearchParams(window.location.search);
  attribution = { $referrer: referrer, $referring_domain: referrerDomain };
  for (const key of campaignKeys) {
    const value = params.get(key);
    if (value && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(value) && !/^[0-9_-]+$/.test(value)) {
      attribution[key] = value;
    }
  }
  return attribution;
}

function finalEvent(event: CaptureResult | null) {
  if (!event || privacyRequested() || !events.has(event.event as EventName)) return null;
  const input = event.properties;
  const keep = ["token", "distinct_id", "$lib", "$lib_version", "$session_id", "$window_id", "$current_url", "$pathname", "$host", "$referrer", "$referring_domain", ...campaignKeys];
  return {
    event: event.event,
    uuid: event.uuid,
    timestamp: event.timestamp,
    properties: {
      ...Object.fromEntries(keep.filter((key) => typeof input[key] === "string").map((key) => [key, input[key]])),
      $process_person_profile: false,
      $geoip_disable: true,
    },
  };
}

export function captureSiteEvent(event: EventName, pathname?: string) {
  if (typeof window === "undefined") return;
  pathname ??= window.location.pathname;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (!key || !host || !allowedPages.has(pathname) || privacyRequested()) return;
  if (event === "$pageview") {
    if (lastPage === pathname) return;
    lastPage = pathname;
  }

  const page = {
    ...getAttribution(),
    $current_url: new URL(pathname, location.origin).href,
    $pathname: pathname,
    $host: location.hostname,
  };

  client ??= import("posthog-js/no-external").then(({ default: posthog }) => {
    posthog.init(key, {
      api_host: host,
      defaults: "2026-08-30",
      person_profiles: "never",
      persistence: "memory",
      disable_persistence: true,
      capture_pageview: false,
      capture_pageleave: false,
      capture_performance: false,
      autocapture: false,
      disable_session_recording: true,
      disable_surveys: true,
      disable_conversations: true,
      disable_product_tours: true,
      save_campaign_params: false,
      save_referrer: false,
      disable_external_dependency_loading: true,
      advanced_disable_flags: true,
      disable_compression: true,
      request_batching: false,
      before_send: finalEvent,
    });
    return posthog;
  });
  void client.then((posthog) => posthog.capture(event, page)).catch(() => undefined);
}
