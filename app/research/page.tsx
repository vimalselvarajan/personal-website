import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/container";
import { ContentMeta } from "@/components/content-meta";
import { ExternalAnchor } from "@/components/external-link";
import { ResearchImage } from "@/components/research-image";
import { contentRepository } from "@/lib/content";
import { createPageMetadata } from "@/lib/metadata";
import { contentRoute } from "@/lib/routes";

export const metadata: Metadata = createPageMetadata({
  path: "/research",
  title: "Research",
  description: "Vimal Selvarajan's UC Riverside research in computer architecture, secure processing-in-memory systems, and computational genomics.",
});

export default function ResearchPage() {
  return (
    <Container>
      <h1>Research</h1>
      <div className="entry-list rows">
        {contentRepository.list("research").map(({ frontmatter: research }) => (
          <article key={research.slug} className="entry">
            <div className="entry-copy">
              <h2>{research.title}</h2>
              <p>{research.summary}</p>
              <ContentMeta items={[
                { label: "Lab", value: research.affiliation },
                { label: "Area", value: research.researchArea },
                { label: "Status", value: research.status },
                { label: "Methods", value: research.tools },
              ]} />
              <div className="link-row">
                <Link href={contentRoute("research", research.slug)}>Details<span className="sr-only"> about {research.title}</span></Link>
                {research.github ? <ExternalAnchor href={research.github}>GitHub</ExternalAnchor> : null}
              </div>
            </div>
            {research.image ? <div className="figure"><ResearchImage research={research} /></div> : null}
          </article>
        ))}
      </div>
    </Container>
  );
}
