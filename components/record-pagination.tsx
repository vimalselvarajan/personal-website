import Link from "next/link";
import type { ContentEntry } from "@/lib/content";
import type { ContentKind } from "@/lib/content-schema";
import { contentRoute } from "@/lib/routes";

const navLabels = {
  projects: "Project pagination",
  research: "Research pagination",
} satisfies Record<ContentKind, string>;

type RecordPaginationProps = {
  kind: ContentKind;
  previous: ContentEntry<ContentKind> | null;
  next: ContentEntry<ContentKind> | null;
};

export function RecordPagination({ kind, previous, next }: RecordPaginationProps) {
  return (
    <nav aria-label={navLabels[kind]} className="record-pagination">
      {previous ? (
        <Link href={contentRoute(kind, previous.frontmatter.slug)} className="standalone-link">Previous: {previous.frontmatter.title}</Link>
      ) : null}
      {next ? (
        <Link href={contentRoute(kind, next.frontmatter.slug)} className="standalone-link">Next: {next.frontmatter.title}</Link>
      ) : null}
    </nav>
  );
}
