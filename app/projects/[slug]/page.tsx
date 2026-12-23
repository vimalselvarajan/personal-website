import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentMeta } from "@/components/content-meta";
import { Container } from "@/components/container";
import { ExternalAnchor } from "@/components/external-link";
import { MarkdownContent } from "@/components/markdown-content";
import { ProjectDetailImage } from "@/components/project-detail-image";
import { ProjectImageCarousel } from "@/components/project-image-carousel";
import { RecordPagination } from "@/components/record-pagination";
import { contentRepository } from "@/lib/content";
import { createContentMetadata } from "@/lib/content-route";
import { getProjectGallery } from "@/lib/project-gallery";
import { contentRoute } from "@/lib/routes";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return contentRepository.staticParams("projects");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return createContentMetadata("projects", slug);
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const entry = contentRepository.get("projects", slug);
  const neighbors = contentRepository.neighbors("projects", slug);
  if (!entry || !neighbors) notFound();

  const { frontmatter, source } = entry;

  return (
    <Container as="article" data-scene={slug}>
      <Link href="/projects" className="standalone-link">All projects</Link>
      <h1>{frontmatter.title}</h1>
      <p className="lede">{frontmatter.summary}</p>
      <div className="record-facts"><ContentMeta items={[{ label: "Tools", value: frontmatter.stack }]} /></div>
      <div className="record-figure">
        {frontmatter.gallery
          ? <ProjectImageCarousel project={getProjectGallery(frontmatter)} />
          : <ProjectDetailImage project={frontmatter} />}
      </div>
      {source.trim() ? (
        <div className="record-body"><MarkdownContent source={source} route={contentRoute("projects", slug)} /></div>
      ) : null}
      <p className="record-end"><ExternalAnchor href={frontmatter.github} className="standalone-link">View project on GitHub</ExternalAnchor></p>
      <RecordPagination kind="projects" previous={neighbors.previous} next={neighbors.next} />
    </Container>
  );
}
