import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Every navigation entry plus representative detail pages: each must render a heading and no error state.
const ROUTES = ["/", "/overview", "/ecosystem", "/atlas", "/graph", "/cross-sector", "/industries", "/capabilities", "/segments/aerospace", "/segments/shipbuilding",
  "/segments/munitions-energetics", "/segments/missiles-space", "/segments/ground-systems", "/segments/electronics-c4isr", "/segments/microelectronics", "/facilities", "/organizations",
  "/procurement", "/economy", "/statistics", "/supply-chain", "/raw-materials", "/technology", "/cyber", "/cyber-defense", "/cmmc", "/physical-security", "/process-safety", "/incidents",
  "/regulations", "/emergency", "/resilience", "/simulation", "/research", "/emerging-tech", "/academy", "/reports", "/data", "/platform", "/assistant", "/assessment", "/account", "/admin",
  "/search?q=cmmc", "/browse/security", "/industries/336411", "/capabilities/combat-aircraft", "/cmmc/cmmc-level-2", "/cmmc/family-access-control", "/regulations/cmmc-program-rule",
  "/cyber-defense/multifactor-authentication", "/cyber/ransomware", "/raw-materials/titanium", "/ecosystem/prime-contractors", "/process-safety/explosives-safety-fundamentals",
  "/academy/dib-fundamentals"];

for (const route of ROUTES) {
  test(`renders ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
    await expect(page.getByText("data service is not reachable")).toHaveCount(0);
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

test("unknown records show a not-found page, not an error", async ({ page }) => {
  await page.goto("/capabilities/not-a-real-capability");
  await expect(page.getByText(/not found|could not be found|doesn’t exist|does not exist/i).first()).toBeVisible();
});

for (const route of ["/overview", "/capabilities/combat-aircraft", "/procurement", "/cmmc", "/cyber-defense", "/regulations/cmmc-program-rule", "/assessment", "/academy/dib-fundamentals", "/data", "/atlas"]) {
  for (const theme of ["light", "dark"] as const) {
    test(`no serious accessibility violations on ${route} (${theme})`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("atlas.theme", t), theme);
      await page.goto(route);
      await expect(page.locator("h1").first()).toBeVisible();
      await page.waitForTimeout(1200);                       // let charts and the map finish their first paint
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).exclude(".maplibregl-map").exclude("[data-nextjs-dev-overlay]").exclude("nextjs-portal").analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.html.slice(0, 160)}`)).toEqual([]);
    });
  }
}
