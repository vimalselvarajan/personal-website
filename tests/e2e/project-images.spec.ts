import { expect, test } from "@playwright/test";
import { readImageDimensions } from "../../lib/image-dimensions";

const buckConverterCandidates = [
  { width: 384, height: 274 },
  { width: 640, height: 457 },
  { width: 960, height: 686 },
  { width: 1622, height: 1159 },
] as const;

test("project details serve a right-sized responsive image set", async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Chromium verifies responsive source selection");
  await page.goto("./projects/12v-to-3v3-buck-converter/");

  const image = page.locator("article picture img");
  const source = page.locator('article picture source[type="image/webp"]');
  await expect(image).toHaveCount(1);
  await expect(image).toHaveAttribute("src", "/personal-website/assets/images/projects/originals/12v-to-3v3-buck-converter.png");
  await expect(image).toHaveAttribute("width", "1622");
  await expect(image).toHaveAttribute("height", "1159");
  await expect(image).toHaveAttribute("loading", "lazy");
  await expect(image).toHaveAttribute("decoding", "async");
  await expect(source).toHaveAttribute(
    "sizes",
    "(min-width: 1005px) 941px, (min-width: 768px) calc(100vw - 4rem), calc(100vw - 2.5rem)",
  );

  const srcSet = await source.getAttribute("srcset");
  expect(srcSet).toBeTruthy();
  for (const candidate of buckConverterCandidates) {
    const filename = `12v-to-3v3-buck-converter-${candidate.width}.webp`;
    expect(srcSet, `${candidate.width}w candidate`).toContain(`${filename} ${candidate.width}w`);

    const response = await request.get(`./assets/images/projects/responsive/${filename}`);
    expect(response.status(), filename).toBe(200);
    expect(response.headers()["content-type"] ?? "", filename).toContain("image/webp");
    const body = await response.body();
    expect(body.byteLength, filename).toBeLessThanOrEqual(200 * 1024);
    expect(readImageDimensions(body, filename)).toEqual(candidate);
  }

  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).currentSrc))
    .toMatch(/12v-to-3v3-buck-converter-960\.avif$/);
});

