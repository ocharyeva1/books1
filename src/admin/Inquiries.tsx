import { a, dateLocale } from './i18n';
import { sb } from '../supabase';
import { must, pick, useAsync } from '../lib';
import { Err, Loading } from '../pages/shared';

export default function Inquiries() {
  const q = useAsync(async () => must(await sb.from('inquiries')
    .select('id,name,email,message,locale,status,created_at,books(slug,book_translations(locale,title))')
    .order('created_at', { ascending: false }).limit(200)), []);
  const toggle = async (id: string, status: string) => {
    await sb.from('inquiries').update({ status: status === 'new' ? 'handled' : 'new' }).eq('id', id);
    q.reload();
  };
  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  type Row = { id: string; name: string; email: string; message: string; locale: string; status: string; created_at: string;
    books: { slug: string; book_translations: { locale: string; title: string }[] } | null };
  const rows = q.data as unknown as Row[];
  return (
    <>
      <h1>{a('Сообщения')}</h1>
      {!rows.length && <p className="muted">{a('Сообщений пока нет.')}</p>}
      <div className="list">
        {rows.map((r) => (
          <div key={r.id} className={r.status === 'new' ? 'item new' : 'item'}>
            <div className="item-head">
              <b>{r.name}</b> <a href={`mailto:${r.email}`}>{r.email}</a>
              <span className="muted small"> · {new Date(r.created_at).toLocaleString(dateLocale())} · {r.locale}</span>
              {r.books && <span className="tag">{pick(r.books.book_translations, 'ru')?.title ?? r.books.slug}</span>}
            </div>
            <p className="pre">{r.message}</p>
            <button className="btn small ghost" onClick={() => toggle(r.id, r.status)}>
              {r.status === 'new' ? a('Отметить обработанным') : a('Вернуть в новые')}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
