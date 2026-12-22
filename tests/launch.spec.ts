import { test, expect } from "@playwright/test";

for (const width of [390, 768, 1440]) {
  test(`launch pages and navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Know before you buy.");
    await expect(page.getByText("3D PRODUCT MODELS", { exact: true })).toBeVisible();
    const nav = page.getByRole("navigation", { name: width < 851 ? "Mobile navigation" : "Main navigation" });
    if (width < 851) await page.getByRole("button", { name: "Open navigation" }).click();
    await expect(nav.getByRole("link")).toHaveText(["Home", "Services", "About", "Contact"]);
    await nav.getByRole("link", { name: "Services" }).click();
    await page.goto("/services#manufacturers");
    const cta = page.getByRole("region", { name: "How we can help your team" })
      .getByRole("link", { name: "Discuss your project", exact: true });
    await expect(cta).toHaveAttribute("href", "/contact?category=manufacturers");
    await cta.click();
    await expect(page.getByLabel("Inquiry category")).toHaveValue("manufacturers");
    for (const route of ["/", "/services", "/for/brands", "/for/agencies", "/for/manufacturers", "/for/developers", "/about", "/contact", "/privacy"]) {
      // WebKit can report a valid revalidation as 304 after client navigation.
      expect([200, 304]).toContain((await page.goto(route))?.status());
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}

test("inquiry form retains inputs on failure and confirms a successful retry", async ({ page }) => {
  let attempts = 0;
  await page.route("**/api/contact", async (route) => {
    attempts++;
    expect(route.request().postDataJSON()).toMatchObject({
      name: "Test Visitor",
      email: "test@example.com",
      category: "agencies",
      description: "Please help us prepare a lamp model for our catalog.",
    });
    await route.fulfill(attempts === 1
      ? { status: 502, json: { error: "Please try again." } }
      : { status: 200, json: { success: true } });
  });
  await page.goto("/contact");
  await page.getByLabel("Name", { exact: true }).fill("Test Visitor");
  await page.getByLabel("Email", { exact: true }).fill("test@example.com");
  await page.getByLabel("Inquiry category").selectOption("agencies");
  const description = page.getByLabel("Project description");
  await description.fill("Please help us prepare a lamp model for our catalog.");
  const send = page.getByRole("button", { name: "Send inquiry" });
  await send.click();
  await expect(page.getByRole("form", { name: "Project inquiry" }).getByRole("alert")).toHaveText("Please try again.");
  await expect(description).toHaveValue("Please help us prepare a lamp model for our catalog.");
  await send.click();
  await expect(page.getByRole("heading", { name: "Thanks for reaching out" })).toBeFocused();
  expect(attempts).toBe(2);
});

test("legacy purchase pages redirect and commerce handlers return 404", async ({ request }) => {
  for (const route of ["/cart", "/checkout/basic", "/order", "/order/status"]) {
    const response = await request.get(route, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe("/contact");
  }
  for (const route of ["/api/cart/checkout", "/api/stripe/webhook", "/api/order/intake", "/api/interests"]) {
    expect((await request.post(route, { data: {} })).status()).toBe(404);
  }
});

test("About omits the breadcrumb and reveals its own heading", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 667 });
  await page.goto("/about");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const heading = page.getByRole("heading", { name: "Independent. Founder-led. Rooted in lived experience." });
  await expect(heading).toHaveAttribute("data-reveal-state", "pending");
  await heading.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(heading).toHaveAttribute("data-reveal-state", "entered");
  await expect(heading).toHaveCSS("opacity", "1");
});

test("reduced-motion visitors see content without animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/", "/services#production"]) {
    await page.goto(route);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toHaveCSS("animation-name", "none");
    await expect(heading).toHaveCSS("opacity", "1");
    for (const item of await page.locator("[data-content-reveal]").all()) {
      await expect(item).toHaveCSS("opacity", "1");
      await expect(item).toHaveCSS("transform", "none");
    }
  }
});

test("homepage closing actions sit side by side", async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const section = page.getByRole("heading", { name: "Start with one product" }).locator("..");
    const primary = section.getByRole("link", { name: "Discuss a project" });
    const secondary = section.getByRole("link", { name: "Meet the founder" });
    await expect(primary).toHaveAttribute("href", "/contact");
    await expect(secondary).toHaveAttribute("href", "/about");
    const a = await primary.boundingBox();
    const b = await secondary.boundingBox();
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    expect(b!.x).toBeGreaterThan(a!.x + a!.width);
    expect(Math.abs(a!.y + a!.height / 2 - b!.y - b!.height / 2)).toBeLessThan(2);
  }
});

test("homepage hero actions sit side by side", async ({ page }) => {
  for (const width of [320, 390, 851, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const hero = page.getByRole("heading", { level: 1 }).locator("xpath=ancestor::section");
    const primary = hero.getByRole("link", { name: "Discuss a project" });
    const secondary = hero.getByRole("link", { name: "Explore services" });
    await expect(primary).toHaveAttribute("href", "/contact");
    await expect(secondary).toHaveAttribute("href", "/services");
    await expect(hero.locator('[data-content-reveal="action"]')).toHaveCSS("transform", "none");
    const a = (await primary.boundingBox())!;
    const b = (await secondary.boundingBox())!;
    expect(b.x).toBeGreaterThan(a.x + a.width);
    expect(Math.abs(a.y + a.height / 2 - b.y - b.height / 2)).toBeLessThan(2);
    expect(Math.min(a.height, b.height)).toBeGreaterThanOrEqual(44);
  }
});

const headingName = "Start with what you have";

for (const width of [390, 1440]) {
  test(`homepage content reveals individually after entering the viewport at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width, height: 720 });
    await page.goto("/");
    const heading = page.getByRole("heading", { name: headingName });
    const section = page.getByRole("region", { name: headingName });
    const copy = section.locator('[data-content-reveal="copy"]');
    const action = section.getByRole("link", { name: "See production services" });
    await expect(heading).toHaveAttribute("data-reveal-state", "pending");
    await expect(copy).toHaveAttribute("data-reveal-state", "pending");
    await expect(heading).toHaveCSS("opacity", "0");
    await heading.evaluate(async (el) => {
      const edge = (visualViewport?.height ?? innerHeight) + (visualViewport?.offsetTop ?? 0);
      // Bring just the top of the heading into view, short of its 48px threshold.
      window.scrollBy(0, el.getBoundingClientRect().top - 64 - edge + 18);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await expect(heading).toHaveAttribute("data-reveal-state", "pending");
    await heading.evaluate((el) => {
      const edge = (visualViewport?.height ?? innerHeight) + (visualViewport?.offsetTop ?? 0);
      window.scrollBy(0, el.getBoundingClientRect().top - 64 - edge + 52);
    });
    await expect(heading).toHaveAttribute("data-reveal-state", "entered");
    await expect(copy).toHaveAttribute("data-reveal-state", "pending");
    await expect(action).toHaveAttribute("data-reveal-state", "pending");
    await expect(section).toHaveCSS("animation-name", "none");
    await expect(heading).toHaveCSS("animation-duration", "0.4s");
    await expect(heading).toHaveCSS("opacity", "1");
    await action.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(copy).toHaveAttribute("data-reveal-state", "entered");
    await expect(action).toHaveAttribute("data-reveal-state", "entered");
    await expect(copy).toHaveCSS("animation-delay", "0.065s");
    await expect(action).toHaveCSS("animation-delay", "0.12s");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(heading).toHaveAttribute("data-reveal-state", "entered");
  });
}

