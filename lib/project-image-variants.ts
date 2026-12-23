import {
  assertImageFormat,
  assertImageSlug,
  assertPositiveInteger,
  type ResponsiveImageFormat,
} from "./image-variants.ts";

const projectDetailImageCandidateWidths = [384, 640, 960] as const;
const projectCardImageCandidateWidths = [384, 672, 960] as const;
const projectCardImageMaximumWidth = 1280;

const projectImageMaximumCssHeight = 42 * 16;
// Page container: 72rem wide with 2rem gutters, or 1.25rem gutters below 48rem.
const projectImageMaximumContainerWidth = 1088;
const projectImageDesktopBreakpoint = 768;
const projectImageMobileChrome = 40;
const projectImageDesktopChrome = 64;

// Project index figures span 5 of 12 columns with a 2.5rem gap, and stack below 48rem.
const projectCardImageWideSizes = "(min-width: 1152px) 437px, (min-width: 768px) calc(41.7vw - 43px)";
const projectCardImageStackedWidth = "calc(100vw - 2.5rem)";
const projectCardImageCompactStackedWidth = "216px";

function getVariantWidths(
  sourceWidth: number,
  candidateWidths: readonly number[],
  maximumWidth = sourceWidth,
) {
  assertPositiveInteger(sourceWidth, "Project image width");
  const largestWidth = Math.min(sourceWidth, maximumWidth);

  return [
    ...candidateWidths.filter((width) => width < largestWidth),
    largestWidth,
  ];
}

export function getProjectImageVariantWidths(sourceWidth: number) {
  return getVariantWidths(sourceWidth, projectDetailImageCandidateWidths);
}

export function getProjectCardImageVariantWidths(sourceWidth: number) {
  return getVariantWidths(
    sourceWidth,
    projectCardImageCandidateWidths,
    projectCardImageMaximumWidth,
  );
}

export function getProjectImageVariantPath(slug: string, width: number, format: ResponsiveImageFormat = "webp") {
  assertImageSlug(slug, "Project image slug");
  assertPositiveInteger(width, "Project image variant width");
  assertImageFormat(format, "Project image format");
  return `/assets/images/projects/responsive/${slug}-${width}.${format}` as const;
}

export function getProjectGalleryImageVariantPath(
  slug: string,
  index: number,
  width: number,
  format: ResponsiveImageFormat = "webp",
) {
  assertImageSlug(slug, "Project image slug");
  if (!Number.isInteger(index) || index < 0) {
    throw new Error(`Project gallery image index must be a non-negative integer; received ${index}`);
  }
  assertPositiveInteger(width, "Project image variant width");
  assertImageFormat(format, "Project image format");
  return `/assets/images/projects/responsive/${slug}-gallery-${index}-${width}.${format}` as const;
}

export function getProjectCardImageVariantPath(
  slug: string,
  width: number,
  format: ResponsiveImageFormat,
) {
  assertImageSlug(slug, "Project image slug");
  assertPositiveInteger(width, "Project card image variant width");
  assertImageFormat(format, "Project card image format");
  return `/assets/images/projects/responsive/${slug}-card-${width}.${format}` as const;
}

/** Compact figures stay 13.5rem wide once rows stack, so they do not compete with the lead image on phones. */
export function getProjectCardImageSizes({ compact = false } = {}) {
  return `${projectCardImageWideSizes}, ${compact ? projectCardImageCompactStackedWidth : projectCardImageStackedWidth}`;
}

export function getProjectImageSizes(sourceWidth: number, sourceHeight: number) {
  assertPositiveInteger(sourceWidth, "Project image width");
  assertPositiveInteger(sourceHeight, "Project image height");

  const heightConstrainedWidth = Math.ceil(
    projectImageMaximumCssHeight * (sourceWidth / sourceHeight),
  );
  const maximumRenderedWidth = Math.min(
    sourceWidth,
    heightConstrainedWidth,
    projectImageMaximumContainerWidth,
  );
  const fixedWidthBreakpoint = Math.min(
    projectImageMaximumContainerWidth + projectImageDesktopChrome,
    maximumRenderedWidth + projectImageDesktopChrome,
  );

  return [
    `(min-width: ${fixedWidthBreakpoint}px) ${maximumRenderedWidth}px`,
    `(min-width: ${projectImageDesktopBreakpoint}px) calc(100vw - ${projectImageDesktopChrome / 16}rem)`,
    `calc(100vw - ${projectImageMobileChrome / 16}rem)`,
  ].join(", ");
}
