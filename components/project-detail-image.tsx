import Image from "next/image";
import { assetUrl } from "@/config/site";
import type { ProjectFrontmatter } from "@/lib/content";
import { buildSrcSet } from "@/lib/image-srcset";
import {
  getProjectImageSizes,
  getProjectImageVariantPath,
  getProjectImageVariantWidths,
} from "@/lib/project-image-variants";

export function ProjectDetailImage({ project }: { project: ProjectFrontmatter }) {
  const { slug, image, imageAlt, imageWidth, imageHeight } = project;
  const sizes = getProjectImageSizes(imageWidth, imageHeight);
  const widths = getProjectImageVariantWidths(imageWidth);

  return (
    <picture>
      <source type="image/avif" srcSet={buildSrcSet(widths, (width) => getProjectImageVariantPath(slug, width, "avif"))} sizes={sizes} />
      <source type="image/webp" srcSet={buildSrcSet(widths, (width) => getProjectImageVariantPath(slug, width))} sizes={sizes} />
      <Image
        src={assetUrl(image)}
        width={imageWidth}
        height={imageHeight}
        alt={imageAlt}
        loading="lazy"
        decoding="async"
        className="mx-auto max-h-[42rem] h-auto w-auto max-w-full rounded-2xl object-contain"
      />
    </picture>
  );
}
