"use client";

import { preload } from "react-dom";

type ResponsiveImagePreloadProps = {
  href: string;
  imageSrcSet: string;
  imageSizes: string;
  type: "image/avif" | "image/webp";
};

/**
 * A client component on purpose: preload() in a server component is also sent
 * with route prefetches, so other pages would download this image too.
 */
export function ResponsiveImagePreload({ href, imageSrcSet, imageSizes, type }: ResponsiveImagePreloadProps) {
  preload(href, { as: "image", fetchPriority: "high", imageSrcSet, imageSizes, type });
  return null;
}
