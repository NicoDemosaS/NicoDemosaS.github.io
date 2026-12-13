import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    lang: z.enum(['pt', 'en']),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),       // imagem de capa em public/ (ex.: /covers/lab-wifi.png)
    translationKey: z.string().optional(), // mesmo valor no post PT e EN = são tradução um do outro
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
