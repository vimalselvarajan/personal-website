import {
  assertImageFormat,
  assertImageSlug,
  assertPositiveInteger,
  type ResponsiveImageFormat,
} from "./image-variants.ts";

const researchImageCandidateWidths = [384, 640, 960, 1280] as const;

export function getResearchImageVariantWidths(sourceWidth: number) {
  assertPositiveInteger(sourceWidth, "Research image width");
  return [
    ...researchImageCandidateWidths.filter((width) => width < sourceWidth),
    sourceWidth,
  ];
}

export function getResearchImageVariantPath(slug: string, width: number, format: ResponsiveImageFormat = "webp") {
  assertImageSlug(slug, "Research image slug");
  assertPositiveInteger(width, "Research image variant width");
  assertImageFormat(format, "Research image format");
  return `/assets/images/research/responsive/${slug}-${width}.${format}` as const;
}
