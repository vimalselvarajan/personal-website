import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ContentMeta } from "@/components/content-meta";
import { Container } from "@/components/container";
import { ExternalLink } from "@/components/external-link";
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

  const progress = `${String(neighbors.position).padStart(2, "0")} of ${String(neighbors.total).padStart(2, "0")}`;

  return (
      <article data-scene={entry.frontmatter.slug} className="project-record">
      <header className="project-record-hero">
        <Container className="project-record-hero-inner">
          <Link href="/projects" transitionTypes={["nav-back"]} className="record-back">
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to projects
          </Link>
          <div className="record-head-grid">
            <div>
              <p className="eyebrow">Project case study · {progress}</p>
              <h1 className="record-title mt-5">{entry.frontmatter.title}</h1>
              <p className="mt-7 text-xs font-bold uppercase tracking-[0.14em] text-subtle">Outcome</p>
              <p className="record-summary">{entry.frontmatter.summary}</p>
            </div>
            <div className="record-utility">
              <ContentMeta items={[{ label: "Tools & technologies", value: entry.frontmatter.stack }]} />
            </div>
          </div>
        </Container>
      </header>

      <Container>
        <div className="record-body-grid">
          <div className="record-body-copy">
            <div className="record-media">
              {entry.frontmatter.gallery
                ? <ProjectImageCarousel project={getProjectGallery(entry.frontmatter)} />
                : <ProjectDetailImage project={entry.frontmatter} />}
            </div>
            <MarkdownContent source={entry.source} route={contentRoute("projects", slug)} />
            <div className="record-end-link">
              <ExternalLink href={entry.frontmatter.github} className="min-h-11">View project on GitHub</ExternalLink>
            </div>
          </div>
          <aside className="record-rail" aria-label="Project context">
            <div className="record-rail-panel">
              <p className="eyebrow">Project archive</p>
              <p className="mt-3">{progress}</p>
            </div>
            <div className="record-rail-panel mt-8">
              <p className="eyebrow">Visual record</p>
              <p className="mt-3">{entry.frontmatter.gallery ? entry.frontmatter.gallery.length + 1 + " documented views" : "Primary project image"}</p>
            </div>
          </aside>
        </div>

        <RecordPagination kind="projects" previous={neighbors.previous} next={neighbors.next} />
      </Container>
      </article>
  );
}
