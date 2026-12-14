// UI-only model. This is not a proposed backend contract.
export type Locale = 'en' | 'fa';
export type Translation = {
  title: string; slug: string; excerpt: string; body: string;
  category: string; author: string; tags: string; cover: string; coverAlt: string;
  seoTitle: string; seoDescription: string; status: 'draft' | 'published';
  updatedAt: string;
};
export type DemoArticle = { id: string; translations: Partial<Record<Locale, Translation>> };
export function blankTranslation(): Translation {
  return { title:'', slug:'', excerpt:'', body:'', category:'', author:'', tags:'',
    cover:'', coverAlt:'', seoTitle:'', seoDescription:'', status:'draft', updatedAt:'' };
}
export function createDemoArticles(): DemoArticle[] {
  return [
    { id:'demo-design', translations:{
      en:{ ...blankTranslation(), title:'Designing with intention', slug:'designing-with-intention',
        excerpt:'A short demonstration of the editorial workflow.',
        body:'## Start with the purpose\nEvery design decision should serve a clear purpose.\n\n## Make the experience clear\n- Start with the reader.\n- Remove unnecessary distractions.\n\n**Example content only.**',
        category:'Design', author:'Demo author', tags:'Design, UX', cover:'/assets/images/journal/killed-idea.webp',
        coverAlt:'Example editorial cover', status:'published', updatedAt:'2026-12-01T12:00:00Z' },
      fa:{ ...blankTranslation(), title:'طراحی با هدف مشخص', slug:'طراحی-هدفمند',
        excerpt:'نمونه‌ای برای نمایش روند ویرایش مقاله.', body:'## از هدف شروع کنید\nهر تصمیم طراحی باید هدف روشنی داشته باشد.',
        category:'طراحی', updatedAt:'2026-12-01T12:00:00Z' }
    }},
    { id:'demo-seo', translations:{
      en:{ ...blankTranslation(), title:'A thoughtful approach to SEO', slug:'thoughtful-seo',
        excerpt:'An example draft for the editorial team.', body:'## Useful content\nWrite for the reader first.',
        category:'SEO', updatedAt:'2026-12-02T12:00:00Z' }
    }}
  ];
}
export function suggestSlug(title: string, locale: Locale) {
  const normalized=title.normalize('NFC').trim().toLowerCase();
  return (locale==='en' ? normalized.replace(/[^a-z0-9]+/g,'-') : normalized.replace(/[^\p{L}\p{M}\p{Nd}]+/gu,'-'))
    .replace(/^-+|-+$/g,'').slice(0,120).replace(/-+$/g,'');
}
export function validSlug(value:string, locale:Locale) {
  return value.length<=120 && (locale==='en' ? /^[a-z0-9]+(?:-[a-z0-9]+)*$/ : /^[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd}]*(?:-[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd}]*)*$/u).test(value);
}
