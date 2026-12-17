"use client"

import { useEffect } from "react"
import { useTranslations } from "next-intl"
import pageStyles from "@/app/[locale]/pages.module.css"
import styles from "@/app/[locale]/error.module.css"
import { LayoutWrapper } from "@/components/LayoutWrapper"
import { Link } from "@/i18n/routing"

type ErrorBoundaryProps = {
  // Next does not guarantee an Error instance here: a value thrown in a
  // client component is forwarded as-is. Keep it unknown and only log it.
  error: unknown
  // `retry` refreshes the router before clearing the boundary, so a failed
  // server render is actually re-fetched. `reset` alone would re-render the
  // same failed payload.
  retry: () => void
}

export default function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const t = useTranslations("ErrorBoundary")

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <section className={pageStyles.section}>
      <LayoutWrapper>
        <div className={pageStyles.pagetitlecontainer}>
          <h1 className={pageStyles.pagetitle}>{t("title")}</h1>
        </div>
        <p>{t("message")}</p>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.retrybutton}
            onClick={() => retry()}
          >
            {t("retry")}
          </button>
          <Link className={pageStyles.pagetitleall} href="/">
            {t("home")}
          </Link>
        </div>
      </LayoutWrapper>
    </section>
  )
}
