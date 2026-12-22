"use client";

import type { CaptureResult } from "posthog-js";
import { analyticsPrivacyRequested } from "./analytics-privacy";
import { campaignKeys, clearSiteAttribution, getSiteAttribution } from "./site-attribution";

const allowedPages = new Set([
  "/", "/services", "/about", "/blog", "/contact", "/privacy",
  "/for/brands", "/for/agencies", "/for/manufacturers", "/for/developers",
]);
type EventName = "$pageview" | "project_inquiry_submitted" | "updates_signup_submitted";
const events = new Set<EventName>(["$pageview", "project_inquiry_submitted", "updates_signup_submitted"]);
let client: Promise<typeof import("posthog-js/no-external").default> | undefined;
let lastPage: string | undefined;
function finalEvent(event: CaptureResult | null) {
  if (!event || analyticsPrivacyRequested() || !events.has(event.event as EventName)) return null;
  const input = event.properties;
  const keep = ["token", "distinct_id", "$lib", "$lib_version", "$session_id", "$window_id", "$current_url", "$pathname", "$host", "$referrer", "$referring_domain", "article_path", ...campaignKeys];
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

export function captureSiteEvent(event: EventName, pathname?: string, publishedBlogArticle = false) {
  if (typeof window === "undefined") return;
  pathname ??= window.location.pathname;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (analyticsPrivacyRequested()) {
    clearSiteAttribution();
    return;
  }
  const blogArticle = publishedBlogArticle && event === "$pageview" && /^\/blog\/[a-z0-9][a-z0-9-]{0,100}$/.test(pathname);
  if (!key || !host || (!allowedPages.has(pathname) && !blogArticle)) return;
  if (event === "$pageview") {
    if (lastPage === pathname) return;
    lastPage = pathname;
  }

  const page = {
    ...getSiteAttribution(pathname, blogArticle),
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
