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
const projectImageMaximumContainerWidth = 1184;
const projectImageTabletBreakpoint = 640;
const projectImagePhoneBreakpoint = 480;
const projectImagePhoneChrome = 32;
const projectImageMobileChrome = 56;
const projectImageDesktopChrome = 96;

const projectCardImageSizes = [
  "(min-width: 1280px) 592px",
  "(min-width: 1024px) calc(50vw - 3rem)",
  "(min-width: 640px) calc(100vw - 4rem)",
  "calc(100vw - 2.5rem)",
].join(", ");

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

export function getProjectCardImageSizes() {
  return projectCardImageSizes;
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
    `(min-width: ${projectImageTabletBreakpoint}px) calc(100vw - ${projectImageDesktopChrome / 16}rem)`,
    `(min-width: ${projectImagePhoneBreakpoint}px) calc(100vw - ${projectImageMobileChrome / 16}rem)`,
    `calc(100vw - ${projectImagePhoneChrome / 16}rem)`,
  ].join(", ");
}
