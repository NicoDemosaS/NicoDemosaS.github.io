import { allPosts, slugOf } from '../lib/posts';
import { routes } from '../lib/i18n';

export async function GET() {
  const posts = await allPosts();
  const data = posts.map((p) => ({
    title: p.data.title,
    description: p.data.description,
    tags: p.data.tags,
    lang: p.data.lang,
    key: p.data.translationKey ?? null,
    url: routes(p.data.lang).post(slugOf(p)),
    text: (p.body ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/[#>*_`\[\]()-]/g, ' ').replace(/\s+/g, ' ').slice(0, 4000),
  }));
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
}
