import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { StatusCard } from "@/components/status-card";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <StatusCard
      headingId="not-found-heading"
      icon={SearchX}
      eyebrow="404 · Not found"
      title="This path does not lead to a portfolio entry."
      description="The link may be outdated. Return to the overview or browse current research."
    >
      <Button asChild>
        <Link href="/" transitionTypes={["nav-root"]}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Return home
        </Link>
      </Button>
      <Button asChild variant="secondary">
        <Link href="/research" transitionTypes={["nav-root"]}>Browse research</Link>
      </Button>
    </StatusCard>
  );
}
