import { Link, useSearchParams } from 'react-router-dom';
import { useLocale, useT } from '../app';
import { sb } from '../supabase';
import { fmtDate, must, pick, publicUrl, useAsync } from '../lib';
import { Banner, Err, Loading } from './shared';

/** Blog sections: the key is stored in blog_posts.category. */
export const CATEGORIES = [
  { key: 'turkmenistan', banner: 'bg-city.jpg' },
  { key: 'culture', banner: 'bg-reading.jpg' },
  { key: 'medicine', banner: 'med-care.jpg' },
] as const;

export default function Blog() {
  const locale = useLocale();
  const t = useT();
  const [params, setParams] = useSearchParams();
  const cat = CATEGORIES.find((c) => c.key === params.get('cat'));
  const q = useAsync(async () => {
    let query = sb.from('blog_posts')
      .select('id,slug,category,cover_path,published_at,created_at,blog_post_translations(locale,title,body)')
      .eq('status', 'published');
    if (cat) query = query.eq('category', cat.key);
    return must(await query.order('published_at', { ascending: false, nullsFirst: false }));
  }, [cat?.key]);

  return (
    <>
      <Banner image={cat?.banner ?? 'bg-city.jpg'} title={cat ? t(`blog.cat.${cat.key}`) : t('nav.blog')} />
      <nav className="tabs cats">
        <button className={!cat ? 'tab on' : 'tab'} onClick={() => setParams({})}>{t('blog.cat.all')}</button>
        {CATEGORIES.map((c) => (
          <button key={c.key} className={cat?.key === c.key ? 'tab on' : 'tab'} onClick={() => setParams({ cat: c.key })}>
            {t(`blog.cat.${c.key}`)}
          </button>
        ))}
      </nav>
      {q.loading && !q.data ? <Loading /> : q.error ? <Err msg={q.error} /> : !q.data!.length ? <p className="muted">{t('blog.empty')}</p> : (
        <div className="posts">
          {q.data!.map((p) => {
            const tr = pick(p.blog_post_translations, locale);
            const img = publicUrl('blog-images', p.cover_path);
            const text = (tr?.body ?? '').replace(/^## .*$/gm, '').replace(/^!\[.*$/gm, '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
            return (
              <Link key={p.id} to={`/${locale}/blog/${p.slug}`} className="post-card">
                {img && <img src={img} alt="" className="post-img" loading="lazy" />}
                <div className="muted small">{t(`blog.cat.${p.category}`)} · {fmtDate(p.published_at ?? p.created_at, locale)}</div>
                <h3>{tr?.title ?? p.slug}</h3>
                <p className="muted">{text.slice(0, 220)}{text.length > 220 ? '…' : ''}</p>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
