import { getRequestConfig } from "next-intl/server"
import { resolveLocale } from "./routing"

export default getRequestConfig(async ({ requestLocale }) => {
  // This typically corresponds to the `[locale]` segment
  const requested = await requestLocale

  // Ensure that a valid locale is used
  const locale = resolveLocale(requested)

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  }
})
