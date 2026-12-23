import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/container";
import { ExternalAnchor } from "@/components/external-link";
import { siteConfig } from "@/config/site";
import { createPageMetadata } from "@/lib/metadata";
import { resumeData, type EducationEntry, type ExperienceEntry } from "@/lib/resume-data";

export const metadata: Metadata = createPageMetadata({
  path: "/resume",
  title: "Résumé",
  description: "Résumé for Vimal Selvarajan, a UC Riverside computer science student and undergraduate researcher.",
});

const education: readonly EducationEntry[] = resumeData.education;
const experience: readonly ExperienceEntry[] = resumeData.experience;
const labels = new Map(experience.map(({ id, shortLabel }) => [id, shortLabel]));

function Highlights({ items }: { items: readonly string[] }) {
  return <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

export default function ResumePage() {
  const { contact, presentation, skills } = resumeData;

  return (
    <Container as="article" className="resume-page">
      <header className="resume-header">
        <h1>{siteConfig.name}</h1>
        <div className="link-row mt-2">
          <a href={contact.emailHref}>{contact.email}</a>
          <a href={contact.phoneHref}>{contact.phone}</a>
          <ExternalAnchor href={siteConfig.links.linkedin}>LinkedIn</ExternalAnchor>
        </div>
      </header>

      <section aria-labelledby="education-heading" className="resume-section">
        <h2 id="education-heading">Education</h2>
        <div className="rows">
          {education.map((entry) => (
            <div key={entry.degree} className="resume-row">
              <p className="secondary">{entry.dates}</p>
              <div>
                <h3>{entry.degree}{entry.planned ? " (planned)" : null}</h3>
                <p>{entry.school}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="experience-heading" className="resume-section">
        <h2 id="experience-heading">Experience</h2>
        <div className="rows">
          {experience.map((entry) => (
            <article key={entry.id} id={`experience-${entry.id}`} className="resume-row">
              <div className="secondary">
                <p>{entry.dates}</p>
                <p>{entry.location}</p>
              </div>
              <div>
                <h3>
                  {entry.organizationHref
                    ? <ExternalAnchor href={entry.organizationHref} className="standalone-link">{entry.organization}</ExternalAnchor>
                    : entry.organization}
                </h3>
                {entry.roles ? entry.roles.map((role) => (
                  <div key={role.role} className="resume-role">
                    <h4>{role.role}</h4>
                    <p className="secondary">{role.dates}</p>
                    <Highlights items={role.highlights} />
                  </div>
                )) : (
                  <>
                    <p>{entry.role}</p>
                    <Highlights items={entry.highlights} />
                  </>
                )}
                <p className="resume-tools secondary">Tools: {entry.technologies.join(", ")}</p>
                {entry.relatedWork ? (
                  <Link href={entry.relatedWork.href} className="standalone-link screen-only">{entry.relatedWork.label}</Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="skills-heading" className="resume-section">
        <h2 id="skills-heading">Skills</h2>
        <div className="rows">
          {skills.map((group) => (
            <div key={group.category} className="resume-row">
              <h3>{group.category}</h3>
              <div>
                <p>{group.items.join(", ")}</p>
                {group.evidence.length > 0 ? (
                  <div className="link-row secondary items-center screen-only">
                    <span>Used at</span>
                    {group.evidence.map((id) => <a key={id} href={`#experience-${id}`}>{labels.get(id)}</a>)}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="presentation-heading" className="resume-section">
        <h2 id="presentation-heading">Presentation</h2>
        <div className="rows">
          <div className="resume-row resume-presentation">
            <div className="secondary">
              <p>{presentation.date}</p>
              <p>{presentation.location}</p>
            </div>
            <div>
              <h3><ExternalAnchor href={presentation.href} className="standalone-link">{presentation.title}</ExternalAnchor></h3>
              <p>{presentation.role}, {presentation.event}</p>
            </div>
          </div>
        </div>
      </section>
    </Container>
  );
}
