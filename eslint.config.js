import js from '@eslint/js'
import ts from 'typescript-eslint'
import globals from 'globals'
export default ts.config(
  { ignores: ['dist', 'node_modules', 'test-results', 'playwright-report', '.local-tools', 'vendor'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  { files: ['src/**/*.{ts,tsx,js}'], languageOptions: { globals: globals.browser } },
  { files: ['*.{js,ts}', 'scripts/**/*.mjs', 'tests/**/*.ts'], languageOptions: { globals: globals.node } },
)
