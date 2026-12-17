import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
  {
    // Open Graph images are rendered by Satori (via ImageResponse from next/og)
    // into a static PNG. Satori does not support next/image and there is no LCP
    // to optimise, so a raw <img> is the only form that works here.
    files: ['src/components/OGImageTemplate.tsx', 'src/app/**/opengraph-image.tsx'],
    rules: {
      '@next/next/no-img-element': 'off',
    },
  },
])

export default eslintConfig
