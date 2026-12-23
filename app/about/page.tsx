import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/container";
import { ExternalAnchor } from "@/components/external-link";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/metadata";
import { researchExperience } from "@/lib/resume-data";

export const metadata: Metadata = createPageMetadata({
  path: "/about",
  title: "About",
  description: "About Vimal Selvarajan, a UC Riverside computer science student researching computer architecture, secure systems, and computational genomics.",
});

export default function AboutPage() {
  return (
    <Container>
      <h1>About</h1>
      <p className="lede">{siteConfig.bio}</p>

      <section aria-labelledby="labs-heading" className="resume-section">
        <h2 id="labs-heading">Research labs</h2>
        <div className="rows">
          {researchExperience.map((experience) => (
            <article key={experience.id} className="resume-row">
              <p className="secondary">{experience.dates}</p>
              <div>
                <h3>{experience.organization}</h3>
                <p className="lede">{experience.highlights[0]}</p>
                <Link href={experience.relatedWork.href} className="standalone-link">{experience.relatedWork.label}</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="contact-heading" className="resume-section">
        <h2 id="contact-heading">Contact</h2>
        <div className="link-row mt-2">
          <a href={siteConfig.links.email}>{siteConfig.email}</a>
          <ExternalAnchor href={siteConfig.links.github}>GitHub</ExternalAnchor>
          <ExternalAnchor href={siteConfig.links.linkedin}>LinkedIn</ExternalAnchor>
          <Link href={siteConfig.links.resume}>Résumé</Link>
        </div>
      </section>
    </Container>
  );
}