test("homepage content stays visible without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto("/");
    const heading = page.getByRole("heading", { name: headingName });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toHaveCSS("opacity", "1");
    await expect(heading).toHaveCSS("transform", "none");
  } finally {
    await page.close();
  }
});

test("hero items use distinct 400ms fades with a 64px rise", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hero = page.locator("main > section").first();
  const items = [["heading", "0s"], ["copy", "0.09s"], ["action", "0.15s"], ["image", "0.085s"]]
    .map(([kind, delay]) => ({ item: hero.locator(`[data-content-reveal="${kind}"]`).first(), delay }));
  for (const { item, delay } of items) {
    await expect(item).toHaveCSS("animation-duration", "0.4s");
    await expect(item).toHaveCSS("animation-delay", delay);
  }
  // Hold all entrances at their backwards-filled first frame. This checks the rendered
  // opacity and travel without relying on animation event delivery under CI load.
  const hold = await page.addStyleTag({ content: "main > section:first-child [data-content-reveal] { animation-delay: 60s !important; }" });
  for (const { item } of items) {
    await expect(item).toHaveCSS("opacity", "0");
    await expect(item).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 64)");
  }
  await hold.evaluate((style) => { style.parentNode?.removeChild(style); });
  for (const { item } of items) {
    await expect(item).toHaveCSS("opacity", "1");
    await expect(item).toHaveCSS("transform", "none");
  }
  await expect(hero).toHaveCSS("animation-name", "none");
});

