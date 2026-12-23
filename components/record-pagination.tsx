import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ContentEntry } from "@/lib/content";
import type { ContentKind } from "@/lib/content-schema";
import { contentRoute } from "@/lib/routes";

const cardClass = "record-pagination-card active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transform-none";

const labels = {
  projects: { nav: "Project pagination", noun: "project" },
  research: { nav: "Research pagination", noun: "research" },
} satisfies Record<ContentKind, { nav: string; noun: string }>;

type RecordPaginationProps = {
  kind: ContentKind;
  previous: ContentEntry<ContentKind> | null;
  next: ContentEntry<ContentKind> | null;
};

export function RecordPagination({ kind, previous, next }: RecordPaginationProps) {
  const { nav, noun } = labels[kind];

  return (
    <nav aria-label={nav} className="record-pagination mb-16 sm:mb-24">
      <div>
        {previous ? (
          <Link href={contentRoute(kind, previous.frontmatter.slug)} transitionTypes={["nav-back"]} className={cardClass}>
            <span>Previous {noun}</span>
            <span><ArrowLeft aria-hidden="true" className="size-4" />{previous.frontmatter.title}</span>
          </Link>
        ) : null}
      </div>
      <div>
        {next ? (
          <Link href={contentRoute(kind, next.frontmatter.slug)} transitionTypes={["nav-forward"]} data-next="true" className={`${cardClass} text-right`}>
            <span>Next {noun}</span>
            <span>{next.frontmatter.title}<ArrowRight aria-hidden="true" className="size-4" /></span>
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
