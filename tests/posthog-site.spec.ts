import { expect, test, type Page } from "@playwright/test";

type AnalyticsEvent = { event: string; properties: Record<string, unknown> };

async function observe(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
    Object.defineProperty(navigator, "userAgentData", { get: () => undefined });
  });
  const events: AnalyticsEvent[] = [];
  const requests: string[] = [];
  await page.route("https://us.i.posthog.com/**", async (route) => {
    const data = route.request().postData();
    requests.push(route.request().url());
    if (data) {
      const raw = new URLSearchParams(data).get("data") || data;
      let event: AnalyticsEvent | { batch: AnalyticsEvent[] };
      try { event = JSON.parse(raw); } catch { event = JSON.parse(Buffer.from(raw, "base64").toString()); }
      events.push(...("batch" in event ? event.batch : [event]));
    }
    await route.fulfill({ status: 200, json: { status: 1 } });
  });
  return { events, requests };
}

test.use({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/132.0.0.0 Safari/537.36" });
test.skip(!process.env.NEXT_PUBLIC_POSTHOG_KEY, "Build and run with a mock PostHog key to exercise browser capture");

test("only pageviews and successful form outcomes are sent, with no form data or identifying query values", async ({ page }) => {
  const { events, requests } = await observe(page);
  await page.route("**/api/updates-signup", (route) => route.fulfill({ status: 200, json: { saved: true } }));
  let attempt = 0;
  await page.route("**/api/contact", (route) => route.fulfill(
    ++attempt === 1 ? { status: 503, json: { error: "Try again." } } : { status: 200, json: { success: true } },
  ));
  await page.goto("/?utm_source=LinkedIn&customer=private-query-value", { referer: "https://example.net/private-referrer-path?private=true" });
  await expect.poll(() => events.length).toBe(1);
  expect(events[0].properties).toMatchObject({ utm_source: "LinkedIn", $referrer: "https://example.net", $pathname: "/", $process_person_profile: false });
  expect(events[0].properties.distinct_id).toBeTruthy();
  const signup = page.getByRole("form", { name: "Get TopoStitch updates" });
  await signup.getByRole("textbox", { name: "Email address" }).fill("do-not-send@example.com");
  await signup.getByRole("button", { name: "Sign up" }).click();
  await expect.poll(() => events.filter((event) => event.event === "updates_signup_submitted").length).toBe(1);

  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Contact" }).click();
  await expect.poll(() => events.filter((event) => event.event === "$pageview").length).toBe(2);
  await page.getByLabel("Name", { exact: true }).fill("Private Demo");
  await page.getByLabel("Email", { exact: true }).fill("do-not-send@example.com");
  await page.getByLabel("Inquiry category").selectOption("agencies");
  await page.getByLabel("Project description").fill("private inquiry content");
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect(page.getByRole("form", { name: "Project inquiry" }).getByRole("alert")).toHaveText("Try again.");
  expect(events.some((event) => event.event === "project_inquiry_submitted")).toBeFalsy();
  await page.getByRole("button", { name: "Send inquiry" }).click();
  await expect.poll(() => events.filter((event) => event.event === "project_inquiry_submitted").length).toBe(1);

  expect(events.map((event) => event.event)).toEqual(["$pageview", "updates_signup_submitted", "$pageview", "project_inquiry_submitted"]);
  expect(JSON.stringify(events)).not.toMatch(/private-query-value|private-referrer-path|do-not-send|Private Demo|private inquiry content/);
  expect(requests.every((url) => new URL(url).pathname === "/e/")).toBeTruthy();
  expect((await page.context().cookies()).filter((cookie) => cookie.name.startsWith("ph_"))).toHaveLength(0);
});

test("Global Privacy Control suppresses analytics", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { get: () => true }));
  const { events, requests } = await observe(page);
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Contact" }).click();
  await expect(page.getByRole("form", { name: "Project inquiry" })).toBeVisible();
  expect(events).toHaveLength(0);
  expect(requests).toHaveLength(0);
});

test("privacy opt-out persists and suppresses pageviews and form analytics without blocking forms", async ({ page }) => {
  const { events, requests } = await observe(page);
  await page.route("**/api/updates-signup", (route) => route.fulfill({ status: 200, json: { saved: true } }));
  await page.goto("/privacy");
  await expect.poll(() => events.length).toBe(1);
  await page.getByRole("button", { name: "Opt out of analytics on this browser" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Analytics are off in this browser" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Remove analytics opt-out" })).toBeVisible();
  await page.goto("/");
  const signup = page.getByRole("form", { name: "Get TopoStitch updates" });
  await signup.getByRole("textbox", { name: "Email address" }).fill("do-not-send@example.com");
  const sent = page.waitForResponse("**/api/updates-signup");
  await signup.getByRole("button", { name: "Sign up" }).click();
  expect((await sent).ok()).toBeTruthy();
  expect(requests).toHaveLength(1);
  await page.goto("/privacy");
  await page.getByRole("button", { name: "Remove analytics opt-out" }).click();
  await page.goto("/services");
  await expect.poll(() => events.length).toBe(2);
  expect(events[1].properties.$pathname).toBe("/services");
});
