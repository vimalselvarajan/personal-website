import fs from "node:fs/promises";
import process from "node:process";

export function formatBytes(bytes) {
  return `${(bytes / 1024).toFixed(1)} KiB`;
}

export function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

export function hasFormat(metadata, format) {
  return format === "avif"
    ? metadata.format === "heif" && metadata.mediaType === "image/avif" && metadata.compression === "av1"
    : metadata.format === format;
}

/** Tries each encoder setting, best quality first, and returns the first result within the limit. */
export async function encodeWithinLimit(encode, attempts, maximumBytes) {
  let buffer;
  for (const attempt of attempts) {
    buffer = await encode(attempt);
    if (buffer.byteLength <= maximumBytes) break;
  }
  return buffer;
}

const avifOptions = { effort: 9, chromaSubsampling: "4:2:0", bitdepth: 8, tune: "ssim" };

/** Encodes a resized AVIF or WebP. Attempts are WebP/AVIF qualities, or "lossless" for WebP. */
export function encodeVariant(openImage, { width, format, attempts, maximumBytes }) {
  return encodeWithinLimit((attempt) => {
    const image = openImage().resize({ width, withoutEnlargement: true });
    if (format === "avif") return image.avif({ ...avifOptions, quality: attempt }).toBuffer();
    return image.webp(attempt === "lossless"
      ? { lossless: true, effort: 6 }
      : { quality: attempt, effort: 6, smartSubsample: false }).toBuffer();
  }, attempts, maximumBytes);
}

export async function findUnexpectedAssets(directory, expectedFilenames) {
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    return entries
      .filter((entry) => !entry.isFile() || !expectedFilenames.has(entry.name))
      .map((entry) => `unexpected generated asset: ${entry.name}`);
  } catch (error) {
    return [`unable to inspect ${directory}: ${errorMessage(error)}`];
  }
}

/** Shared CLI: generates unless --check is passed, then always checks. */
export async function runImageScript(name, { generate, check }) {
  const argumentsList = process.argv.slice(2);
  if (argumentsList.some((argument) => argument !== "--check")) {
    throw new Error(`Usage: node scripts/${name}.mjs [--check]`);
  }
  try {
    if (!argumentsList.includes("--check")) await generate();
    await check();
  } catch (error) {
    console.error(errorMessage(error));
    process.exitCode = 1;
  }
}
