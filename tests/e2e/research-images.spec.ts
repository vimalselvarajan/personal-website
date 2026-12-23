import { expect, test } from "@playwright/test";
import { readImageDimensions } from "../../lib/image-dimensions";

const mtpLiteCandidates = [
  { width: 384, height: 288 },
  { width: 640, height: 480 },
  { width: 736, height: 552 },
  { width: 960, height: 720 },
  { width: 1088, height: 816 },
  { width: 1184, height: 888 },
  { width: 1408, height: 1056 },
  { width: 2500, height: 1875 },
] as const;

test("research details serve a right-sized responsive image set", async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Chromium verifies responsive source selection");
  await page.goto("./research/optimal-read-selection/");

  const image = page.locator("article picture img");
  const avifSource = page.locator('article picture source[type="image/avif"]');
  const source = page.locator('article picture source[type="image/webp"]');
  await expect(image).toHaveCount(1);
  await expect(image).toHaveAttribute("src", "/personal-website/assets/images/research/originals/mtp-lite-genome-assembly-poster.jpg");
  await expect(image).toHaveAttribute("width", "2500");
  await expect(image).toHaveAttribute("height", "1875");
  await expect(image).toHaveAttribute("loading", "lazy");
  await expect(image).toHaveAttribute("decoding", "async");
  await expect(page.locator("article picture source[media]")).toHaveCount(0);
  await expect(avifSource).toHaveAttribute("srcset", /optimal-read-selection-384\.avif 384w/);
  await expect(source).toHaveAttribute(
    "sizes",
    "(min-width: 72rem) 1088px, (min-width: 48rem) calc(100vw - 4rem), calc(100vw - 3rem)",
  );

  const srcSet = await source.getAttribute("srcset");
  expect(srcSet).toBeTruthy();
  for (const candidate of mtpLiteCandidates) {
    const filename = "optimal-read-selection-" + candidate.width + ".webp";
    expect(srcSet, candidate.width + "w candidate").toContain(filename + " " + candidate.width + "w");

    const response = await request.get("./assets/images/research/responsive/" + filename);
    expect(response.status(), filename).toBe(200);
    expect(response.headers()["content-type"] ?? "", filename).toContain("image/webp");
    const body = await response.body();
    expect(body.byteLength, filename).toBeLessThanOrEqual(200 * 1024);
    expect(readImageDimensions(body, filename)).toEqual(candidate);
  }

  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).currentSrc))
    .toMatch(/optimal-read-selection-1088\.avif$/);
});

const screens = [
  { width: 320, scale: 2 },
  { width: 375, scale: 2 },
  { width: 390, scale: 3 },
  { width: 412, scale: 1.75 },
  { width: 412, scale: 2.625 },
  { width: 430, scale: 3 },
  { width: 768, scale: 2 },
  { width: 1024, scale: 1 },
  { width: 1440, scale: 1 },
] as const;

// Lighthouse tests one phone. This applies its 12 KiB allowance to other common screens.
for (const { width, scale } of screens) {
  test(`research poster is not oversized at ${width}px and ${scale}x`, async ({ browser, baseURL }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "Chromium verifies responsive source selection");
    const context = await browser.newContext({
      ...(baseURL ? { baseURL } : {}),
      viewport: { width, height: 850 },
      deviceScaleFactor: scale,
    });
    try {
      const page = await context.newPage();
      await page.goto("./research/optimal-read-selection/");
      const image = page.locator("article picture img");
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).currentSrc)).toMatch(/-\d+\.avif$/);

      const { source, renderedWidth } = await image.evaluate((element) => ({
        source: (element as HTMLImageElement).currentSrc,
        renderedWidth: element.getBoundingClientRect().width,
      }));
      const fileWidth = Number(source.match(/-(\d+)\.avif$/)?.[1]);
      const { byteLength } = await (await context.request.get(source)).body();
      const pixelShare = (renderedWidth * scale / fileWidth) ** 2;
      expect((1 - pixelShare) * byteLength, `${fileWidth}w file`).toBeLessThanOrEqual(12 * 1024);
      expect(pixelShare, `${fileWidth}w file is sharp enough`).toBeLessThanOrEqual(1.1);
    } finally {
      await context.close();
    }
  });
}
