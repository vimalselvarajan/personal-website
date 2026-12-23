import {
  assertImageFormat,
  assertImageSlug,
  assertPositiveInteger,
  type ResponsiveImageFormat,
} from "./image-variants.ts";

// Matched to the widths posters are shown at: 736 and 1088-1184 cover 2x and 3x phones, 1088 is the
// desktop column, and 1408 is a 768px tablet at 2x. Wider files reach the size limit, so they save nothing.
const researchImageCandidateWidths = [384, 640, 736, 960, 1088, 1184, 1408] as const;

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
