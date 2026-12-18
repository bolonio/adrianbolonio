import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypeScript from 'eslint-config-next/typescript'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
  {
    // `node` is pulled out of the props of a react-markdown component
    // override purely so it is not spread onto the DOM element. Allow a
    // leading underscore to mark that kind of deliberately discarded binding.
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // global-error.tsx replaces the root layout when the layout tree itself
    // has failed. A plain <a> is deliberate there: it forces a full document
    // load, while next/link would navigate through the same client router
    // that may be part of the failure.
    files: ['src/app/global-error.tsx'],
    rules: {
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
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
