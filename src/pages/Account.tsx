import { Navigate } from 'react-router-dom';
import { useAuth, useLocale, useT } from '../app';
import { sb } from '../supabase';
import { must, useAsync } from '../lib';
import { BOOK_SELECT, BookCard, Loading, type BookRow } from './shared';

export default function Account() {
  const locale = useLocale();
  const t = useT();
  const { user, ready } = useAuth();
  const q = useAsync(async () => {
    if (!user) return [];
    const rows = must(await sb.from('book_access').select(`book_id, books(${BOOK_SELECT})`).eq('user_id', user.id)) as unknown as { books: BookRow | null }[];
    return rows.map((r) => r.books).filter(Boolean) as BookRow[];
  }, [user?.id]);
  if (!ready) return <Loading />;
  if (!user) return <Navigate to={`/${locale}/login`} replace />;
  return (
    <>
      <h1>{t('account.title')}</h1>
      <p className="muted">{user.email} · <button className="linkbtn" onClick={() => sb.auth.signOut()}>{t('nav.logout')}</button></p>
      <h2>{t('account.myBooks')}</h2>
      {q.loading ? <Loading /> : q.data!.length ? <div className="grid">{q.data!.map((b) => <BookCard key={b.id} book={b} />)}</div> : <p className="muted">{t('account.none')}</p>}
    </>
  );
}