test("project index serves active responsive slides and only prioritizes above-fold media", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Chromium verifies responsive source selection");
  await page.goto("./projects/");

  const cards = page.locator(`section[aria-label="Project index"] article picture:has(img[data-project-card-image])`);
  await expect(cards).toHaveCount(4);

  const cardSizes = "(min-width: 1152px) 437px, (min-width: 768px) calc(41.7vw - 43px), calc(100vw - 2.5rem)";
  const leadImage = page.locator('img[data-project-card-image="mtp-lite"]');
  await expect(leadImage).toHaveAttribute("fetchpriority", "high");
  await expect(leadImage).toHaveAttribute("loading", "eager");
  await expect(page.locator("main img[fetchpriority=high]")).toHaveCount(1);
  const imagePreloads = page.locator('link[rel="preload"][as="image"]');
  await expect(imagePreloads).toHaveCount(1);
  await expect(imagePreloads).toHaveAttribute("imagesrcset", /mtp-lite-card/);

  const hastestGallery = page.locator(
    `article[data-scene="hastest-control-suite"] [aria-label="Project image gallery"]`,
  );
  const hastestWebpSource = hastestGallery.locator('source[type="image/webp"]');
  const hastestAvifSource = hastestGallery.locator('source[type="image/avif"]');
  await expect(hastestAvifSource).toHaveAttribute("sizes", cardSizes);
  await expect(hastestGallery.locator("img")).toHaveAttribute("loading", "lazy");
  const imageButtons = hastestGallery.getByRole("button", { name: /^Show image / });
  const previousImage = hastestGallery.getByRole("button", { name: "Previous image" });
  const nextImage = hastestGallery.getByRole("button", { name: "Next image" });
  const caption = hastestGallery.locator(".project-carousel-caption");
  const expectedResponsiveSlides = [
    "hastest-control-suite-384.webp 384w",
    "hastest-control-suite-gallery-0-384.webp 384w",
    "hastest-control-suite-gallery-1-384.webp 384w",
    "hastest-control-suite-gallery-2-384.webp 384w",
    "hastest-control-suite-gallery-3-384.webp 384w",
  ];

  await expect(imageButtons).toHaveCount(expectedResponsiveSlides.length);
  for (const [index, expectedCandidate] of expectedResponsiveSlides.entries()) {
    if (index > 0) {
      await imageButtons.nth(index).click();
    }
    await expect(imageButtons.nth(index)).toHaveAttribute("aria-current", "true");
    await expect(hastestGallery.locator(".project-carousel-slide")).toHaveCount(1);
    await expect(hastestWebpSource).toHaveCount(1);

    const sourceTypes = await hastestGallery.locator("picture source").evaluateAll(
      (sources) => sources.map((source) => source.getAttribute("type")),
    );
    expect(sourceTypes).toEqual(["image/avif", "image/webp"]);
    expect(await hastestAvifSource.getAttribute("srcset"), `slide ${index + 1} AVIF candidates`)
      .toContain(index === 0 ? "hastest-control-suite-card-672.avif 672w" : expectedCandidate.replace(".webp", ".avif"));

    const srcSet = await hastestWebpSource.getAttribute("srcset");
    expect(srcSet, `slide ${index + 1} responsive candidates`).toContain(expectedCandidate);
  }
  await expect(hastestWebpSource).not.toHaveAttribute("srcset", /hastest-control-suite-gallery-4-/);

  await nextImage.click();
  await expect(imageButtons.first()).toHaveAttribute("aria-current", "true");
  await expect(caption).toContainText("HTOL fixture overview");
  await expect(caption).toContainText("1 of 5");

  await previousImage.click();
  await expect(imageButtons.last()).toHaveAttribute("aria-current", "true");
  await expect(caption).toContainText("DAQ and power instrumentation");
  await expect(caption).toContainText("5 of 5");

  await hastestGallery.focus();
  await hastestGallery.press("Home");
  await hastestGallery.press("ArrowRight");
  await expect(imageButtons.nth(1)).toHaveAttribute("aria-current", "true");
  await expect(caption).toContainText("HTOL validation hardware");
  await hastestGallery.press("End");
  await expect(imageButtons.last()).toHaveAttribute("aria-current", "true");

  const responsiveAvifSources = await cards.locator('source[type="image/avif"]').evaluateAll(
    (elements) => elements.map((element) => element.getAttribute("srcset") ?? ""),
  );
  const responsiveWebpSources = await cards.locator('source[type="image/webp"]').evaluateAll(
    (elements) => elements.map((element) => element.getAttribute("srcset") ?? ""),
  );
  expect(responsiveAvifSources).toHaveLength(4);
  expect(responsiveWebpSources).toHaveLength(4);
  expect(responsiveAvifSources.every((source) => (
    /\/assets\/images\/projects\/responsive\/[a-z0-9-]+-card-\d+\.avif/.test(source)
  ))).toBe(true);
  expect(responsiveWebpSources.every((source) => (
    /\/assets\/images\/projects\/responsive\/[a-z0-9-]+-card-\d+\.webp/.test(source)
  ))).toBe(true);
});

test("phones select images that cover their rendered pixels", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Chromium verifies responsive source selection");
  for (const route of ["./projects/", "./projects/12v-to-3v3-buck-converter/", "./projects/hastest-control-suite/", "./research/optimal-read-selection/"]) {
    await page.goto(route);
    const image = page.locator("main picture img").first();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.currentSrc), { message: route })
      .toMatch(/\.avif$/);
    const coverage = await image.evaluate((element: HTMLImageElement) => {
      const selected = Number(/-(\d+)\.avif$/.exec(element.currentSrc)?.[1]);
      return selected / (element.getBoundingClientRect().width * window.devicePixelRatio);
    });
    expect(coverage, `${route} selected width / rendered device pixels`).toBeGreaterThanOrEqual(0.9);
  }
});

test("compact project figures render at the width their sizes hint promises", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Chromium verifies responsive source selection");
  await page.goto("./projects/");
  const compact = page.locator(".figure.is-compact img");
  await expect(compact).toHaveCount(3);
  expect(await compact.evaluateAll((images) => images.map((image) => image.getBoundingClientRect().width))).toEqual([216, 216, 216]);
});

test("pages do not download images that belong to prefetched routes", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("chromium"), "Chromium verifies network behavior");
  const images: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "image") images.push(request.url());
  });
  await page.goto("./", { waitUntil: "networkidle" });
  expect(images.length).toBeGreaterThan(0);
  expect(images.filter((url) => !url.includes("/images/profile/"))).toEqual([]);

  images.length = 0;
  await page.goto("./resume/", { waitUntil: "networkidle" });
  expect(images).toEqual([]);
});
