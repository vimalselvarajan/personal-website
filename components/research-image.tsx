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
};

// Fills the page container. The phone hint is 0.5rem under the rendered width so that
// 412px screens at 1.75x use the 640px file instead of jumping to 960px.
const sizes = "(min-width: 72rem) 1088px, (min-width: 48rem) calc(100vw - 4rem), calc(100vw - 3rem)";

export function ResearchImage({ research }: ResearchImageProps) {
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
      />
    </picture>
  );
}
