import { Link } from 'react-router-dom';
import { useLocale, useT } from '../app';
import { sb } from '../supabase';
import { fmtDate, must, pick, publicUrl, useAsync } from '../lib';
import { Banner, Err, Loading } from './shared';

export default function Blog() {
  const locale = useLocale();
  const t = useT();
  const q = useAsync(async () => must(await sb.from('blog_posts')
    .select('id,slug,cover_path,published_at,created_at,blog_post_translations(locale,title,body)')
    .eq('status', 'published').order('published_at', { ascending: false, nullsFirst: false })), []);
  return (
    <>
      <Banner image="bg-city.jpg" title={t('nav.blog')} />
      {q.loading ? <Loading /> : q.error ? <Err msg={q.error} /> : !q.data!.length ? <p className="muted">{t('blog.empty')}</p> : (
        <div className="posts">
          {q.data!.map((p) => {
            const tr = pick(p.blog_post_translations, locale);
            const img = publicUrl('blog-images', p.cover_path);
            return (
              <Link key={p.id} to={`/${locale}/blog/${p.slug}`} className="post-card">
                {img && <img src={img} alt="" className="post-img" loading="lazy" />}
                <div className="muted small">{fmtDate(p.published_at ?? p.created_at, locale)}</div>
                <h3>{tr?.title ?? p.slug}</h3>
                <p className="muted">{(tr?.body ?? '').replace(/^## .*$/gm, '').trim().slice(0, 220)}{(tr?.body?.length ?? 0) > 220 ? '…' : ''}</p>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
