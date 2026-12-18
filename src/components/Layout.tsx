import { Header } from "@/components/Header"
import { Inter_Tight } from "next/font/google"
import { ThemeProvider } from "next-themes"
import { NextIntlClientProvider, type Locale } from "next-intl"
import { getMessages } from "next-intl/server"
import { SkipToContent } from "@/components/SkipToContent"
import { Footer } from "@/components/Footer"
import { PostAlternatesProvider } from "@/components/PostAlternatesProvider"
import { getPostAlternates, getTagAlternates } from "@/lib/blog"
import styles from "./Layout.module.css"

const interLight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
})

export default async function Layout({
  children,
  locale,
}: {
  children: React.ReactNode
  locale: Locale
}) {
  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages()

  // The locale switcher lives in the header, above the page, so it cannot
  // read the current post or tag. It gets the whole locale's mapping instead.
  // Posts and tags both have paths that differ or do not exist across
  // locales; every other path is shared and is deliberately absent here.
  const pathAlternates = {
    ...getPostAlternates(locale),
    ...getTagAlternates(locale),
  }

  const scriptProps =
    typeof window === 'undefined' ? undefined : ({ type: 'application/json' } as const);

  return (
    <html
      lang={locale}
      className={interLight.className}
      suppressHydrationWarning
    >
      <body className={styles.body}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <PostAlternatesProvider value={pathAlternates}>
            <ThemeProvider scriptProps={scriptProps}>
              <SkipToContent />
              <Header />
              <main id="content" className={styles.main}>
                {children}
              </main>
              <Footer />
            </ThemeProvider>
          </PostAlternatesProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
