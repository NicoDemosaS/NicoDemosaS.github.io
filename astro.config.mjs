// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Site publicado no GitHub Pages (repo NicoDemosaS.github.io)
export default defineConfig({
  site: 'https://nicodemosas.github.io',
  integrations: [sitemap()],
  markdown: {
    shikiConfig: { theme: 'github-dark', wrap: false },
  },
});
