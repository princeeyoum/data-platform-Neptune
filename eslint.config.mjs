/**
 * ESLint : règles JavaScript recommandées, React (JSX moderne, sans `import React`),
 * règles des hooks, puis Prettier pour la mise en forme.
 */
import js from '@eslint/js'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import prettierRecommended from 'eslint-plugin-prettier/recommended'
import globals from 'globals'

export default [
  { ignores: ['build/**'] },
  { settings: { react: { version: 'detect' } } },
  js.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  reactHooks.configs.flat.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: { ...globals.browser },
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      // Composants internes et peu nombreux : pas de PropTypes
      'react/prop-types': 'off',
    },
  },
  {
    // Worker Cloudflare : API web standard (fetch, crypto…), sans DOM
    files: ['worker/**/*.js'],
    languageOptions: { globals: { ...globals.serviceworker }, sourceType: 'module' },
  },
  {
    files: ['*.{js,mjs,cjs}'],
    languageOptions: { globals: { ...globals.node } },
  },
  prettierRecommended,
]
