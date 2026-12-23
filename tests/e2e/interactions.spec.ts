import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { getSitemapPaths } from "./support";

function normalizedViolations(results: Awaited<ReturnType<AxeBuilder["analyze"]>>) {
  return results.violations.map((violation) => ({ id: violation.id, impact: violation.impact, targets: violation.nodes.map((node) => node.target) }));
}

test("keyboard users can activate the skip link", async ({ page }) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
  await expect(page.locator("#main-content")).toBeFocused();
});

test("home introduces the site with labelled links and a list of work", async ({ page }) => {
  await page.goto("./");
  const links = page.locator(".home-links");
  const github = links.getByRole("link", { name: "GitHub (opens in a new tab)" });
  const linkedin = links.getByRole("link", { name: "LinkedIn (opens in a new tab)" });
  const resume = links.getByRole("link", { name: "Résumé", exact: true });

  await expect(github).toHaveAttribute("href", "https://github.com/vimalselvarajan");
  await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/vimal-selvarajan/");
  for (const link of [github, linkedin]) {
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  await expect(links.getByRole("link", { name: "Email", exact: true })).toHaveAttribute("href", "mailto:vimalselvarajan@gmail.com");
  await expect(resume).not.toHaveAttribute("target");

  const targetSizes = await links.getByRole("link").evaluateAll((elements) => elements.map((element) => {
    const bounds = element.getBoundingClientRect();
    return { width: bounds.width, height: bounds.height };
  }));
  expect(targetSizes).toHaveLength(4);
  expect(targetSizes.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);

  await expect(page.getByRole("region", { name: "Research" }).getByRole("link")).toHaveCount(3);
  await expect(page.getByRole("region", { name: "Projects" }).getByRole("link")).toHaveCount(5);

  await resume.click();
  await expect(page).toHaveURL(/resume/);
});

test("pages end with contact links", async ({ page }) => {
  await page.goto("./projects/");

  const footer = page.locator("#site-footer");
  const connect = footer.getByRole("navigation", { name: "Contact and social links" });
  await expect(connect.getByRole("link")).toHaveCount(3);
  await expect(connect.getByRole("link", { name: "Email", exact: true })).toHaveAttribute("href", "mailto:vimalselvarajan@gmail.com");
  for (const label of ["GitHub", "LinkedIn"]) {
    const link = connect.getByRole("link", { name: `${label} (opens in a new tab)` });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }

  const targetHeights = await footer.getByRole("link").evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
  expect(targetHeights.every((height) => height >= 44)).toBe(true);

  const results = await new AxeBuilder({ page }).include("#site-footer").analyze();
  expect(normalizedViolations(results)).toEqual([]);

  await page.evaluate(() => window.localStorage.setItem("theme", "dark"));
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  const darkResults = await new AxeBuilder({ page }).include("#site-footer").analyze();
  expect(normalizedViolations(darkResults)).toEqual([]);
});

test("every page shows the same navigation and marks the current section", async ({ page }) => {
  const navigation = page.getByRole("navigation", { name: "Primary" });
  for (const [route, current] of [["./", null], ["./research/optimal-read-selection/", "Research"], ["./resume/", "Résumé"]] as const) {
    await page.goto(route);
    await expect(navigation.getByRole("link")).toHaveText(["Projects", "Research", "Résumé", "About"]);
    await expect(navigation.locator('[aria-current="page"]')).toHaveText(current ? [current] : []);
  }
});

test("Projects lists every project in order with its links", async ({ page }) => {
  await page.goto("./projects/");
  const entries = page.locator('section[aria-label="Project index"] > article');
  expect(await entries.evaluateAll((elements) => elements.map((element) => element.getAttribute("data-scene")))).toEqual([
    "mtp-lite",
    "hastest-control-suite",
    "12v-to-3v3-buck-converter",
    "driver-interfaces",
    "mini-genome-assembler",
  ]);
  for (const entry of await entries.all()) {
    const slug = await entry.getAttribute("data-scene");
    await expect(entry.getByRole("link", { name: /^Details about / })).toHaveAttribute("href", new RegExp(`/projects/${slug}/$`));
    await expect(entry.getByRole("link", { name: "GitHub (opens in a new tab)" })).toBeVisible();
  }
});

test("research entries link to their public repositories", async ({ page }) => {
  const repositories = [
    { slug: "optimal-read-selection", href: "https://github.com/vselv001/mtp-lite" },
    { slug: "secure-processing-in-memory", href: "https://github.com/vselv001/secupmem-upimulator" },
  ];

  await page.goto("./research/");
  for (const { href } of repositories) {
    await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);
  }

  for (const { slug, href } of repositories) {
    await page.goto(`./research/${slug}/`);
    const link = page.getByRole("link", { name: "View research code on GitHub (opens in a new tab)" });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }

  await page.goto("./research/adaptive-cache-warming/");
  await expect(page.getByRole("link", { name: /View research code on GitHub/ })).toHaveCount(0);
});

