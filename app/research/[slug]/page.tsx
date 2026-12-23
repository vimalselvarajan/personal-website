import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentMeta } from "@/components/content-meta";
import { Container } from "@/components/container";
import { ExternalAnchor } from "@/components/external-link";
import { MarkdownContent } from "@/components/markdown-content";
import { RecordPagination } from "@/components/record-pagination";
import { ResearchImage } from "@/components/research-image";
import { contentRepository } from "@/lib/content";
import { createContentMetadata } from "@/lib/content-route";
import { contentRoute } from "@/lib/routes";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return contentRepository.staticParams("research");
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return createContentMetadata("research", slug);
}

export default async function ResearchDetailPage({ params }: Props) {
  const { slug } = await params;
  const entry = contentRepository.get("research", slug);
  const neighbors = contentRepository.neighbors("research", slug);
  if (!entry || !neighbors) notFound();

  const { frontmatter, source } = entry;

  return (
    <Container as="article">
      <Link href="/research" className="standalone-link">All research</Link>
      <h1>{frontmatter.title}</h1>
      <p className="lede">{frontmatter.summary}</p>
      <div className="record-facts">
        <ContentMeta items={[
          { label: "Lab", value: frontmatter.affiliation },
          { label: "Area", value: frontmatter.researchArea },
          { label: "Status", value: frontmatter.status },
          { label: "Methods", value: frontmatter.tools },
        ]} />
      </div>
      {frontmatter.image ? <div className="figure record-figure"><ResearchImage research={frontmatter} /></div> : null}
      <div className="record-body"><MarkdownContent source={source} route={contentRoute("research", slug)} /></div>
      {frontmatter.github ? (
        <p className="record-end"><ExternalAnchor href={frontmatter.github} className="standalone-link">View research code on GitHub</ExternalAnchor></p>
      ) : null}
      <RecordPagination kind="research" previous={neighbors.previous} next={neighbors.next} />
    </Container>
  );
}
