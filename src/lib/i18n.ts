export type Lang = 'pt' | 'en';

export const t = {
  pt: {
    tagline: 'Segurança ofensiva, redes e CTF, do jeito que eu aprendi.',
    issue: 'Edição',
    coverStory: 'Matéria de capa',
    contents: 'Posts',
    readMore: 'Ler a edição',
    minRead: 'min de leitura',
    tags: 'Tags',
    allTags: 'Todas as tags',
    about: 'Sobre',
    projects: 'Projetos',
    search: 'Busca',
    searchPlaceholder: 'procure por título, tag ou assunto...',
    noResults: 'Nada por aqui. Tenta outra palavra.',
    postsTagged: 'Posts com a tag',
    backHome: 'Todos os posts',
    readIn: 'Read in English',
    onlyPt: 'só em PT',
    onlyEn: 'só em EN',
    published: '',
    rss: 'RSS',
    whoami: 'whoami',
    home: 'Posts',
  },
  en: {
    tagline: 'Offensive security, networking and CTF, the way I learned them.',
    issue: 'Issue',
    coverStory: 'Cover story',
    contents: 'Posts',
    readMore: 'Read the issue',
    minRead: 'min read',
    tags: 'Tags',
    allTags: 'All tags',
    about: 'About',
    projects: 'Projects',
    search: 'Search',
    searchPlaceholder: 'search by title, tag or topic...',
    noResults: 'Nothing here. Try another word.',
    postsTagged: 'Posts tagged',
    backHome: 'All posts',
    readIn: 'Ler em português',
    onlyPt: 'PT only',
    onlyEn: 'EN only',
    published: '',
    rss: 'RSS',
    whoami: 'whoami',
    home: 'Posts',
  },
} as const;

export const base = (lang: Lang) => (lang === 'pt' ? '' : '/en');

export const routes = (lang: Lang) => ({
  home: lang === 'pt' ? '/' : '/en/',
  about: lang === 'pt' ? '/sobre/' : '/en/about/',
  projects: lang === 'pt' ? '/projetos/' : '/en/projects/',
  search: lang === 'pt' ? '/busca/' : '/en/search/',
  tags: lang === 'pt' ? '/tags/' : '/en/tags/',
  tag: (tag: string) => `${base(lang)}/tags/${tag}/`,
  post: (slug: string) => `${base(lang)}/posts/${slug}/`,
  rss: `${base(lang)}/rss.xml`,
});

const MONTHS = {
  pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
export const fmtDate = (d: Date, lang: Lang) =>
  `${d.getUTCDate()} ${MONTHS[lang][d.getUTCMonth()]} ${d.getUTCFullYear()}`;