test("homepage cards reveal independently instead of animating the grid", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/");
  const audience = page.getByRole("region", { name: "Who we work with" });
  const cards = audience.locator('[data-content-reveal="card"]');
  expect(await cards.count()).toBeGreaterThan(1);
  const first = cards.nth(0);
  const second = cards.nth(1);
  await expect(first).toHaveAttribute("data-reveal-state", "pending");
  await first.evaluate((el) => {
    const edge = (visualViewport?.height ?? innerHeight) + (visualViewport?.offsetTop ?? 0);
    window.scrollBy(0, el.getBoundingClientRect().top - 64 - edge + 56);
  });
  await expect(first).toHaveAttribute("data-reveal-state", "entered");
  await expect(second).toHaveAttribute("data-reveal-state", "pending");
  await expect(first.locator("..")).toHaveCSS("animation-name", "none");
  await second.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(second).toHaveAttribute("data-reveal-state", "entered");
  await expect(second).toHaveCSS("animation-delay", "0.08s");
});

test("services describes workflow support without a separate brand", async ({ page }) => {
  await page.goto("/services");
  await expect(page.getByRole("main")).not.toContainText("TopoStitch Practice");
  await expect(page.getByText(/Not sure what to capture or send\?/)).toBeVisible();
});

test("CTA buttons have no underline and inline email links keep it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const main = page.getByRole("main");
  for (const label of ["Discuss a project", "Explore services", "Meet the founder", "See production services"]) {
    const ctas = main.getByRole("link", { name: label, exact: true });
    for (const cta of await ctas.all()) {
      await expect(cta).toHaveCSS("text-decoration-line", "none");
    }
    expect(await ctas.count()).toBeGreaterThan(0);
  }
  const secondary = main.getByRole("link", { name: "Explore services", exact: true });
  await expect(secondary).not.toHaveCSS("box-shadow", "none");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/services");
  const teams = page.getByRole("region", { name: "How we can help your team" });
  await expect(teams.getByRole("link", { name: "Discuss your project", exact: true }))
    .toHaveCSS("text-decoration-line", "none");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(teams.getByRole("link", { name: "Discuss your project", exact: true }))
    .toHaveCSS("text-decoration-line", "none");
  await page.goto("/privacy");
  await expect(page.getByRole("main").getByRole("link", { name: "info@topostitch.dev" }))
    .toHaveCSS("text-decoration-line", "underline");
});

test("contact uses shared, aligned single-line field controls", async ({ page }) => {
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/contact");
    const names = ["Name", "Email", "Company (optional)", "Website (optional)", "Inquiry category"];
    const fields = await Promise.all(names.map(async (name) => {
      const field = name === "Inquiry category"
        ? page.getByRole("form", { name: "Project inquiry" }).getByRole("combobox")
        : page.getByLabel(name, { exact: true });
      if (name !== "Inquiry category") await expect(field).toHaveClass(/ts-input/);
      return (await field.boundingBox())!;
    }));
    for (const field of fields) {
      expect(field.height).toBeGreaterThanOrEqual(44);
      expect(Math.abs(field.height - fields[0].height)).toBeLessThan(0.5);
    }
    if (width > 450) {
      expect(Math.abs(fields[0].y - fields[1].y)).toBeLessThan(0.5);
      expect(Math.abs(fields[2].y - fields[3].y)).toBeLessThan(0.5);
    } else {
      expect(fields[1].y).toBeGreaterThan(fields[0].y + fields[0].height);
    }
  }
});

test("contact labels stay legible on the light form in system dark mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/contact");
  for (const [labelText, id] of [
    ["Name", "contact-name"], ["Email", "contact-email"],
    ["Company (optional)", "contact-company"], ["Website (optional)", "contact-website"],
  ]) {
    const label = page.locator(`label[for="${id}"]`);
    await expect(label).toHaveText(labelText);
    await expect(label).toBeVisible();
    await expect(label).toHaveCSS("color", "rgb(23, 23, 20)");
    await expect(label).toHaveCSS("opacity", "1");
    await expect(page.getByLabel(labelText, { exact: true })).toHaveAttribute("id", id);
  }
});

test("Home audience links open the matching team page", async ({ page }) => {
  await page.goto("/");
  for (const [name, path, heading] of [
    ["3D models for online stores", "/for/brands", "3D product models for Shopify and online stores"],
    ["Outsourcing for agencies", "/for/agencies", "Outsourced 3D production for agencies"],
    ["CAD to web-ready 3D", "/for/manufacturers", "Web-ready 3D models from your CAD files and products"],
    ["GLB and USDZ for your viewer", "/for/developers", "3D models prepared for your viewer and file size limits"],
  ]) {
    await page.goto("/");
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    const cta = page.getByRole("main").getByRole("link", { name: path === "/for/brands" ? "Discuss a one-product pilot" : "Discuss a project" }).first();
    await expect(cta).toHaveAttribute("href", `/contact?category=${path.split("/").pop()}`);
  }
});

