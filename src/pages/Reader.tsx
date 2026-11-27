import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth, useLocale, useT } from '../app';
import { sb } from '../supabase';
import { must, pick, useAsync } from '../lib';
import { BOOK_SELECT, Err, Loading, Text, type BookRow } from './shared';
import { type Chapter } from './chapters';

export default function Reader() {
  const { slug = '', chapterId = '' } = useParams();
  const locale = useLocale();
  const t = useT();
  const { user, ready } = useAuth();

  const q = useAsync(async () => {
    const book = must(await sb.from('books').select(BOOK_SELECT).eq('slug', slug).maybeSingle()) as BookRow | null;
    if (!book) return null;
    const chapter = must(await sb.from('chapters').select('id,locale,ord,title,is_free_excerpt').eq('id', chapterId).maybeSingle()) as Chapter | null;
    if (!chapter) return null;
    const siblings = must(await sb.from('chapters').select('id,ord,title').eq('book_id', book.id).eq('locale', chapter.locale).order('ord')) as Chapter[];
    // RLS returns no row when the reader has no access to this chapter
    const content = (await sb.from('chapter_contents').select('content').eq('chapter_id', chapterId).maybeSingle()).data?.content as string | undefined;
    let position = 0;
    if (user && content !== undefined) {
      position = (await sb.from('reading_progress').select('position').eq('chapter_id', chapterId).maybeSingle()).data?.position ?? 0;
    }
    return { book, chapter, siblings, content, position };
  }, [slug, chapterId, user?.id, ready]);

  // restore and save reading position (per mille of the page height)
  const restored = useRef('');
  useEffect(() => {
    const d = q.data;
    if (!d || d.content === undefined) return;
    if (restored.current !== chapterId) {
      restored.current = chapterId;
      requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo(0, d.position > 0 ? (d.position / 1000) * h : 0);
      });
    }
    if (!user) return;
    let timer: number | undefined;
    const save = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const position = h > 0 ? Math.round((window.scrollY / h) * 1000) : 0;
      sb.from('reading_progress').upsert({ user_id: user.id, chapter_id: chapterId, position, updated_at: new Date().toISOString() }).then(() => {});
    };
    const onScroll = () => { clearTimeout(timer); timer = window.setTimeout(save, 1500); };
    window.addEventListener('scroll', onScroll, { passive: true });
    timer = window.setTimeout(save, 2000); // after the position is restored
    return () => { window.removeEventListener('scroll', onScroll); clearTimeout(timer); };
  }, [q.data, user?.id, chapterId]);

  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  if (!q.data) return <p className="muted">404</p>;
  const { book, chapter, siblings, content } = q.data;
  const i = siblings.findIndex((c) => c.id === chapter.id);
  const prev = siblings[i - 1], next = siblings[i + 1];
  const base = `/${locale}/books/${book.slug}`;
  const title = pick(book.book_translations, locale)?.title ?? book.slug;

  return (
    <article className="reader">
      <p className="muted small"><Link to={base}>{title}</Link></p>
      <h1>{chapter.title}</h1>
      {content === undefined ? (
        <div className="notice">
          <p>{t('reader.locked')}</p>
          {!user && <Link className="btn" to={`/${locale}/login`}>{t('nav.login')}</Link>}{' '}
          <Link className="btn ghost" to={`/${locale}/contact?book=${encodeURIComponent(book.slug)}`}>{t('books.request')}</Link>
        </div>
      ) : <div className="prose reading"><Text text={content} /></div>}
      <nav className="pager">
        {prev ? <Link to={`${base}/read/${prev.id}`}>{t('reader.prev')}</Link> : <span />}
        <Link to={base}>{t('reader.toc')}</Link>
        {next ? <Link to={`${base}/read/${next.id}`}>{t('reader.next')}</Link> : <span />}
      </nav>
    </article>
  );
}
