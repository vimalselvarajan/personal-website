import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/container";
import { ExternalAnchor } from "@/components/external-link";
import { ProjectCardImage } from "@/components/project-card-image";
import { ProjectImageCarousel } from "@/components/project-image-carousel";
import { contentRepository } from "@/lib/content";
import { createPageMetadata } from "@/lib/metadata";
import { getProjectGallery } from "@/lib/project-gallery";
import { getProjectCardImageSizes } from "@/lib/project-image-variants";
import { contentRoute } from "@/lib/routes";

export const metadata: Metadata = createPageMetadata({
  path: "/projects",
  title: "Projects",
  description: "Projects by Vimal Selvarajan spanning C++, PCB design, embedded systems, test automation, and bioinformatics.",
});

export default function ProjectsPage() {
  return (
    <Container>
      <h1>Projects</h1>
      <section aria-label="Project index" className="entry-list rows">
        {contentRepository.list("projects").map(({ frontmatter: project }, index) => (
          <article key={project.slug} data-scene={project.slug} className="entry has-figure">
            {project.gallery
              ? <ProjectImageCarousel project={getProjectGallery(project)} sizes={getProjectCardImageSizes()} />
              : (
                <div className={index === 0 ? "figure self-start" : "figure is-compact self-start"}>
                  <ProjectCardImage project={project} priority={index === 0} compact={index > 0} />
                </div>
              )}
            <div className="entry-copy">
              <h2>{project.title}</h2>
              <p>{project.summary}</p>
              <p className="secondary">{project.stack.join(", ")}</p>
              <div className="link-row">
                <Link href={contentRoute("projects", project.slug)}>Details<span className="sr-only"> about {project.title}</span></Link>
                <ExternalAnchor href={project.github}>GitHub</ExternalAnchor>
              </div>
            </div>
          </article>
        ))}
      </section>
    </Container>
  );
}
