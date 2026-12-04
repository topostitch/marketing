import { test, expect } from "@playwright/test";

for (const width of [390, 768, 1440]) {
  test(`launch pages and navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your products deserve more than pictures.");
    const nav = page.getByRole("navigation", { name: width < 851 ? "Mobile navigation" : "Main navigation" });
    if (width < 851) await page.getByRole("button", { name: "Open navigation" }).click();
    await expect(nav.getByRole("link")).toHaveText(["Home", "Services", "About", "Contact"]);
    await nav.getByRole("link", { name: "Services" }).click();
    await page.getByRole("link", { name: "Discuss a project for manufacturers and enterprise" }).click();
    await expect(page.getByLabel("Inquiry category")).toHaveValue("manufacturers");
    for (const route of ["/", "/services", "/about", "/contact", "/privacy"]) {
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

test("About omits the breadcrumb and lower sections reveal once without hiding the hero", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 667 });
  await page.goto("/about");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const section = page.getByRole("region", { name: "Independent. Founder-led. Rooted in lived experience." });
  await expect(section).toHaveAttribute("data-section-reveal", "pending");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-section-reveal", "entered");
  await expect(section.locator(":scope > :first-child")).not.toHaveCSS("animation-name", "none");
  await page.getByRole("heading", { level: 1 }).scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-section-reveal", "entered");
});

test("reduced-motion visitors see the hero and sections without animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.getByRole("heading", { level: 1 }).locator("xpath=ancestor::section");
  await expect(hero).toHaveCSS("animation-name", "none");
  await expect(hero).toHaveCSS("opacity", "1");
  await page.goto("/services#production");
  const section = page.getByRole("region", { name: "Production and workflow support" });
  await section.scrollIntoViewIfNeeded();
  const content = section.locator(":scope > :first-child");
  await expect(content).toHaveCSS("animation-name", "none");
  await expect(content).toHaveCSS("opacity", "1");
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
    const a = (await primary.boundingBox())!;
    const b = (await secondary.boundingBox())!;
    expect(b.x).toBeGreaterThan(a.x + a.width);
    expect(Math.abs(a.y + a.height / 2 - b.y - b.height / 2)).toBeLessThan(2);
    expect(Math.min(a.height, b.height)).toBeGreaterThanOrEqual(44);
  }
});

for (const width of [390, 1440]) {
  test(`homepage sections fade up once after entering the visible viewport at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    for (const name of ["From product to usable 3D", "Who we work with", "Start with one product"]) {
      const section = page.getByRole("heading", { name, exact: true }).locator("xpath=ancestor::section");
      await expect(section).toHaveAttribute("data-section-reveal", "pending");
      const content = section.locator(":scope > :first-child");
      await expect(content).toHaveCSS("opacity", "0");
      await content.evaluate(async (first) => {
        const bottom = (visualViewport?.offsetTop ?? 0) + (visualViewport?.height ?? innerHeight);
        window.scrollBy(0, first.getBoundingClientRect().top - bottom + 16);
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      await expect(section).toHaveAttribute("data-section-reveal", "pending");
      await section.evaluate((element) => {
        element.addEventListener("animationstart", (event) => {
          if (event.target !== element.firstElementChild) return;
          const start = getComputedStyle(event.target as Element);
          const rise = new DOMMatrixReadOnly(start.transform).m42;
          element.setAttribute("data-test-reveal-start", `${start.opacity},${rise}`);
        });
        const contentTop = element.firstElementChild!.getBoundingClientRect().top;
        const bottom = (visualViewport?.offsetTop ?? 0) + (visualViewport?.height ?? innerHeight);
        window.scrollBy(0, contentTop - bottom + 60);
      });
      await expect(section).toHaveAttribute("data-section-reveal", "entered");
      await expect(section).toHaveAttribute("data-test-reveal-start", /,/);
      await expect(content).toHaveCSS("animation-duration", "0.76s");
      const [opacity, rise] = (await section.getAttribute("data-test-reveal-start"))!.split(",").map(Number);
      expect(opacity).toBeLessThan(0.5);
      expect(rise).toBeGreaterThan(6);
      expect(rise).toBeLessThanOrEqual(12);
      await expect(section.locator(":scope > :first-child")).toHaveCSS("opacity", "1");
      await expect(section.locator(":scope > :first-child")).toHaveCSS("transform", "none");
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator('main [data-section-reveal="entered"]')).toHaveCount(3);
  });
}

test("homepage content stays visible without JavaScript", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    await page.goto("/");
    const heading = page.getByRole("heading", { name: "From product to usable 3D" });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading.locator("..")).toHaveCSS("opacity", "1");
    await expect(heading.locator("..")).toHaveCSS("transform", "none");
  } finally {
    await page.close();
  }
});

test("homepage hero fades up from transparent on arrival", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    document.addEventListener("animationstart", (event) => {
      if (!(event.target instanceof HTMLElement) ||
          !event.target.matches("main > section:first-child")) return;
      const effect = event.target.getAnimations()[0]?.effect;
      if (!(effect instanceof KeyframeEffect)) return;
      const [first, last] = effect.getKeyframes();
      event.target.dataset.testHeroFrames = JSON.stringify([
        first.opacity, first.transform, last.opacity, last.transform,
      ]);
    });
  });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const hero = page.getByRole("heading", { level: 1 }).locator("xpath=ancestor::section");
    await expect(hero).toHaveAttribute("data-test-hero-frames", '["0","translateY(12px)","1","none"]');
    await expect(hero).toHaveCSS("animation-duration", "0.95s");
    await expect(hero).toHaveCSS("opacity", "1");
    await expect(hero).toHaveCSS("transform", "none");
  }
});

test("first homepage section does not spend its reveal at the initial fold", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 660 });
  await page.goto("/");
  const section = page.getByRole("region", { name: "From product to usable 3D" });
  const content = section.locator(":scope > :first-child");
  await expect(section).toHaveAttribute("data-section-reveal", "pending");
  const firstContentTop = (await content.boundingBox())!.y - 12;
  // Reload with only the start of this section peeking into the viewport.
  await page.setViewportSize({ width: 1440, height: Math.round(firstContentTop + 18) });
  await page.reload();
  await expect(section).toHaveAttribute("data-section-reveal", "pending");
  await expect(content).toHaveCSS("opacity", "0");
  await page.evaluate(() => scrollBy(0, 76));
  await expect(section).toHaveAttribute("data-section-reveal", "entered");
  await expect(content).toHaveCSS("opacity", "1");
});

test("services describes workflow support without a separate brand", async ({ page }) => {
  await page.goto("/services");
  await expect(page.getByRole("main")).not.toContainText("TopoStitch Practice");
  await expect(page.getByText(/Need help with your 3D workflow/)).toBeVisible();
});

test("CTA buttons have no underline and inline email links keep it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const main = page.getByRole("main");
  for (const label of ["Discuss a project", "Explore services", "Meet the founder", "Learn more about production"]) {
    const ctas = main.getByRole("link", { name: label, exact: true });
    for (const cta of await ctas.all()) {
      await expect(cta).toHaveCSS("text-decoration-line", "none");
    }
    expect(await ctas.count()).toBeGreaterThan(0);
  }
  const secondary = main.getByRole("link", { name: "Explore services", exact: true });
  await expect(secondary).not.toHaveCSS("box-shadow", "none");
  await page.goto("/services");
  await expect(page.getByRole("link", { name: "Discuss a project for manufacturers and enterprise" }))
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
