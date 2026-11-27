import { Link, useParams } from 'react-router-dom';
import { useAuth, useLocale, useT } from '../app';
import { sb } from '../supabase';
import { must, pick, useAsync } from '../lib';
import { localeNames, type Locale } from '../i18n';
import { BOOK_SELECT, Cover, Err, Loading, Text, type BookRow } from './shared';
import { loadChapters } from './chapters';

export default function Book() {
  const { slug = '' } = useParams();
  const locale = useLocale();
  const t = useT();
  const { user, ready } = useAuth();

  const q = useAsync(async () => {
    const book = must(await sb.from('books').select(BOOK_SELECT).eq('slug', slug).maybeSingle()) as BookRow | null;
    if (!book) return null;
    const { chapters, chaptersLocale } = await loadChapters(book.id, locale);
    let access = false;
    let lastChapter: string | null = null;
    if (user) {
      access = user.isAdmin || !!(await sb.from('book_access').select('id').eq('book_id', book.id).eq('user_id', user.id).maybeSingle()).data;
      const ids = chapters.map((c) => c.id);
      if (ids.length) {
        const { data } = await sb.from('reading_progress').select('chapter_id').in('chapter_id', ids).order('updated_at', { ascending: false }).limit(1);
        lastChapter = data?.[0]?.chapter_id ?? null;
      }
    }
    return { book, chapters, chaptersLocale, access, lastChapter };
  }, [slug, locale, user?.id, ready]);

  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  if (!q.data) return <p className="muted">404</p>;
  const { book, chapters, chaptersLocale, access, lastChapter } = q.data;
  const tr = pick(book.book_translations, locale);
  const title = tr?.title ?? book.slug;
  const read = (id: string) => `/${locale}/books/${book.slug}/read/${id}`;

  return (
    <article className="book">
      <div className="book-side"><Cover path={book.cover_path} title={title} /></div>
      <div className="book-main">
        <h1>{title}</h1>
        {tr?.author_name && <p className="muted">{tr.author_name}</p>}
        {tr?.description && <div className="prose"><Text text={tr.description} /></div>}

        <div className="notice">
          {access ? t('books.hasAccess') : (
            <>
              <p>{t('books.noAccess')}</p>
              {!user && <p className="muted small">{t('books.loginToRead')} <Link to={`/${locale}/login`}>{t('nav.login')}</Link></p>}
              <Link className="btn" to={`/${locale}/contact?book=${encodeURIComponent(book.slug)}`}>{t('books.request')}</Link>
            </>
          )}
          {lastChapter && <p><Link className="btn" to={read(lastChapter)}>{t('books.continue')}</Link></p>}
        </div>

        <h2>{t('books.chapters')}</h2>
        {chaptersLocale && chaptersLocale !== locale && <p className="muted small">{localeNames[chaptersLocale as Locale]}</p>}
        {chapters.length ? (
          <ol className="toc">
            {chapters.map((c) => (
              <li key={c.id}>
                {c.is_free_excerpt || access ? <Link to={read(c.id)}>{c.title}</Link> : <span className="muted">{c.title}</span>}
                <span className={c.is_free_excerpt ? 'tag free' : 'tag'}>{c.is_free_excerpt ? t('books.free') : access ? '' : '🔒'}</span>
              </li>
            ))}
          </ol>
        ) : <p className="muted">{t('books.noChapters')}</p>}
      </div>
    </article>
  );
}
