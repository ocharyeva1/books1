import { useT } from '../app';
import { sb } from '../supabase';
import { must, useAsync } from '../lib';
import { BOOK_SELECT, Banner, BookCard, Err, Loading, type BookRow } from './shared';

export default function Books() {
  const t = useT();
  const q = useAsync(async () => must(await sb.from('books').select(BOOK_SELECT).eq('status', 'published').order('sort_order')) as BookRow[], []);
  return (
    <>
      <Banner image="bg-history.jpg" title={t('nav.books')} />
      {q.loading ? <Loading /> : q.error ? <Err msg={q.error} /> :
        q.data!.length ? <div className="grid">{q.data!.map((b) => <BookCard key={b.id} book={b} />)}</div> : <p className="muted">{t('books.empty')}</p>}
    </>
  );
}
