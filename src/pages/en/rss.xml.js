import rss from '@astrojs/rss';
import { allPosts, slugOf } from '../../lib/posts';
import { routes } from '../../lib/i18n';

export async function GET(context) {
  const posts = (await allPosts()).filter((p) => p.data.lang === 'en');
  return rss({
    title: 'Nicolas Brunismann',
    description: 'Notes on offensive security, networking and CTF',
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: routes('en').post(slugOf(p)),
      categories: p.data.tags,
    })),
  });
}
