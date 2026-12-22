import { defineRouting } from "next-intl/routing"
import { createNavigation } from "next-intl/navigation"
import { hasLocale, type Locale } from "next-intl"

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ["en", "es"],

  // Used when no locale matches
  defaultLocale: "en",
})

// Lightweight wrappers around Next.js' navigation APIs
// that will consider the routing configuration
export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing)

/**
 * Route params and cookies arrive as plain strings, and the `[locale]` segment
 * doubles as a catch-all, so a value here can be anything. Narrow it to a
 * locale we actually have messages for, falling back to the default.
 */
export function resolveLocale(value: string | undefined): Locale {
  return hasLocale(routing.locales, value) ? value : routing.defaultLocale
}
