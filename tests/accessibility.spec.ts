import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("WCAG A/AA automated checks on launch pages", async ({
  page,
}) => {
  // Audit stable content; the launch suite separately verifies reduced motion and fade endpoints.
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/", "/services", "/about", "/contact", "/privacy"]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations, route).toEqual([]);
  }
});
