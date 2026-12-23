import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/container";
import { ExternalAnchor } from "@/components/external-link";
import { assetUrl, siteConfig } from "@/config/site";
import { contentRepository } from "@/lib/content";
import { buildSrcSet } from "@/lib/image-srcset";
import { createPageMetadata } from "@/lib/metadata";
import { contentRoute } from "@/lib/routes";

const profileWidths = [384, 640, 768, 1024, 1280] as const;
// The 4:3 source is cropped to 4:5, so it renders wider than the visible 14rem / 9rem frame.
const profileSizes = "(min-width: 48rem) 374px, 240px";

function profileSourceSet(extension: "avif" | "webp" | "jpg") {
  return buildSrcSet(profileWidths, (width) => `/assets/images/profile/profile-${width}.${extension}`);
}

// No preload(): Next.js sends it with route prefetches, so other pages would download the portrait.
function ProfilePicture() {
  const avifSourceSet = profileSourceSet("avif");
  const webpSourceSet = profileSourceSet("webp");
  const jpegSourceSet = profileSourceSet("jpg");

  return (
    <picture>
      <source type="image/avif" srcSet={avifSourceSet} sizes={profileSizes} />
      <source type="image/webp" srcSet={webpSourceSet} sizes={profileSizes} />
      <img
        src={assetUrl("/assets/images/profile/profile-1280.jpg")}
        srcSet={jpegSourceSet}
        sizes={profileSizes}
        width={1280}
        height={960}
        alt={`Portrait of ${siteConfig.name}`}
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />
    </picture>
  );
}

export const metadata: Metadata = createPageMetadata({
  path: "/",
  title: siteConfig.metadata.title,
  description: siteConfig.metadata.description,
});

export default function HomePage() {
  return (
    <Container>
      <section aria-labelledby="home-heading" className="home-intro">
        <div>
          <h1 id="home-heading">{siteConfig.name}</h1>
          <p className="lede">{siteConfig.introduction}</p>
          <div className="home-links link-row mt-3">
            <Link href={siteConfig.links.resume}>Résumé</Link>
            <a href={siteConfig.links.email}>Email</a>
            <ExternalAnchor href={siteConfig.links.github}>GitHub</ExternalAnchor>
            <ExternalAnchor href={siteConfig.links.linkedin}>LinkedIn</ExternalAnchor>
          </div>
        </div>
        <div className="home-portrait"><ProfilePicture /></div>
      </section>

      <section aria-labelledby="home-research-heading" className="home-work">
        <h2 id="home-research-heading">Research</h2>
        <ul>
          {contentRepository.list("research").map(({ frontmatter }) => (
            <li key={frontmatter.slug}>
              <Link href={contentRoute("research", frontmatter.slug)} className="standalone-link">{frontmatter.title}</Link>
              <span className="secondary">{frontmatter.researchArea}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="home-projects-heading" className="home-work">
        <h2 id="home-projects-heading">Projects</h2>
        <ul>
          {contentRepository.list("projects").map(({ frontmatter }) => (
            <li key={frontmatter.slug}>
              <Link href={contentRoute("projects", frontmatter.slug)} className="standalone-link">{frontmatter.title}</Link>
              <span className="secondary">{frontmatter.stack.slice(0, 3).join(", ")}</span>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
