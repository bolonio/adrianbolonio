import { getTranslations } from "next-intl/server"

import { hasLocale } from "next-intl"
import { routing } from "@/i18n/routing"

/** Every route is locale-prefixed, so a path is only valid with its locale. */
function localePath(locale: string, slug: string) {
  return slug ? `/${locale}/${slug}` : `/${locale}`
}

/**
 * Absolute origin every emitted URL is built from. Only `next dev` runs with
 * `NODE_ENV === "development"`; `next build` and the server it produces both
 * run as production, so a build never emits localhost. Canonical, hreflang,
 * the sitemap and robots.txt all resolve the host here so they cannot drift
 * apart.
 */
export function getSiteUrl() {
  return process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://www.adrianbolonio.com"
}

export type SeoMetaData = {
  title?: string
  description?: string
  author?: string
  slug?: string
  image?: {
    path: string
    alt: string
  }
  date?: string
  isBlogPost?: boolean
  /**
   * Slug of the same page in the other locale, without a locale prefix.
   * Defaults to `slug`, which is correct for routes that share their path
   * across locales. Pass `null` when no translation exists, so that no
   * hreflang is emitted for the other locale.
   */
  alternateSlug?: string | null
}

export type MetaDataProp = {
  params: Promise<{ locale: string; slug?: string; tag?: string }>
}

export async function getMetadata(metadata: SeoMetaData, locale: string) {
  // TODO: Translate metadata instead of using two different metadata objects
  const t = await getTranslations({ locale, namespace: "SEO" })
  /* const defaultMetadata =
    locale === "en" ? defaultMetadataEN : defaultMetadataES */
  const host = getSiteUrl()

  const seoMetaData = {
    title: metadata?.title ? `${metadata.title} | ${t("title")}` : t("title"),
    author: metadata?.author || t("author"),
    description: metadata?.description || t("description"),
    slug: metadata?.slug || "",
    image: metadata?.image || { path: t("image.path"), alt: t("image.alt") },
    date: metadata?.date || new Date().toISOString(),
  }

  const currentLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale
  const otherLocale = routing.locales.find((l) => l !== currentLocale)
  // Undefined means "same path in both locales"; null means "no translation".
  const alternateSlug =
    metadata.alternateSlug === undefined
      ? seoMetaData.slug
      : metadata.alternateSlug

  const languages: Record<string, string> = {
    [currentLocale]: localePath(currentLocale, seoMetaData.slug),
  }
  if (otherLocale && alternateSlug !== null) {
    languages[otherLocale] = localePath(otherLocale, alternateSlug)
  }

  return {
    title: seoMetaData.title,
    author: seoMetaData.author,
    description: seoMetaData.description,
    slug: seoMetaData.slug,
    image: seoMetaData.image,
    date: seoMetaData.date,
    metadataBase: new URL(host),
    applicationName: seoMetaData.title,
    alternates: {
      canonical: `${host}${localePath(currentLocale, seoMetaData.slug)}`,
      languages,
    },
    robots: {
      index: true,
      follow: true,
      nocache: false,
      googleBot: {
        index: true,
        follow: true,
        noimageindex: true,
      },
    },

    openGraph: {
      title: seoMetaData.title,
      description: seoMetaData.description,
      url: seoMetaData.slug,
      siteName: seoMetaData.title,
      images: [
        {
          url: `${host}/${seoMetaData.image?.path}`,
          alt: seoMetaData.image?.alt,
        },
      ],
      locale: "en_US",
      type: metadata.isBlogPost ? "article" : "website",
      publishedTime: metadata.isBlogPost ? seoMetaData.date : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seoMetaData.title,
      description: seoMetaData.description,
      site: "@bolonio",
      creator: "@bolonio",
      creatorId: "22399077",
      images: [
        {
          url: `${host}/${seoMetaData.image?.path}`,
          alt: seoMetaData.image?.alt,
        },
      ],
    },
  }
}
