import { LayoutWrapper } from "@/components/LayoutWrapper"
import pageStyles from "@/app/[locale]/pages.module.css"
import Image from "next/image"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { MetaDataProp, getMetadata } from "@/lib/seo"
import { BlogContainer } from "@/components/BlogContainer"
import { getPostsByTag, getTagAlternates, getTags } from "@/lib/blog"
import { Link, resolveLocale, routing } from "@/i18n/routing"
import { notFound } from "next/navigation"

type Params = {
  params: Promise<{ locale: string; tag: string }>
}

// Tags come from the posts in this repo, so the full set is known at build
// time. `dynamicParams` stays at its default: anything else is rendered on
// demand and still reaches the notFound() below.
export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getTags(locale).map((tag) => ({ locale, tag }))
  )
}

export async function generateMetadata({ params }: MetaDataProp) {
  const { locale: requestedLocale, tag } = await params
  const locale = resolveLocale(requestedLocale)
  const t = await getTranslations({ locale, namespace: "Blog" })
  return getMetadata(
    {
      title: `${t("tag")}: ${tag}`,
      slug: `blog/tag/${tag}`,
      // Tags are not translated, so the other locale is only a counterpart
      // when it has posts under this very tag. Anything else would declare
      // an hreflang to a page that does not exist.
      alternateSlug: getTagAlternates(locale)[`/blog/tag/${tag}`]
        ? `blog/tag/${tag}`
        : null,
    },
    locale
  )
}

export default async function Tag({ params }: Params) {
  const { locale: requestedLocale, tag } = await params
  const locale = resolveLocale(requestedLocale)
  setRequestLocale(locale)
  const t = await getTranslations("Blog")
  const allPosts = getPostsByTag(tag, locale)
  // A tag exists only where a post carries it. Without this the route answers
  // 200 for any string, under either locale.
  if (allPosts.length === 0) {
    notFound()
  }
  return (
    <section className={pageStyles.section}>
      <LayoutWrapper>
        <div className={pageStyles.introimagecontainer}>
          <Image
            className={pageStyles.introimage}
            fill={true}
            src="/images/blog.jpg"
            alt=""
          />
        </div>
        <div className={pageStyles.pagetitlecontainer}>
          <h1 className={pageStyles.pagetitle}>
            {t("tag")}: {tag}
          </h1>
          <Link className={pageStyles.pagetitleall} href="/blog">
            {t("all_posts")}
          </Link>
        </div>
        <BlogContainer posts={allPosts} direction="vertical" />
      </LayoutWrapper>
    </section>
  )
}
