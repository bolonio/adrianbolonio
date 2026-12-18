import { routing } from "@/i18n/routing"
import messages from "./messages/en.json"

declare module "next-intl" {
  // Use type safe locales and message keys with `next-intl`
  interface AppConfig {
    Locale: (typeof routing.locales)[number]
    Messages: typeof messages
  }
}
