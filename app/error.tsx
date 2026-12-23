"use client";

import Link from "next/link";
import { useEffect } from "react";
import { StatusCard } from "@/components/status-card";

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
      title="This page could not be displayed"
      description="The problem may be temporary. Try again, or go back to the home page."
    >
      <button type="button" className="button" onClick={retry}>Try again</button>
      <Link href="/">Home</Link>
    </StatusCard>
  );
}
