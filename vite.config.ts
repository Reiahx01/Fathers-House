/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { CSP } from './csp';

/** Adds the strict Content-Security-Policy to the built HTML (not in dev). */
function contentSecurityPolicy(): Plugin {
  return {
    name: 'fh-content-security-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const tag = `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`;
        if (!html.includes('<meta charset="utf-8" />')) throw new Error('index.html must contain <meta charset="utf-8" />');
        return html.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    ${tag}`);
      },
    },
  };
}

export default defineConfig({
  // Relative base: the site works at https://<user>.github.io/<repo>/ or any other folder.
  base: './',
  plugins: [react(), contentSecurityPolicy()],
  build: {
    target: 'es2022',
    sourcemap: false,
    assetsInlineLimit: 0, // never inline assets as data: URLs
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
});
