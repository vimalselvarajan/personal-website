import Image from "next/image";
import { ResponsiveImagePreload } from "@/components/responsive-image-preload";
import { assetUrl } from "@/config/site";
import type { ProjectFrontmatter } from "@/lib/content";
import { buildSrcSet } from "@/lib/image-srcset";
import {
  getProjectCardImageSizes,
  getProjectCardImageVariantPath,
  getProjectCardImageVariantWidths,
} from "@/lib/project-image-variants";

type ProjectCardImageProps = {
  project: ProjectFrontmatter;
  priority?: boolean;
  sizes?: string;
};

export function ProjectCardImage({ project, priority = false, sizes = getProjectCardImageSizes() }: ProjectCardImageProps) {
  const cardImage = project.cardImage ?? {
    src: project.image,
    width: project.imageWidth,
    height: project.imageHeight,
  };
  const widths = getProjectCardImageVariantWidths(cardImage.width);
  const avifSrcSet = buildSrcSet(widths, (width) => getProjectCardImageVariantPath(project.slug, width, "avif"));
  const webpSrcSet = buildSrcSet(widths, (width) => getProjectCardImageVariantPath(project.slug, width, "webp"));
  const preloadWidth = widths.find((width) => width >= 672) ?? cardImage.width;
  const preloadHref = assetUrl(
    getProjectCardImageVariantPath(project.slug, preloadWidth, "avif"),
  );

  return (
    <>
      {priority ? (
        <ResponsiveImagePreload
          href={preloadHref}
          imageSrcSet={avifSrcSet}
          imageSizes={sizes}
          type="image/avif"
        />
      ) : null}
      <picture>
        <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} />
        <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
        <Image
          src={assetUrl(cardImage.src)}
          alt={project.imageAlt}
          fill
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding={priority ? "sync" : "async"}
          className="object-cover"
          data-project-card-image={project.slug}
        />
      </picture>
    </>
  );
}
