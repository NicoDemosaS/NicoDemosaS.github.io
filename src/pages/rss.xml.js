import rss from '@astrojs/rss';
import { allPosts, slugOf } from '../lib/posts';
import { routes } from '../lib/i18n';

export async function GET(context) {
  const posts = (await allPosts()).filter((p) => p.data.lang === 'pt');
  return rss({
    title: 'Nicolas Brunismann',
    description: 'Notas sobre segurança ofensiva, redes e CTF',
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: routes('pt').post(slugOf(p)),
      categories: p.data.tags,
    })),
  });
}
