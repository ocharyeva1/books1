import { a, dateLocale } from './i18n';
import { useState } from 'react';
import { sb } from '../supabase';
import { must, pick, useAsync } from '../lib';
import { BOOK_SELECT, Err, Loading, type BookRow } from '../pages/shared';
import { check, useSaver } from './ui';

type Row = { id: string; source: string; granted_at: string; profiles: { email: string } | null; books: BookRow | null };

export default function AccessAdmin() {
  const [email, setEmail] = useState('');
  const [bookId, setBookId] = useState('');
  const s = useSaver();
  const q = useAsync(async () => {
    const [books, rows] = await Promise.all([
      sb.from('books').select(BOOK_SELECT).order('sort_order'),
      sb.from('book_access').select(`id,source,granted_at,profiles(email),books(${BOOK_SELECT})`).order('granted_at', { ascending: false }),
    ]);
    return { books: must(books) as BookRow[], rows: must(rows) as unknown as Row[] };
  }, []);

  const grant = () => s.run(async () => {
    const e = email.trim().toLowerCase();
    if (!e || !bookId) throw new Error(a('Укажите email и книгу'));
    const user = check(await sb.from('profiles').select('id').ilike('email', e).maybeSingle());
    if (!user) throw new Error(a('Такой пользователь не найден. Сначала читатель должен зарегистрироваться на сайте.'));
    check(await sb.from('book_access').upsert({ user_id: user.id, book_id: bookId, source: 'manual' }, { onConflict: 'user_id,book_id' }));
    setEmail(''); q.reload();
  }, a('Доступ выдан'));
  const revoke = (r: Row) => confirm(a('Забрать доступ у {0}?', r.profiles?.email ?? '')) &&
    s.run(async () => { check(await sb.from('book_access').delete().eq('id', r.id)); q.reload(); }, a('Доступ снят'));

  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  const title = (b: BookRow | null) => (b ? pick(b.book_translations, 'ru')?.title ?? b.slug : '—');
  return (
    <>
      <h1>{a('Доступ к книгам')}</h1>
      <p className="muted">{a('Читатель регистрируется на сайте, затем вы выдаёте ему доступ к книге по его email.')}</p>
      <div className="row">
        <input type="email" placeholder={a('email читателя')} value={email} onChange={(e) => setEmail(e.target.value)} />
        <select value={bookId} onChange={(e) => setBookId(e.target.value)}>
          <option value="">{a('— книга —')}</option>
          {q.data!.books.map((b) => <option key={b.id} value={b.id}>{title(b)}</option>)}
        </select>
        <button className="btn" disabled={s.busy} onClick={grant}>{a('Выдать доступ')}</button> {s.view}
      </div>
      <table className="table">
        <thead><tr><th>{a('Читатель')}</th><th>{a('Книга')}</th><th>{a('Когда')}</th><th /></tr></thead>
        <tbody>
          {q.data!.rows.map((r) => (
            <tr key={r.id}>
              <td>{r.profiles?.email}</td><td>{title(r.books)}</td>
              <td className="muted small">{new Date(r.granted_at).toLocaleDateString(dateLocale())} · {r.source === 'stripe' ? a('оплата') : a('вручную')}</td>
              <td><button className="icon" onClick={() => revoke(r)} title={a('Забрать доступ')}>✕</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
