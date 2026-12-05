// Lint rules: TypeScript, React hooks, accessibility (jsx-a11y) and this project's safety bans.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import globals from 'globals';

const noHtmlStrings = 'No HTML strings: render text as React children (see AGENTS.md).';

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/', 'coverage/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  jsxA11y.flatConfigs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']", message: noHtmlStrings },
        { selector: 'MemberExpression[property.name=/^(innerHTML|outerHTML)$/]', message: noHtmlStrings },
        { selector: "CallExpression[callee.property.name='insertAdjacentHTML']", message: noHtmlStrings },
        { selector: "MemberExpression[object.name='document'][property.name=/^(write|writeln)$/]", message: noHtmlStrings },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'localStorage', message: 'Use src/core/storage.ts so data stays namespaced and validated.' },
        { name: 'sessionStorage', message: 'Use src/core/storage.ts.' },
        { name: 'fetch', message: 'The site makes no network requests; content is bundled at build time.' },
      ],
    },
  },
  {
    files: ['tests/**', 'scripts/**', 'vite.config.ts', 'csp.ts', 'eslint.config.js'],
    languageOptions: { globals: { ...globals.node } },
  },
);
