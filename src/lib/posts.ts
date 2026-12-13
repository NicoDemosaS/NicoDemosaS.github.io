import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';

export type Post = CollectionEntry<'posts'>;

// slug sem a pasta de idioma: "pt/lab-wifi" -> "lab-wifi"
export const slugOf = (p: Post) => p.id.split('/').slice(1).join('/') || p.id;

export async function allPosts() {
  const posts = await getCollection('posts', (p) => !p.data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

// Posts pra mostrar numa língua: os da língua + os que só existem na outra (marcados)
export async function postsFor(lang: Lang) {
  const posts = await allPosts();
  const own = posts.filter((p) => p.data.lang === lang);
  const ownKeys = new Set(own.map((p) => p.data.translationKey).filter(Boolean));
  const others = posts.filter(
    (p) => p.data.lang !== lang && !(p.data.translationKey && ownKeys.has(p.data.translationKey)),
  );
  return [...own, ...others].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function translationOf(post: Post) {
  if (!post.data.translationKey) return undefined;
  const posts = await allPosts();
  return posts.find((p) => p.data.translationKey === post.data.translationKey && p.data.lang !== post.data.lang);
}

export const readingTime = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 200));
