import type {NextConfig} from 'next'

import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin()

const nextConfig: NextConfig = {
  // Every destination carries its post's own locale. An unprefixed path is
  // sent through locale negotiation by the proxy, which falls back to `en`,
  // and a post is only served under its own locale - so an unprefixed
  // destination 404s for every reader whose negotiated locale is not the
  // post's own.
  async redirects() {
    return [
      {
        source: "/accesibilidad-github-actions",
        destination: "/es/blog/accesibilidad-github-actions",
        permanent: true,
      },
      {
        source: "/accessibility-github-actions",
        destination: "/en/blog/accessibility-github-actions",
        permanent: true,
      },
      {
        source: "/accesibilidad-con-storybook",
        destination: "/es/blog/accesibilidad-con-storybook",
        permanent: true,
      },
      {
        source: "/accessibility-with-storybook",
        destination: "/en/blog/accessibility-with-storybook",
        permanent: true,
      },
      {
        source: "/testing-web-accessibility-part-1",
        destination: "/en/blog/testing-web-accessibility-part-1",
        permanent: true,
      },
      {
        source: "/testing-web-accessibility-part-2",
        destination: "/en/blog/testing-web-accessibility-part-2",
        permanent: true,
      },
      {
        source: "/testing-web-accessibility-part-3",
        destination: "/en/blog/testing-web-accessibility-part-3",
        permanent: true,
      },
      {
        source: "/las-5-reglas-de-aria",
        destination: "/es/blog/las-5-reglas-de-aria",
        permanent: true,
      },
      {
        source: "/wcag-3-0",
        destination: "/es/blog/wcag-3-0",
        permanent: true,
      },
      {
        source: "/testeando-accesibilidad-web",
        destination: "/es/blog/testeando-accesibilidad-web",
        permanent: true,
      },
      {
        source: "/react-puxl-icons-es",
        destination: "/es/blog/react-puxl-iconos",
        permanent: true,
      },
      {
        source: "/react-puxl-icons",
        destination: "/en/blog/react-puxl-icons",
        permanent: true,
      },
    ]
  },
}

export default withNextIntl(nextConfig)
