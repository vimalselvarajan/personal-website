"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { StatusCard } from "@/components/status-card";
import { Button } from "@/components/ui/button";

export default function ErrorFallback({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusCard
      alert
      headingId="error-heading"
      icon={AlertTriangle}
      eyebrow="Unexpected interruption"
      title="This page could not be displayed."
      description="The issue may be temporary. Try the page again, or return to the portfolio overview."
    >
      <Button type="button" onClick={retry}>
        <RefreshCw aria-hidden="true" className="size-4" />
        Try again
      </Button>
      <Button asChild variant="secondary">
        <Link href="/" transitionTypes={["nav-root"]}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Return home
        </Link>
      </Button>
    </StatusCard>
  );
}
