import fs from "fs"
import matter from "gray-matter"
import { join } from "path"
import { routing } from "@/i18n/routing"

export type Post = {
  slug: string
  title: string
  description: string
  locale: string
  date: string
  image: string
  imageAlt: string
  alternate: string
  ogImage: {
    url: string
  }
  tags: string[]
  content: string
  preview?: boolean
}

const postsDirectory = join(process.cwd(), "posts")

export function getPostSlugs() {
  return fs.readdirSync(postsDirectory)
}

export function getPostBySlug(slug: string, locale?: string): Post | null {
  const realSlug = slug.replace(/\.md$/, "")
  const fullPath = join(postsDirectory, `${realSlug}.md`)
  let fileContents: string
  try {
    fileContents = fs.readFileSync(fullPath, "utf8")
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return null
    }
    throw error
  }
  const { data, content } = matter(fileContents)
  if (!data.title || !data.date) {
    return null
  }
  // A post exists only under its own locale. Serving it under the other
  // locale prefix would duplicate it with the wrong language declared.
  if (locale && data.locale !== locale) {
    return null
  }

  return { ...data, slug: realSlug, content } as Post
}

export function getPosts(locale: string = "en", limit?: number): Post[] {
  const slugs = getPostSlugs()
  const posts = slugs
    .map((slug) => getPostBySlug(slug))
    .filter((post) => post !== null)
    .filter((post) => post.locale === locale)
    .sort((post1, post2) => (post1.date > post2.date ? -1 : 1))
  return limit ? posts.slice(0, limit) : posts
}

export function getPostsByTag(tag: string, locale: string, limit?: number) {
  const slugs = getPostSlugs()
  const posts = slugs
    .map((slug) => getPostBySlug(slug))
    .filter((post) => post !== null)
    .filter((post) => post.tags?.includes(tag) && post.locale === locale)
    .sort((post1, post2) => (post1.date > post2.date ? -1 : 1))
  return limit ? posts.slice(0, limit) : posts
}

export function getRelatedPosts(slug: string): Post[] {
  const post = getPostBySlug(slug)
  if (!post?.tags?.length) {
    return []
  }
  const relatedPosts = getPostsByTag(post.tags[0], post.locale, 3)
  // Remove the post itself from the relatedPosts
  return relatedPosts.filter((relatedPost) => relatedPost.slug !== post.slug)
}

/**
 * Maps every post path of the given locale to the path of its translation,
 * or to `null` when no translation exists. Keys and values are locale-agnostic
 * paths, matching what next-intl's `usePathname` returns.
 */
export function getPostAlternates(locale: string): Record<string, string | null> {
  return Object.fromEntries(
    getPosts(locale).map((post) => [
      `/blog/${post.slug}`,
      post.alternate || null,
    ])
  )
}

/** Every distinct tag carried by a post of the given locale. */
export function getTags(locale: string): string[] {
  const tags = new Set(getPosts(locale).flatMap((post) => post.tags ?? []))
  return [...tags].sort((a, b) => a.localeCompare(b))
}

/**
 * Maps every tag path of the given locale to its counterpart, the same way
 * `getPostAlternates` does for posts. Tags are not translated, so only the
 * identical tag string counts: the value is the same path when the other
 * locale has posts under that tag, and `null` when it has none.
 *
 * Every tag path of the locale is present, so none falls through as
 * `undefined` - which callers read as "this path is shared across locales".
 */
export function getTagAlternates(locale: string): Record<string, string | null> {
  const otherLocale = routing.locales.find((candidate) => candidate !== locale)
  const translated = new Set(otherLocale ? getTags(otherLocale) : [])
  return Object.fromEntries(
    getTags(locale).map((tag) => {
      const path = `/blog/tag/${tag}`
      return [path, translated.has(tag) ? path : null]
    })
  )
}
