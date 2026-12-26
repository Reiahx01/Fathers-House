/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { cspFor } from './csp';

/** Adds the strict Content-Security-Policy to the built HTML (not in dev). */
function contentSecurityPolicy(csp: string): Plugin {
  return {
    name: 'fh-content-security-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const tag = `<meta http-equiv="Content-Security-Policy" content="${csp}" />`;
        if (!html.includes('<meta charset="utf-8" />')) throw new Error('index.html must contain <meta charset="utf-8" />');
        return html.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    ${tag}`);
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  // VITE_SUPABASE_URL (a GitHub Actions variable) adds exactly that origin to connect-src; unset, the CSP is unchanged.
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    // Relative base: the site works at https://<user>.github.io/<repo>/ or any other folder.
    base: './',
    plugins: [react(), contentSecurityPolicy(cspFor(env.VITE_SUPABASE_URL))],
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
  };
});
