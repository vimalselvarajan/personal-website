export type ResponsiveImageFormat = "avif" | "webp";

export function assertPositiveInteger(value: number, label: string) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${label} must be a positive integer; received ${value}`);
  }
}

export function assertImageSlug(slug: string, label: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`${label} must be lowercase kebab-case; received "${slug}"`);
  }
}

export function assertImageFormat(format: string, label: string): asserts format is ResponsiveImageFormat {
  if (format !== "avif" && format !== "webp") {
    throw new Error(`${label} must be avif or webp; received "${format}"`);
  }
}
