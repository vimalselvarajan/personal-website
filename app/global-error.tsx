"use client";

import { useEffect } from "react";
import { productionBasePath } from "@/config/site";

const homeHref = process.env.NODE_ENV === "production" ? productionBasePath + "/" : "/";

export default function GlobalError({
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
    <html lang="en">
      <body style={{ margin: 0, colorScheme: "light dark", background: "Canvas", color: "CanvasText", fontFamily: "system-ui, sans-serif", lineHeight: 1.6 }}>
        <title>Page error - Vimal Selvarajan</title>
        <main
          role="alert"
          aria-live="assertive"
          aria-labelledby="global-error-heading"
          style={{ boxSizing: "border-box", maxWidth: "72rem", margin: "0 auto", padding: "4rem 1.25rem" }}
        >
          <h1 id="global-error-heading" style={{ margin: 0, fontSize: "2rem", lineHeight: 1.25 }}>
            This site could not be displayed
          </h1>
          <p style={{ margin: "0.75rem 0 0" }}>The problem may be temporary. Try again, or go back to the home page.</p>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1.5rem", marginTop: "1rem" }}>
            <button type="button" onClick={retry} style={{ minHeight: "2.75rem", padding: "0 1rem", font: "inherit", cursor: "pointer" }}>
              Try again
            </button>
            <a href={homeHref} style={{ display: "inline-flex", minHeight: "2.75rem", alignItems: "center", color: "LinkText" }}>Home</a>
          </div>
        </main>
      </body>
    </html>
  );
}
