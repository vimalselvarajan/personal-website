import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const widths = { default: "max-w-7xl", narrow: "max-w-5xl" } as const;

type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section";
  width?: keyof typeof widths;
};

export function Container({ as: Component = "div", width = "default", className, ...props }: ContainerProps) {
  return <Component className={cn("app-container mx-auto w-full", widths[width], className)} {...props} />;
}
