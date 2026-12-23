import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import matter from "gray-matter";
import sharp from "sharp";

import { researchFrontmatterSchema } from "../lib/content-schema.ts";
import {
  getResearchImageVariantPath,
  getResearchImageVariantWidths,
} from "../lib/research-image-variants.ts";
import {
  encodeVariant,
  errorMessage,
  findUnexpectedAssets,
  formatBytes,
  hasFormat,
  runImageScript,
} from "./image-utils.mjs";

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const researchContentDirectory = path.join(rootDirectory, "content", "research");
const publicDirectory = path.join(rootDirectory, "public");
const outputDirectory = path.join(publicDirectory, "assets", "images", "research", "responsive");
const maximumDetailBytes = 200 * 1024;
const formats = ["avif", "webp"];
const avifQualities = [60, 55, 50, 45, 40, 35, 30, 25, 20];
const webpQualities = [88, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10];
const intrinsicWebpQualities = ["lossless", 95, 90, ...webpQualities.slice(1)];

sharp.cache(false);
sharp.concurrency(1);

async function loadImageDescriptor(research) {
  if (!research.image) return null;

  const sourcePath = path.join(publicDirectory, research.image.slice(1));
  const metadata = await sharp(sourcePath).metadata();
  if (metadata.width !== research.imageWidth || metadata.height !== research.imageHeight) {
    throw new Error(
      research.image + " is " + (metadata.width ?? "?") + "x" + (metadata.height ?? "?")
      + "; research front matter declares " + research.imageWidth + "x" + research.imageHeight,
    );
  }

  return {
    research,
    sourcePath,
    sourceWidth: research.imageWidth,
    sourceHeight: research.imageHeight,
    widths: getResearchImageVariantWidths(research.imageWidth),
  };
}

async function loadResearchImages() {
  const filenames = (await fs.readdir(researchContentDirectory))
    .filter((filename) => filename.endsWith(".md"))
    .sort();

  const descriptors = await Promise.all(filenames.map(async (filename) => {
    const contentPath = path.join(researchContentDirectory, filename);
    const parsed = matter(await fs.readFile(contentPath, "utf8"));
    return loadImageDescriptor(researchFrontmatterSchema.parse(parsed.data));
  }));

  return descriptors.filter(Boolean);
}

function expectedHeight(image, width) {
  return Math.round(width * (image.sourceHeight / image.sourceWidth));
}

function outputPathFor(image, width, format) {
  return path.join(publicDirectory, getResearchImageVariantPath(image.research.slug, width, format).slice(1));
}

function validateMetadata(image, width, format, metadata, byteLength) {
  const failures = [];
  const height = expectedHeight(image, width);

  if (metadata.width !== width || metadata.height !== height) {
    failures.push(`expected ${width}x${height}, received ${metadata.width ?? "?"}x${metadata.height ?? "?"}`);
  }
  if (!hasFormat(metadata, format)) {
    failures.push(`expected ${format}, received ${metadata.mediaType ?? metadata.format ?? "unknown"}`);
  }
  if (byteLength > maximumDetailBytes) {
    failures.push(`${formatBytes(byteLength)} exceeds ${formatBytes(maximumDetailBytes)}`);
  }

  return failures;
}

function qualitiesFor(image, width, format) {
  if (format === "avif") return avifQualities;
  return width === image.sourceWidth ? intrinsicWebpQualities : webpQualities;
}

function listVariants(images) {
  return images.flatMap((image) => (
    image.widths.flatMap((width) => formats.map((format) => ({ image, width, format })))
  ));
}

async function generateAssets(images) {
  const generated = await Promise.all(listVariants(images).map(async ({ image, width, format }) => {
    const buffer = await encodeVariant(() => sharp(image.sourcePath), {
      width,
      format,
      attempts: qualitiesFor(image, width, format),
      maximumBytes: maximumDetailBytes,
    });
    const failures = validateMetadata(image, width, format, await sharp(buffer).metadata(), buffer.byteLength);
    const outputPath = outputPathFor(image, width, format);
    if (failures.length > 0) throw new Error(`${path.basename(outputPath)}: ${failures.join("; ")}`);
    return { buffer, outputPath };
  }));

  await fs.mkdir(outputDirectory, { recursive: true });
  for (const asset of generated) await fs.writeFile(asset.outputPath, asset.buffer);
}

async function checkAssets(images) {
  const expectedFilenames = new Set();
  const failures = [];

  for (const { image, width, format } of listVariants(images)) {
    const outputPath = outputPathFor(image, width, format);
    const filename = path.basename(outputPath);
    expectedFilenames.add(filename);
    try {
      const [metadata, stats] = await Promise.all([
        sharp(outputPath).metadata(),
        fs.stat(outputPath),
      ]);
      const assetFailures = validateMetadata(image, width, format, metadata, stats.size);
      if (assetFailures.length > 0) failures.push(`${filename}: ${assetFailures.join("; ")}`);
      else console.log(`PASS ${filename} ${metadata.width}x${metadata.height} ${formatBytes(stats.size)}`);
    } catch (error) {
      failures.push(`${filename}: ${errorMessage(error)}`);
    }
  }

  failures.push(...await findUnexpectedAssets(outputDirectory, expectedFilenames));
  if (failures.length > 0) throw new Error(`Research image checks failed:\n- ${failures.join("\n- ")}`);
}

await runImageScript("research-images", {
  generate: async () => generateAssets(await loadResearchImages()),
  check: async () => checkAssets(await loadResearchImages()),
});
