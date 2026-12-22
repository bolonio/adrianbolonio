import { LayoutWrapper } from "@/components/LayoutWrapper"
import { use } from "react"
import { useTranslations } from "next-intl"
import pageStyles from "@/app/[locale]/pages.module.css"
import Image from "next/image"
import { MetaDataProp, getMetadata } from "@/lib/seo"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { resolveLocale } from "@/i18n/routing"

export async function generateMetadata({ params }: MetaDataProp) {
  const { locale: requestedLocale } = await params
  const locale = resolveLocale(requestedLocale)
  const t = await getTranslations({ locale, namespace: "About" })
  return getMetadata({ title: t("title"), slug: "about" }, locale)
}

export default function About({ params }: MetaDataProp) {
  const { locale } = use(params)
  setRequestLocale(resolveLocale(locale))
  const t = useTranslations("About")
  const tTalks = useTranslations("Talks")
  return (
    <section className={pageStyles.section}>
      <LayoutWrapper>
        <div className={pageStyles.introimagecontainer}>
          <Image
            className={pageStyles.introimage}
            fill={true}
            src="/images/intro.jpg"
            alt=""
            priority
          />
        </div>
        <div className={pageStyles.pagetitlecontainer}>
          <h1 className={pageStyles.pagetitle}>{t("title")}</h1>
        </div>
        <p>{t("bio")}</p>
        <p>
          {t.rich("contact_me", {
            twitter: (chunks) => (
              <a href="https://twitter.com/bolonio" rel="noopener me">
                {chunks}
              </a>
            ),
            email: (chunks) => (
              <a href="mailto:adrian.bolonio@gmail.com" rel="me">
                {chunks}
              </a>
            ),
          })}
        </p>
        <p>
          {tTalks.rich("speaker_invitation", {
            email: (chunks) => (
              <a href="mailto:adrian.bolonio@gmail.com" rel="me">
                {chunks}
              </a>
            ),
          })}
        </p>
      </LayoutWrapper>
    </section>
  )
}