test("primary navigation works from the keyboard", async ({ page }) => {
  await page.goto("./");
  const research = page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Research", exact: true });
  await research.focus();
  await expect(research).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/research\/$/);
  await expect(research).toHaveAttribute("aria-current", "page");
});

test("an explicit light theme persists through research navigation", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.removeItem("theme"));
  await page.goto("./");
  await page.getByRole("button", { name: /Theme: system/ }).click();
  const navigation = page.getByRole("navigation", { name: "Primary" });
  await navigation.getByRole("link", { name: "Research", exact: true }).click();
  await expect(page).toHaveURL(/\/research\/$/);
  await expect(page.locator("html")).toHaveClass(/light/);
});

test("résumé experience links to related research", async ({ page }) => {
  await page.goto("./resume/");
  await expect(page.locator("#experience-lonardi-lab").getByRole("link", { name: "MTP Lite research" })).toHaveAttribute("href", /\/research\/optimal-read-selection\/$/);
  await expect(page.locator("#experience-hastest").getByRole("link")).toHaveCount(0);
});

test("résumé skills link to the experience they were used in", async ({ page }) => {
  await page.goto("./resume/");
  await page.getByRole("region", { name: "Skills" }).getByRole("link", { name: "Lonardi Lab" }).first().click();
  await expect(page).toHaveURL(/#experience-lonardi-lab$/);
  await expect(page.locator("#experience-lonardi-lab")).toBeInViewport();
});

test("résumé marks the unfinished degree as planned with its dates", async ({ page }) => {
  await page.goto("./resume/");
  const education = page.getByRole("region", { name: "Education" });
  await expect(education.getByRole("heading", { name: "M.S. in Electrical Engineering (planned)" })).toBeVisible();
  await expect(education.getByText("September 2027 – June 2029", { exact: true })).toBeVisible();
});

test("printed résumé leaves out site controls", async ({ page }) => {
  await page.goto("./resume/");
  await page.emulateMedia({ media: "print" });
  for (const selector of [".site-header", ".site-footer", ".skip-link"]) await expect(page.locator(selector)).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("résumé groups Highlander Racing roles under a secure company link", async ({ page }) => {
  await page.goto("./resume/");

  const highlander = page.locator("#experience-highlander-racing");
  const companyLink = highlander.getByRole("link", { name: "Highlander Racing (opens in a new tab)" });

  await expect(companyLink).toHaveAttribute("href", "https://www.linkedin.com/company/27106311/");
  await expect(companyLink).toHaveAttribute("target", "_blank");
  await expect(companyLink).toHaveAttribute("rel", "noopener noreferrer");
  await expect(highlander.getByRole("heading", { name: "Associate Firmware Engineer" })).toBeVisible();
  await expect(highlander.getByText("January 2024 – June 2024", { exact: true })).toBeVisible();
  await expect(highlander.getByText("Integrated CAN bus communication for real-time vehicle data transmission and fault detection.", { exact: true })).toBeVisible();
  await expect(highlander.getByRole("heading", { name: "Firmware Intern" })).toBeVisible();
  await expect(highlander.getByText("August 2023 – December 2023", { exact: true })).toBeVisible();
});

test("resume header keeps email, phone, and LinkedIn while omitting GitHub", async ({ page }) => {
  await page.goto("./resume/");

  const header = page.locator(".resume-header");
  const email = header.getByRole("link", { name: "vimalselvarajan@gmail.com", exact: true });
  const phone = header.getByRole("link", { name: "+1 (510) 598-5492", exact: true });
  const linkedin = header.getByRole("link", { name: "LinkedIn (opens in a new tab)" });

  await expect(email).toHaveAttribute("href", "mailto:vimalselvarajan@gmail.com");
  await expect(phone).toHaveAttribute("href", "tel:+15105985492");
  await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/vimal-selvarajan/");
  await expect(linkedin).toHaveAttribute("target", "_blank");
  await expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");
  await expect(header.getByRole("link", { name: /GitHub/ })).toHaveCount(0);
});

test("résumé presentation links safely to the selected presentation", async ({ page }) => {
  await page.goto("./resume/");

  const presentation = page.locator(".resume-presentation a");
  await expect(presentation).toHaveAttribute("href", "https://lnkd.in/p/gm5TMYcZ");
  await expect(presentation).toHaveAttribute("target", "_blank");
  await expect(presentation).toHaveAttribute("rel", "noopener noreferrer");
  await expect(presentation).toContainText("Genome Assembly Optimization Using k-mer-Based Read Selection");
});

test("the system color scheme sets the page background", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.removeItem("theme"));
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./resume/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(21, 21, 21)");
});

test("all public routes have no serious accessibility violations", async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "One engine covers the route matrix");
  for (const route of await getSitemapPaths(request)) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    expect(normalizedViolations(results), route).toEqual([]);
  }
});