test("a Services team deep link reveals and highlights the selected row", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 760 });
  await page.addInitScript(() => {
    document.addEventListener("animationstart", (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && event.animationName.includes("audience-arrive")) {
        target.dataset.arrivalAnimationStarted = "true";
      }
    });
  });
  await page.goto("/services#agencies");
  const target = page.getByRole("article", { name: "Agencies and 3D providers" });
  await expect(target).toBeInViewport({ ratio: 0.65 });
  await expect(target).toHaveAttribute("data-audience-current", "");
  await expect(page.locator("[data-audience-current]")).toHaveCount(1);
  for (const part of ["title", "copy"]) {
    const element = target.locator(`[data-audience-part="${part}"]`);
    await expect(element).toHaveCSS("animation-duration", "0.4s");
    await expect(element).toHaveAttribute("data-arrival-animation-started", "true");
  }
  const cta = page.getByRole("region", { name: "How we can help your team" })
    .getByRole("link", { name: "Discuss your project", exact: true });
  await expect(cta).toHaveAttribute("href", "/contact?category=agencies");
  await cta.click();
  await expect(page.getByLabel("Inquiry category")).toHaveValue("agencies");
});

test("a direct Services link stays highlighted with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/services#developers");
  const target = page.getByRole("article", { name: "Developers and integrators" });
  await expect(target).toHaveAttribute("data-audience-current", "");
  await expect(target.getByRole("heading")).toBeVisible();
  await expect(target.getByRole("heading")).toHaveCSS("animation-name", "none");
});

test("Services by team rows link to each team page", async ({ page }) => {
  await page.goto("/services");
  const teams = page.getByRole("region", { name: "How we can help your team" });
  for (const [name, id] of [["Brands and ecommerce sellers", "brands"], ["Agencies and 3D providers", "agencies"], ["Manufacturers and enterprise", "manufacturers"], ["Developers and integrators", "developers"]]) {
    const rowLinks = teams.getByRole("article", { name }).getByRole("link");
    await expect(rowLinks).toHaveCount(1);
    await expect(rowLinks).toHaveAttribute("href", `/for/${id}`);
  }
  await teams.getByRole("link", { name: "See services for agencies" }).click();
  await expect(page).toHaveURL(/\/for\/agencies$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("Services by team uses one left-aligned contact CTA on mobile and desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/services");
  const teams = page.getByRole("region", { name: "How we can help your team" });
  const links = teams.getByRole("link", { name: "Discuss your project", exact: true });
  await expect(links).toHaveCount(1);
  await expect(links.first()).toHaveAttribute("href", "/contact");
  await page.goto("/services#brands");
  await expect(links).toHaveCount(1);
  await expect(links.first()).toHaveAttribute("href", "/contact?category=brands");
  for (const [width, height] of [[320, 640], [390, 844], [620, 900], [768, 1024], [820, 1180], [850, 900], [851, 900], [1024, 768], [1180, 820], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await expect(links).toHaveCount(1);
    await expect(teams.getByRole("article").getByRole("link")).toHaveCount(4);
    const cta = await links.first().boundingBox();
    const section = await teams.boundingBox();
    expect(cta?.x).toBe(section?.x);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await links.first().click();
  await expect(page.getByLabel("Inquiry category")).toHaveValue("brands");
});

test("Contact uses staggered reveals and keeps reduced-motion fields usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/contact?category=brands");
  const heading = page.getByRole("heading", { level: 1 });
  const intro = page.getByText(/A short description is enough/);
  const emailLink = page.getByRole("main").getByRole("link", { name: "info@topostitch.dev" });
  const fields = page.getByLabel("Name", { exact: true }).locator("xpath=ancestor::*[@data-content-reveal][1]");
  await expect(heading).toHaveCSS("animation-duration", "0.4s");
  await expect(intro).toHaveCSS("animation-delay", "0.065s");
  await expect(emailLink).toHaveCSS("animation-delay", "0.125s");
  await expect(fields).toHaveCSS("animation-delay", "0.115s");
  await expect(page.getByLabel("Inquiry category")).toHaveValue("brands");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(heading).toHaveCSS("animation-name", "none");
  await expect(fields).toHaveCSS("opacity", "1");
  await page.getByLabel("Name", { exact: true }).fill("QA Visitor");
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("QA Visitor");
});

test("Services team deep links reveal the visible Services heading, other rows and shared CTA", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1024 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    document.addEventListener("animationstart", (event) => {
      if (event.target instanceof HTMLElement && /audience-arrive|content-fade-up/.test(event.animationName)) {
        event.target.dataset.arrivalAnimationStarted = "true";
      }
    });
  });
  await page.goto("/services#manufacturers");
  const teams = page.getByRole("region", { name: "How we can help your team" });
  const selected = teams.getByRole("article", { name: "Manufacturers and enterprise" });
  await expect(selected).toHaveAttribute("data-audience-current", "");
  await expect(teams.locator("[data-audience-current]")).toHaveCount(1);
  await expect(teams.getByRole("heading", { level: 2 })).toHaveAttribute("data-arrival-animation-started", "true");
  await expect(teams.getByRole("link", { name: "Discuss your project", exact: true }).locator(".."))
    .toHaveAttribute("data-arrival-animation-started", "true");
  for (const row of await teams.getByRole("article").all()) {
    await expect(row.getByRole("heading")).toHaveAttribute("data-arrival-animation-started", "true");
    await expect(row.locator('[data-audience-part="copy"]')).toHaveAttribute("data-arrival-animation-started", "true");
  }
});

