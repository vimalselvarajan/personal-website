import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import matter from "gray-matter";
import sharp from "sharp";

import { projectFrontmatterSchema } from "../lib/content-schema.ts";
import {
  getProjectCardImageVariantPath,
  getProjectCardImageVariantWidths,
  getProjectImageVariantPath,
  getProjectGalleryImageVariantPath,
  getProjectImageVariantWidths,
} from "../lib/project-image-variants.ts";
import {
  encodeVariant,
  errorMessage,
  findUnexpectedAssets,
  formatBytes,
  hasFormat,
  runImageScript,
} from "./image-utils.mjs";

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projectContentDirectory = path.join(rootDirectory, "content", "projects");
const publicDirectory = path.join(rootDirectory, "public");
const outputDirectory = path.join(publicDirectory, "assets", "images", "projects", "responsive");
const maximumDetailBytes = 200 * 1024;
const maximumCardBytes = 120 * 1024;
const maximumResponsiveCardAvifBytes = 17 * 1024;
const responsiveCardAvifMaximumWidth = 672;
const formats = ["avif", "webp"];
const avifQualities = [60, 55, 50, 45, 40, 35, 30, 25, 20];
const webpQualities = [88, 82, 76, 70, 64, 58, 52, 46, 40, 34, 28, 22];
const intrinsicDetailWebpQualities = ["lossless", 95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10];

sharp.cache(false);
sharp.concurrency(1);

async function loadImageDescriptor(project, kind, asset, galleryIndex) {
  const sourcePath = path.join(publicDirectory, asset.src.slice(1));
  const metadata = await sharp(sourcePath).metadata();

  if (metadata.width !== asset.width || metadata.height !== asset.height) {
    throw new Error(
      `${asset.src} is ${metadata.width ?? "?"}x${metadata.height ?? "?"}; `
      + `${kind} front matter declares ${asset.width}x${asset.height}`,
    );
  }

  return {
    kind,
    sourcePath,
    sourceWidth: asset.width,
    sourceHeight: asset.height,
    widths: kind === "card"
      ? getProjectCardImageVariantWidths(asset.width)
      : getProjectImageVariantWidths(asset.width),
    galleryIndex,
    project,
    // Carousels use the card AVIF set for their first slide, so that detail AVIF would be unused.
    formats: kind === "detail" && project.gallery ? ["webp"] : formats,
  };
}

async function loadProjects() {
  const filenames = (await fs.readdir(projectContentDirectory))
    .filter((filename) => filename.endsWith(".md"))
    .sort();

  return Promise.all(filenames.map(async (filename) => {
    const contentPath = path.join(projectContentDirectory, filename);
    const parsed = matter(await fs.readFile(contentPath, "utf8"));
    const project = projectFrontmatterSchema.parse(parsed.data);
    const detailAsset = {
      src: project.image,
      width: project.imageWidth,
      height: project.imageHeight,
    };
    const cardAsset = project.cardImage ?? detailAsset;

    const gallery = project.gallery ?? [];
    return {
      project,
      images: await Promise.all([
        loadImageDescriptor(project, "detail", detailAsset),
        loadImageDescriptor(project, "card", cardAsset),
        ...gallery.map((asset, index) => loadImageDescriptor(project, "gallery", asset, index)),
      ]),
    };
  }));
}

function expectedHeight(image, width) {
  return Math.round(width * (image.sourceHeight / image.sourceWidth));
}

function maximumBytesFor(image, width, format) {
  if (image.kind === "detail") return maximumDetailBytes;
  if (image.kind === "card" && format === "avif" && width <= responsiveCardAvifMaximumWidth) {
    return maximumResponsiveCardAvifBytes;
  }
  return maximumCardBytes;
}

function outputPathFor(image, width, format) {
  const { slug } = image.project;
  const assetPath = {
    card: () => getProjectCardImageVariantPath(slug, width, format),
    gallery: () => getProjectGalleryImageVariantPath(slug, image.galleryIndex, width, format),
    detail: () => getProjectImageVariantPath(slug, width, format),
  }[image.kind]();
  return path.join(publicDirectory, assetPath.slice(1));
}

function validateMetadata(image, width, format, metadata, byteLength) {
  const failures = [];
  const height = expectedHeight(image, width);
  const maximumBytes = maximumBytesFor(image, width, format);

  if (metadata.width !== width || metadata.height !== height) {
    failures.push(`expected ${width}x${height}, received ${metadata.width ?? "?"}x${metadata.height ?? "?"}`);
  }
  if (!hasFormat(metadata, format)) {
    failures.push(`expected ${format}, received ${metadata.mediaType ?? metadata.format ?? "unknown"}`);
  }
  if (byteLength > maximumBytes) {
    failures.push(`${formatBytes(byteLength)} exceeds ${formatBytes(maximumBytes)}`);
  }

  return failures;
}

function qualitiesFor(image, width, format) {
  if (format === "avif") return avifQualities;
  return image.kind === "detail" && width === image.sourceWidth ? intrinsicDetailWebpQualities : webpQualities;
}

function listVariants(projects) {
  return projects.flatMap(({ images }) => images.flatMap((image) => (
    image.widths.flatMap((width) => image.formats.map((format) => ({ image, width, format })))
  )));
}

async function generateAssets(projects) {
  const generated = await Promise.all(listVariants(projects).map(async ({ image, width, format }) => {
    const buffer = await encodeVariant(() => sharp(image.sourcePath), {
      width,
      format,
      attempts: qualitiesFor(image, width, format),
      maximumBytes: maximumBytesFor(image, width, format),
    });
    const failures = validateMetadata(image, width, format, await sharp(buffer).metadata(), buffer.byteLength);
    const outputPath = outputPathFor(image, width, format);
    if (failures.length > 0) throw new Error(`${path.basename(outputPath)}: ${failures.join("; ")}`);
    return { buffer, outputPath };
  }));

  await fs.mkdir(outputDirectory, { recursive: true });
  for (const asset of generated) await fs.writeFile(asset.outputPath, asset.buffer);
}

async function checkAssets(projects) {
  const expectedFilenames = new Set();
  const failures = [];

  for (const { image, width, format } of listVariants(projects)) {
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
  if (failures.length > 0) throw new Error(`Project image checks failed:\n- ${failures.join("\n- ")}`);
}

await runImageScript("project-images", {
  generate: async () => generateAssets(await loadProjects()),
  check: async () => checkAssets(await loadProjects()),
});
