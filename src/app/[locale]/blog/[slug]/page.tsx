import { LayoutWrapper } from "@/components/LayoutWrapper"
import { getTranslations } from "next-intl/server"
import pageStyles from "@/app/[locale]/pages.module.css"
import { MetaDataProp, getMetadata } from "@/lib/seo"
import { getPostBySlug, getPosts, getRelatedPosts } from "@/lib/blog"
import { getFormattedDate } from "@/lib/date"
import styles from "./blogpost.module.css"
import { BlogContainer } from "@/components/BlogContainer"
import { Link, routing } from "@/i18n/routing"
import { MarkdownContent } from "@/components/MarkdownContent"
import { notFound } from "next/navigation"

type Params = {
  params: Promise<{ locale: string; slug: string }>
}

// Posts are markdown files in this repo, so the full set is known at build
// time. Listing them, and refusing any slug outside the list, turns a request
// for a post that does not exist into an unmatched route rather than a thrown
// notFound() - and an unmatched route is the only 404 Next renders into the
// HTML it sends (see src/app/not-found.tsx).
export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getPosts(locale).map((post) => ({ locale, slug: post.slug }))
  )
}

export const dynamicParams = false

export async function generateMetadata({ params }: MetaDataProp) {
  const { locale, slug } = await params
  const post = slug ? getPostBySlug(slug, locale) : null
  const t = await getTranslations({ locale, namespace: "Blog" })
  // A missing or wrong-locale post renders the 404 page, so fall back to the
  // site defaults rather than formatting metadata out of empty values.
  if (!post) {
    return getMetadata({}, locale)
  }
  return getMetadata(
    {
      title: post.title,
      description: post.description,
      slug: `blog/${slug}`,
      alternateSlug: post.alternate
        ? post.alternate.replace(/^\//, "")
        : null,
      image: {
        // path: `images/blog/${slug}/${post.image}`,
        path: `/${locale}/blog/${slug}/opengraph-image`,
        alt: t("og_image_alt", {
          title: post.title,
          date: getFormattedDate(post.date, post.locale),
        }),
      },
    },
    locale
  )
}

export default async function BlogPost({ params }: Params) {
  const { locale, slug } = await params
  const t = await getTranslations("Blog")
  const post = getPostBySlug(slug, locale)
  if (!post) {
    notFound()
  }
  const relatedPosts = getRelatedPosts(slug)
  return (
    <>
      <section className={pageStyles.section}>
        <LayoutWrapper isBlogPost>
          <h1 className={styles.blogposttitle}>{post.title}</h1>
        </LayoutWrapper>
        <LayoutWrapper isBlogPost>
          <div className={styles.blogpostdetails}>
            <span className={styles.date}>
              {getFormattedDate(post.date, post.locale)}
            </span>
            {post.tags?.map((tag) => (
              <Link
                key={tag}
                href={`/blog/tag/${tag}`}
                className={styles.tag}
                aria-label={t("tag_link", { tag })}
              >
                {tag}
              </Link>
            ))}
          </div>
          <p className={styles.description}>{post.description}</p>
          <MarkdownContent content={post.content} />
        </LayoutWrapper>
      </section>
      <div className={styles.relatedpostscontainer}>
        {relatedPosts.length > 0 && (
          <LayoutWrapper isBlogPost>
            <h2 className={pageStyles.pagetitle}>{t("related_posts")}</h2>
            <BlogContainer posts={relatedPosts} />
          </LayoutWrapper>
        )}
      </div>
    </>
  )
}
