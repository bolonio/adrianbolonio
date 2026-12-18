import type { MetadataRoute } from "next"

import { Post, getPosts } from "@/lib/blog"
import { getSiteUrl } from "@/lib/seo"
import { routing } from "@/i18n/routing"

type SitemapEntry = MetadataRoute.Sitemap[number]

/**
 * Pages that exist under the same path in both locales and whose content is
 * not derived from the posts, so there is no date to claim they changed on.
 * `lastModified` is left off rather than filled with the build date.
 */
const SHARED_PAGES = ["", "about", "cv", "talks"] as const

function absoluteUrl(locale: string, path: string) {
  // Mirrors `localePath` in `@/lib/seo`: every route is locale-prefixed.
  return path ? `${getSiteUrl()}/${locale}/${path}` : `${getSiteUrl()}/${locale}`
}

function otherLocale(locale: string) {
  return routing.locales.find((candidate) => candidate !== locale)
}

/**
 * `alternate` is authored as a path (`/blog/foo`) while the rest of the code
 * keys posts by bare slug.
 */
function alternateSlug(post: Post) {
  return post.alternate?.replace(/^\/?(blog\/)?/, "") || null
}

/**
 * The translation of `post`, but only when the two posts point at each other.
 * hreflang is only valid when it is reciprocal, so a one-way `alternate` is
 * treated as no translation at all.
 */
function mutualTranslation(post: Post, postsByLocale: Map<string, Post[]>) {
  const locale = otherLocale(post.locale)
  const wanted = alternateSlug(post)
  if (!locale || !wanted) {
    return null
  }
  const candidate = postsByLocale
    .get(locale)
    ?.find((other) => other.slug === wanted)
  if (!candidate || alternateSlug(candidate) !== post.slug) {
    return null
  }
  return candidate
}

function entry(
  locale: string,
  path: string,
  options: { alternatePath?: string | null; lastModified?: string } = {}
): SitemapEntry {
  const { alternatePath = path, lastModified } = options
  const locale2 = otherLocale(locale)
  return {
    url: absoluteUrl(locale, path),
    ...(lastModified ? { lastModified } : {}),
    ...(locale2 && alternatePath !== null
      ? {
          alternates: {
            // The set includes the page itself, as hreflang requires.
            languages: {
              [locale]: absoluteUrl(locale, path),
              [locale2]: absoluteUrl(locale2, alternatePath),
            },
          },
        }
      : {}),
  }
}

function newestDate(posts: Post[]) {
  return posts.reduce<string | undefined>(
    (newest, post) => (!newest || post.date > newest ? post.date : newest),
    undefined
  )
}

/** Tag of every post of a locale, mapped to the date of its newest post. */
function tagsWithNewestDate(posts: Post[]) {
  const tags = new Map<string, string>()
  for (const post of posts) {
    for (const tag of post.tags ?? []) {
      const current = tags.get(tag)
      if (!current || post.date > current) {
        tags.set(tag, post.date)
      }
    }
  }
  return new Map([...tags].sort(([a], [b]) => a.localeCompare(b)))
}

export default function sitemap(): MetadataRoute.Sitemap {
  const postsByLocale = new Map(
    routing.locales.map((locale) => [locale, getPosts(locale)])
  )
  const tagsByLocale = new Map(
    [...postsByLocale].map(([locale, posts]) => [
      locale,
      tagsWithNewestDate(posts),
    ])
  )

  return routing.locales.flatMap((locale) => {
    const posts = postsByLocale.get(locale) ?? []
    const tags = tagsByLocale.get(locale) ?? new Map<string, string>()
    const locale2 = otherLocale(locale)
    const translatedTags = locale2 ? tagsByLocale.get(locale2) : undefined

    return [
      ...SHARED_PAGES.map((path) => entry(locale, path)),
      entry(locale, "blog", { lastModified: newestDate(posts) }),
      ...posts.map((post) =>
        entry(locale, `blog/${post.slug}`, {
          lastModified: post.date,
          alternatePath: mutualTranslation(post, postsByLocale)
            ? `blog/${alternateSlug(post)}`
            : null,
        })
      ),
      ...[...tags].map(([tag, lastModified]) =>
        entry(locale, `blog/tag/${encodeURIComponent(tag)}`, {
          lastModified,
          // A tag only exists in a locale that has a post carrying it; the
          // same URL in the other locale would list nothing.
          alternatePath: translatedTags?.has(tag)
            ? `blog/tag/${encodeURIComponent(tag)}`
            : null,
        })
      ),
    ]
  })
}
