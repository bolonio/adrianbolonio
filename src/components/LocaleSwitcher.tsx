"use client"

import { useLocale, useTranslations } from "next-intl"
import Image from "next/image"
import { useTransition } from "react"
import { useRouter, usePathname } from "@/navigation"
import styles from "./LocaleSwitcher.module.css"
import { getLanguageFlag, getNextLanguage } from "@/lib/langs"

import { usePostAlternates } from "@/components/PostAlternatesProvider"

export default function LocaleSwitcher() {
  const t = useTranslations("Languages")
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const locale = useLocale()
  const pathname = usePathname()
  const postAlternates = usePostAlternates()
  const newLanguage = getNextLanguage(locale)

  // Blog posts are translated under a different slug, so the same path does
  // not exist in the other locale. `undefined` means this is not a post and
  // the path is shared across locales; `null` means the post has no
  // translation, so the reader goes to the other locale's blog index.
  const alternate = postAlternates[pathname]
  const target = alternate === undefined ? pathname : (alternate ?? "/blog")

  const changeLanguage = () => {
    startTransition(() => {
      router.push(target, { locale: newLanguage.id })
    })
  }

  return (
    <button
      className={styles.localewitcherbutton}
      aria-label={t("change_language", { languageName: newLanguage.name })}
      onClick={changeLanguage}
      aria-disabled={isPending}
    >
      <Image
        src={getLanguageFlag(newLanguage.id)}
        width="30"
        height="30"
        alt={t("flag_alt", { languageFlag: newLanguage.flag })}
        aria-hidden="true"
      />
    </button>
  )
}
