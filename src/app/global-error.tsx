"use client"

import { useEffect } from "react"
import type { CSSProperties } from "react"

// Last-resort boundary. It replaces the root layout, so it is what renders
// once the layout tree above [locale]/error.tsx has itself failed. Assume
// everything else in the app is broken when this appears: it imports nothing
// from the app - no layout, no header, no providers, no next-intl, no module
// that reads the filesystem or the messages - and carries its own styles
// inline, because a stylesheet may be part of what failed.
//
// It sits above the [locale] segment, so there is no locale to read here and
// no intl provider to read it from. The copy is bilingual and marked up with
// lang attributes instead: the site serves English and Spanish, and this page
// cannot know which one the reader came for.

const page: CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "32px",
  // System colours follow the OS light/dark setting on their own, so this
  // stays readable without the app's theme variables.
  backgroundColor: "Canvas",
  color: "CanvasText",
  fontFamily:
    "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
}

const title: CSSProperties = {
  fontSize: "2.5rem",
  lineHeight: 1.1,
  fontWeight: 800,
  letterSpacing: "-0.05rem",
  margin: "0 0 24px",
}

const text: CSSProperties = {
  fontSize: "1.125rem",
  lineHeight: 1.6,
  fontWeight: 300,
  margin: "0 0 12px",
}

const actions: CSSProperties = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "24px",
  marginTop: "32px",
}

const button: CSSProperties = {
  font: "inherit",
  fontSize: "1.125rem",
  fontWeight: 700,
  color: "Canvas",
  backgroundColor: "CanvasText",
  border: "3px solid CanvasText",
  borderRadius: "8px",
  padding: "8px 24px",
  cursor: "pointer",
}

const link: CSSProperties = {
  fontSize: "1.125rem",
  fontWeight: 700,
  color: "CanvasText",
}

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  // Measured against a root layout that threw and then recovered: `reset`
  // only clears the boundary state, re-renders the same failed payload and
  // leaves the reader stuck, while `retry` re-fetches and the page comes
  // back. The plain <a> below is the way out when the failure persists.
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en" style={{ colorScheme: "light dark" }}>
      <body style={page}>
        <title>Something went wrong</title>
        <main>
          <h1 style={title}>
            Something went wrong{" "}
            <span lang="es" style={{ display: "block" }}>
              Algo ha salido mal
            </span>
          </h1>
          <p style={text}>
            This page could not be loaded. Trying again often fixes it.
          </p>
          <p lang="es" style={text}>
            Esta página no se ha podido cargar. Volver a intentarlo suele
            solucionarlo.
          </p>
          <div style={actions}>
            <button type="button" style={button} onClick={() => retry()}>
              Try again <span lang="es">/ Inténtalo de nuevo</span>
            </button>
            <a href="/" style={link}>
              Homepage <span lang="es">/ Página de inicio</span>
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
