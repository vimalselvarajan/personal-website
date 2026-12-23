import type { ReactNode } from "react";
import { Container } from "@/components/container";

type StatusCardProps = {
  headingId: string;
  title: string;
  description: string;
  alert?: boolean;
  children: ReactNode;
};

export function StatusCard({ headingId, title, description, alert = false, children }: StatusCardProps) {
  return (
    <Container
      as="section"
      {...(alert ? { role: "alert", "aria-live": "assertive" as const } : {})}
      aria-labelledby={headingId}
    >
      <h1 id={headingId}>{title}</h1>
      <p className="lede">{description}</p>
      <div className="link-row mt-4 items-center">{children}</div>
    </Container>
  );
}
