import { a } from './i18n';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale } from '../app';
import { sb } from '../supabase';
import { must, pick, slugify, useAsync } from '../lib';
import { BOOK_SELECT, Err, Loading, type BookRow } from '../pages/shared';
import { useSaver, check } from './ui';

export default function BooksAdmin() {
  const locale = useLocale();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const s = useSaver();
  const q = useAsync(async () => must(await sb.from('books').select(BOOK_SELECT).order('sort_order')) as (BookRow & { sort_order: number })[], []);

  const create = () => s.run(async () => {
    const t = title.trim();
    if (!t) throw new Error(a('Введите название'));
    const slug = slugify(t) || `book-${Date.now()}`;
    const book = check(await sb.from('books').insert({ slug, sort_order: (q.data?.length ?? 0) + 1 }).select('id').single());
    check(await sb.from('book_translations').insert({ book_id: book!.id, locale: 'ru', title: t }));
    nav(`/${locale}/admin/books/${book!.id}`);
  }, a('Создано'));

  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  return (
    <>
      <h1>{a('Книги')}</h1>
      <div className="row">
        <input placeholder={a('Название новой книги (по-русски)')} value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="btn" disabled={s.busy} onClick={create}>{a('Добавить книгу')}</button> {s.view}
      </div>
      <table className="table">
        <thead><tr><th>#</th><th>{a('Название')}</th><th>{a('Адрес')}</th><th>{a('Статус')}</th></tr></thead>
        <tbody>
          {q.data!.map((b) => (
            <tr key={b.id}>
              <td>{b.sort_order}</td>
              <td><Link to={`/${locale}/admin/books/${b.id}`}>{pick(b.book_translations, 'ru')?.title ?? b.slug}</Link></td>
              <td className="muted">{b.slug}</td>
              <td><span className={b.status === 'published' ? 'tag free' : 'tag'}>{b.status === 'published' ? a('опубликована') : a('черновик')}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
