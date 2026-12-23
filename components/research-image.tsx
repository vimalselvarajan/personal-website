import Image from "next/image";
import { assetUrl } from "@/config/site";
import type { ResearchFrontmatter } from "@/lib/content-schema";
import { buildSrcSet } from "@/lib/image-srcset";
import {
  getResearchImageVariantPath,
  getResearchImageVariantWidths,
} from "@/lib/research-image-variants";

type ResearchImageProps = {
  research: ResearchFrontmatter;
  sizes: string;
  className?: string;
};

export function ResearchImage({ research, sizes, className }: ResearchImageProps) {
  const { slug, image, imageAlt, imageWidth, imageHeight } = research;
  if (!image || !imageAlt || !imageWidth || !imageHeight) return null;

  const widths = getResearchImageVariantWidths(imageWidth);

  return (
    <picture>
      <source type="image/avif" srcSet={buildSrcSet(widths, (width) => getResearchImageVariantPath(slug, width, "avif"))} sizes={sizes} />
      <source type="image/webp" srcSet={buildSrcSet(widths, (width) => getResearchImageVariantPath(slug, width))} sizes={sizes} />
      <Image
        src={assetUrl(image)}
        width={imageWidth}
        height={imageHeight}
        alt={imageAlt}
        loading="lazy"
        decoding="async"
        className={className}
      />
    </picture>
  );
}
