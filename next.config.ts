import type {NextConfig} from 'next'

import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin()

// Report-only on purpose. The site emits inline scripts it cannot currently
// drop - next-themes writes the pre-paint theme script, and the App Router
// streams its RSC payload through inline `self.__next_f.push` calls - so an
// enforcing policy would need a per-request nonce before it could lose
// `'unsafe-inline'`. Until then this records violations without breaking the
// page. Every source below was read off the rendered HTML, not assumed:
// `next/font` self-hosts Inter Tight into `/_next/static/media`, so no Google
// Fonts origin is needed, and the one cross-origin request the site makes is
// the LibreCounter pixel in the footer.
const contentSecurityPolicy = [
  "default-src 'self'",
  // Blocks an injected <base> from re-pointing every relative URL.
  "base-uri 'self'",
  "object-src 'none'",
  // No form on the site; stops an injected one from posting elsewhere.
  "form-action 'self'",
  // Nothing on the site frames anything, and nothing may frame it.
  "frame-src 'none'",
  "frame-ancestors 'none'",
  // Every <script src> on the site points at /_next/static. 'unsafe-inline'
  // covers the inline scripts described above and is the one concession here.
  "script-src 'self' 'unsafe-inline'",
  // Stylesheets are external files; the page emits no inline <style> block.
  "style-src 'self'",
  // ...but it does render style= attributes, which style-src alone would block.
  "style-src-attr 'unsafe-inline'",
  // Local files under /images and /_next/image, plus the LibreCounter SVG the
  // footer loads on every page - that image request *is* the analytics hit, so
  // dropping the origin here would silently kill the site's stats.
  "img-src 'self' data: https://librecounter.org",
  "font-src 'self'",
  // Client navigation re-fetches RSC payloads from this origin only.
  "connect-src 'self'",
].join("; ")

const securityHeaders = [
  {
    // Two years, the floor for preload eligibility. `preload` itself is
    // deliberately absent: it is close to irreversible and belongs to the
    // domain owner, not to a config default. Netlify already sends a one-year
    // max-age, so this only widens what is there.
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  {
    // Stops a browser second-guessing Content-Type - the feed, sitemap and
    // robots routes all set theirs explicitly.
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    // Full path to this origin, bare origin to other sites, nothing on an
    // HTTPS->HTTP downgrade. Keeps post paths private while still giving the
    // conference and company sites linked from here their referral credit.
    // This is only the document default: the footer's LibreCounter image sets
    // referrerPolicy="unsafe-url" on the element, which still wins, so the
    // counter keeps receiving the full URL it needs.
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    // The real clickjacking defence today: `frame-ancestors` above is inert
    // while the policy is report-only, so this header is what actually denies
    // framing. Keep it even after the CSP is enforced - it costs nothing.
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    // A blog that reads markdown and toggles a theme needs none of these.
    // Listed explicitly rather than relying on defaults, so a future embed has
    // to opt in on purpose. `browsing-topics` opts out of the Topics API.
    key: "Permissions-Policy",
    value: [
      "accelerometer=()",
      "autoplay=()",
      "browsing-topics=()",
      "camera=()",
      "display-capture=()",
      "encrypted-media=()",
      "fullscreen=()",
      "geolocation=()",
      "gyroscope=()",
      "magnetometer=()",
      "microphone=()",
      "midi=()",
      "payment=()",
      "usb=()",
      "xr-spatial-tracking=()",
    ].join(", "),
  },
  {
    key: "Content-Security-Policy-Report-Only",
    value: contentSecurityPolicy,
  },
]

const nextConfig: NextConfig = {
  // `x-powered-by: Next.js` tells an attacker the stack for free.
  poweredByHeader: false,

  // Netlify serves /_next/static straight off its CDN, bypassing the Next
  // server, so these reach every HTML document and route handler but not the
  // immutable build assets - which is where they matter.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ]
  },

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
