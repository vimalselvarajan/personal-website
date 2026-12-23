import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Container } from "@/components/container";

type StatusCardProps = {
  headingId: string;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  alert?: boolean;
  children: ReactNode;
};

export function StatusCard({ headingId, icon: Icon, eyebrow, title, description, alert = false, children }: StatusCardProps) {
  return (
    <Container
      as="section"
      {...(alert ? { role: "alert", "aria-live": "assertive" as const } : {})}
      aria-labelledby={headingId}
      className="grid min-h-[65svh] place-items-center py-16 text-center sm:py-24"
    >
      <div className="w-full max-w-2xl rounded-[2rem] border border-border bg-surface p-7 shadow-[0_28px_70px_-54px_var(--foreground)] sm:p-12">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-border bg-muted">
          <Icon aria-hidden="true" className="size-6 text-link" />
        </span>
        <p className="mt-7 eyebrow">{eyebrow}</p>
        <h1 id={headingId} className="mt-4 text-balance text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">
          {title}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-muted-foreground">{description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </Container>
  );
}
