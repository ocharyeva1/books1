import { Link, useParams } from 'react-router-dom';
import { useLocale, useT } from '../app';
import { sb } from '../supabase';
import { fmtDate, must, pick, publicUrl, useAsync } from '../lib';
import { Err, Loading, Text } from './shared';

type PostRow = { id: string; slug: string; category: string; cover_path: string | null; published_at: string | null; created_at: string;
  blog_post_translations: { locale: string; title: string; body: string }[] };

export default function Post() {
  const { slug = '' } = useParams();
  const locale = useLocale();
  const t = useT();
  const q = useAsync(async () => must(await sb.from('blog_posts')
    .select('id,slug,category,cover_path,published_at,created_at,blog_post_translations(locale,title,body)').eq('slug', slug).maybeSingle()) as PostRow | null, [slug]);
  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  if (!q.data) return <p className="muted">404</p>;
  const p = q.data;
  const tr = pick(p.blog_post_translations, locale);
  const img = publicUrl('blog-images', p.cover_path);
  return (
    <article className="reader">
      <p className="muted small"><Link to={`/${locale}/blog`}>{t('nav.blog')}</Link> · <Link to={`/${locale}/blog?cat=${p.category}`}>{t(`blog.cat.${p.category}`)}</Link> · {fmtDate(p.published_at ?? p.created_at, locale)}</p>
      <h1>{tr?.title ?? p.slug}</h1>
      {img && <img src={img} alt="" className="post-hero" />}
      <div className="prose"><Text text={tr?.body ?? ''} /></div>
      {p.category === 'medicine' && <p className="notice small">{t('blog.medNote')}</p>}
      <p className="byline">{t('blog.author')}: <Link to={`/${locale}/about`}>{t('site.name') === 'site.name' ? 'Nur Hanym' : t('site.name')}</Link> · {fmtDate(p.published_at ?? p.created_at, locale)}</p>
    </article>
  );
}
