import Link from "next/link";
import { StatusCard } from "@/components/status-card";

export default function NotFound() {
  return (
    <StatusCard
      headingId="not-found-heading"
      title="Page not found"
      description="There is nothing at this address. The link may be out of date."
    >
      <Link href="/">Home</Link>
      <Link href="/projects">Projects</Link>
      <Link href="/research">Research</Link>
    </StatusCard>
  );
}
