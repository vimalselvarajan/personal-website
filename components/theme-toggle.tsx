"use client";

import { useSyncExternalStore } from "react";
import { Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const themeOrder = ["system", "light", "dark"] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );

  const current = themeOrder.includes(theme as (typeof themeOrder)[number])
    ? (theme as (typeof themeOrder)[number])
    : "system";
  const next = themeOrder[(themeOrder.indexOf(current) + 1) % themeOrder.length] ?? "system";
  const label = mounted ? `Theme: ${current}. Switch to ${next}.` : "Choose color theme";

  return (
    <button
      type="button"
      className="theme-toggle icon-button"
      aria-label={label}
      title={label}
      onClick={() => setTheme(next)}
    >
      {!mounted || current === "system" ? (
        <Laptop aria-hidden="true" className="size-4" />
      ) : current === "light" ? (
        <Sun aria-hidden="true" className="size-4" />
      ) : (
        <Moon aria-hidden="true" className="size-4" />
      )}
    </button>
  );
}