test("footer updates signup aligns at phone, tablet and desktop widths", async ({ page }) => {
  await page.goto("/");
  const region = page.getByRole("region", { name: "Get TopoStitch updates" });
  const form = region.getByRole("form", { name: "Get TopoStitch updates" });
  const heading = region.getByRole("heading");
  const field = form.getByRole("textbox", { name: "Email address" });
  const button = form.getByRole("button", { name: "Sign up" });
  for (const [width, height] of [[320, 640], [390, 844], [420, 900], [421, 900], [650, 900], [651, 900], [768, 1024], [820, 1180], [1024, 768], [1180, 820], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await expect(heading).toBeVisible();
    const [f, c, h, section] = await Promise.all([field.boundingBox(), button.boundingBox(), heading.boundingBox(), region.boundingBox()]);
    expect(f).not.toBeNull();
    expect(c).not.toBeNull();
    if (!f || !c || !h || !section) throw new Error("Signup controls are missing");
    expect(f.height).toBeGreaterThanOrEqual(44);
    expect(c.height).toBeGreaterThanOrEqual(44);
    expect(h.x).toBe(section.x);
    expect(c.x + c.width).toBeLessThanOrEqual(section.x + section.width + 1);
    if (width <= 420) {
      expect(c.x).toBe(f.x);
      expect(c.y).toBeGreaterThanOrEqual(f.y + f.height);
    } else {
      expect(c.x).toBeGreaterThan(f.x);
      expect(c.y).toBeCloseTo(f.y);
      expect(c.height).toBeCloseTo(f.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test("footer signup preserves the email on error and confirms only after storage", async ({ page, request }) => {
  let count = 0;
  await page.route("**/api/updates-signup", async (route) => {
    expect(route.request().postDataJSON()).toEqual({ email: "opt-in@example.com", consent: true, companyFax: "" });
    count++;
    await route.fulfill(count === 1 ? { status: 503, json: { error: "Offline" } } : { status: 200, json: { saved: true } });
  });
  await page.goto("/");
  const form = page.getByRole("form", { name: "Get TopoStitch updates" });
  const field = form.getByRole("textbox", { name: "Email address" });
  await field.fill("opt-in@example.com");
  await form.getByRole("button", { name: "Sign up" }).click();
  await expect(form.getByRole("alert")).toHaveText("We couldn’t save your request. Please try again.");
  await expect(field).toHaveValue("opt-in@example.com");
  await form.getByRole("button", { name: "Sign up" }).click();
  await expect(form.getByRole("status")).toHaveText("Thanks for requesting TopoStitch updates.");
  await expect(field).toHaveValue("");
  const rejected = await request.post("/api/updates-signup", {
    headers: { Origin: "http://127.0.0.1:3100" },
    data: { email: "opt-in@example.com", consent: false },
  });
  expect(rejected.status()).toBe(400);
  const unexpected = await request.post("/api/updates-signup", {
    headers: { Origin: "http://127.0.0.1:3100" },
    data: { email: "opt-in@example.com", consent: true, extra: "not part of this form" },
  });
  expect(unexpected.status()).toBe(400);
});
