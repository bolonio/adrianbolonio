import Link from "next/link"

import { routing } from "@/i18n/routing"
import { getMetadata } from "@/lib/seo"
import en from "../../messages/en.json"
import es from "../../messages/es.json"

// Root 404. It sits above the [locale] segment, so the route carries no
// locale and there is no intl provider to read one from - the copy is
// bilingual and marked up with lang attributes instead, the same way
// global-error.tsx is, because the site serves English and Spanish and this
// page cannot know which one the reader came for.
//
// It also renders the whole document itself. The layout above it only passes
// children through: the real <html>/<body> live in [locale]/layout.tsx, which
// is not in this tree, so without these tags Next has no document to stream
// and falls back to an empty shell. The styles are inline for the same
// reason - global.css is loaded by the locale layout, not here.

export async function generateMetadata() {
  // There are no params to read above [locale]. The default locale carries
  // the site defaults this page falls back to anyway.
  return getMetadata({ slug: "" }, routing.defaultLocale)
}

const page: React.CSSProperties = {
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

const title: React.CSSProperties = {
  fontSize: "2.5rem",
  lineHeight: 1.1,
  fontWeight: 800,
  letterSpacing: "-0.05rem",
  margin: "0 0 24px",
}

const text: React.CSSProperties = {
  fontSize: "1.125rem",
  lineHeight: 1.6,
  fontWeight: 300,
  margin: "0 0 12px",
}

const actions: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "24px",
  marginTop: "32px",
}

const link: React.CSSProperties = {
  fontSize: "1.125rem",
  fontWeight: 700,
  color: "CanvasText",
}

export default function NotFound() {
  return (
    <html lang="en" style={{ colorScheme: "light dark" }}>
      <body style={page}>
        <main>
          <h1 style={title}>
            {en.Error.title}{" "}
            <span lang="es" style={{ display: "block" }}>
              {es.Error.title}
            </span>
          </h1>
          <p style={text}>{en.Error.message}</p>
          <p lang="es" style={text}>
            {es.Error.message}
          </p>
          <div style={actions}>
            <Link href="/en/blog" style={link}>
              {en.Blog.all_posts}
            </Link>
            <Link href="/es/blog" style={link} lang="es">
              {es.Blog.all_posts}
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}
