import { Link } from 'react-router-dom';
import { useLocale, useT } from '../app';
import { sb } from '../supabase';
import { fmtDate, must, pick, publicUrl, useAsync } from '../lib';
import { BOOK_SELECT, Banner, BookCard, Err, Loading, type BookRow } from './shared';

export default function Home() {
  const locale = useLocale();
  const t = useT();
  const q = useAsync(async () => {
    const [books, posts, author, bio] = await Promise.all([
      sb.from('books').select(BOOK_SELECT).eq('status', 'published').order('sort_order').limit(8),
      sb.from('blog_posts').select('id,slug,cover_path,published_at,blog_post_translations(locale,title,body)')
        .eq('status', 'published').order('published_at', { ascending: false }).limit(3),
      sb.from('author_profile').select('photo_path').maybeSingle(),
      sb.from('author_translations').select('locale,biography'),
    ]);
    return { books: must(books) as BookRow[], posts: must(posts), photo: author.data?.photo_path, bio: bio.data ?? [] };
  }, []);
  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  const d = q.data!;
  const bio = pick(d.bio, locale)?.biography ?? '';
  const photo = publicUrl('author', d.photo);

  const brand = t('site.name') === 'site.name' ? t('site.defaultName') : t('site.name');
  return (
    <>
      <Banner image="bg-reading.jpg" title={brand} subtitle={t('home.tagline')}>
        <Link to={`/${locale}/books`} className="btn">{t('nav.books')}</Link>
      </Banner>
      {(bio || photo) && (
        <section className="hero">
          {photo && <img src={photo} alt="" className="hero-photo" />}
          <div>
            <p className="lead">{bio.split(/\n\s*\n/)[0]}</p>
            <Link to={`/${locale}/about`} className="link">{t('nav.about')} →</Link>
          </div>
        </section>
      )}
      <section>
        <div className="sec-head"><h2>{t('home.books')}</h2><Link to={`/${locale}/books`}>{t('home.allBooks')} →</Link></div>
        {d.books.length ? <div className="grid">{d.books.map((b) => <BookCard key={b.id} book={b} />)}</div> : <p className="muted">{t('books.empty')}</p>}
      </section>
      {d.posts.length > 0 && (
        <section>
          <div className="sec-head"><h2>{t('home.posts')}</h2><Link to={`/${locale}/blog`}>{t('home.allPosts')} →</Link></div>
          <div className="posts">
            {d.posts.map((p) => {
              const tr = pick(p.blog_post_translations, locale);
              return (
                <Link key={p.id} to={`/${locale}/blog/${p.slug}`} className="post-card">
                  <div className="muted small">{fmtDate(p.published_at, locale)}</div>
                  <h3>{tr?.title ?? p.slug}</h3>
                  <p className="muted">{(tr?.body ?? '').replace(/^## .*$/gm, '').replace(/^!\[.*$/gm, '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim().slice(0, 180)}{(tr?.body?.length ?? 0) > 180 ? '…' : ''}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
