import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLocale } from '../app';
import { sb } from '../supabase';
import { must, publicUrl, useAsync } from '../lib';
import { Err, Loading } from '../pages/shared';
import { type Locale } from '../i18n';
import { LocaleTabs, check, uploadImage, useSaver } from './ui';

type Tr = { locale: string; title: string; author_name: string; description: string };
type Ch = { id: string; locale: string; ord: number; title: string; is_free_excerpt: boolean };
type BookFull = { id: string; slug: string; cover_path: string | null; status: string; sort_order: number; book_translations: Tr[]; chapters: Ch[] };

export default function BookEdit() {
  const { id = '' } = useParams();
  const locale = useLocale();
  const nav = useNavigate();
  const q = useAsync(async () => must(await sb.from('books')
    .select('id,slug,cover_path,status,sort_order,book_translations(locale,title,author_name,description),chapters(id,locale,ord,title,is_free_excerpt)')
    .eq('id', id).single()) as BookFull, [id]);

  const [book, setBook] = useState<BookFull | null>(null);
  const [lang, setLang] = useState<Locale>('ru');
  const [trs, setTrs] = useState<Record<string, Tr>>({});
  const [newCh, setNewCh] = useState('');
  const [importText, setImportText] = useState('');
  const main = useSaver(), tr = useSaver(), ch = useSaver();

  useEffect(() => {
    if (!q.data) return;
    setBook(q.data);
    const m: Record<string, Tr> = {};
    for (const t of q.data.book_translations) m[t.locale] = t;
    setTrs(m);
  }, [q.data]);

  if (q.loading && !book) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  if (!book) return null;
  const cur = trs[lang] ?? { locale: lang, title: '', author_name: '', description: '' };
  const setCur = (patch: Partial<Tr>) => setTrs({ ...trs, [lang]: { ...cur, ...patch } });
  const chapters = book.chapters.filter((c) => c.locale === lang).sort((a, b) => a.ord - b.ord);
  const cover = publicUrl('covers', book.cover_path);

  const saveMain = () => main.run(async () => {
    check(await sb.from('books').update({ slug: book.slug.trim(), status: book.status, sort_order: book.sort_order }).eq('id', id));
  });
  const onCover = (f?: File) => f && main.run(async () => {
    const path = await uploadImage('covers', f, id);
    check(await sb.from('books').update({ cover_path: path }).eq('id', id));
    setBook({ ...book, cover_path: path });
  }, 'Обложка загружена');
  const saveTr = () => tr.run(async () => {
    if (!cur.title.trim()) throw new Error('Название обязательно');
    check(await sb.from('book_translations').upsert({ book_id: id, locale: lang, title: cur.title.trim(), author_name: cur.author_name, description: cur.description }, { onConflict: 'book_id,locale' }));
  });
  const addChapter = (title: string, content = '', ord?: number) => sb.from('chapters')
    .insert({ book_id: id, locale: lang, title, ord: ord ?? (chapters.at(-1)?.ord ?? 0) + 1 }).select('id').single()
    .then(async (r) => { const c = check(r); check(await sb.from('chapter_contents').insert({ chapter_id: c!.id, content })); });
  const add = () => ch.run(async () => {
    if (!newCh.trim()) throw new Error('Введите название главы');
    await addChapter(newCh.trim()); setNewCh(''); q.reload();
  }, 'Глава добавлена');
  const doImport = () => ch.run(async () => {
    // "# Title" lines start a new chapter
    const parts = importText.split(/^#\s+/m).map((p) => p.trim()).filter(Boolean);
    if (!parts.length) throw new Error('Нет текста');
    let ord = (chapters.at(-1)?.ord ?? 0);
    for (const p of parts) {
      const nl = p.indexOf('\n');
      const title = (nl < 0 ? p : p.slice(0, nl)).trim();
      await addChapter(title, nl < 0 ? '' : p.slice(nl + 1).trim(), ++ord);
    }
    setImportText(''); q.reload();
  }, 'Главы импортированы');
  const patchCh = (c: Ch, patch: Partial<Ch>) => ch.run(async () => { check(await sb.from('chapters').update(patch).eq('id', c.id)); q.reload(); });
  const move = (i: number, d: number) => {
    const a = chapters[i], b = chapters[i + d];
    if (!a || !b) return;
    ch.run(async () => {
      check(await sb.from('chapters').update({ ord: b.ord }).eq('id', a.id));
      check(await sb.from('chapters').update({ ord: a.ord }).eq('id', b.id));
      q.reload();
    });
  };
  const delCh = (c: Ch) => confirm(`Удалить главу «${c.title}» вместе с текстом?`) &&
    ch.run(async () => { check(await sb.from('chapters').delete().eq('id', c.id)); q.reload(); }, 'Удалено');
  const delBook = () => confirm('Удалить книгу целиком: все переводы, главы и доступы?') &&
    main.run(async () => { check(await sb.from('books').delete().eq('id', id)); nav(`/${locale}/admin/books`); });

  return (
    <>
      <p className="muted small"><Link to={`/${locale}/admin/books`}>← Книги</Link> · <Link to={`/${locale}/books/${book.slug}`}>Открыть на сайте</Link></p>
      <h1>{trs.ru?.title || book.slug}</h1>

      <section className="card">
        <h2>Основное</h2>
        <div className="cols">
          <div>
            {cover ? <img src={cover} alt="" className="cover small-cover" /> : <div className="cover cover-empty small-cover"><span>нет обложки</span></div>}
            <label className="file">Загрузить обложку<input type="file" accept="image/*" onChange={(e) => onCover(e.target.files?.[0])} /></label>
          </div>
          <div className="form">
            <label>Адрес (латиницей)<input value={book.slug} onChange={(e) => setBook({ ...book, slug: e.target.value })} /></label>
            <label>Статус
              <select value={book.status} onChange={(e) => setBook({ ...book, status: e.target.value })}>
                <option value="draft">Черновик (видно только вам)</option>
                <option value="published">Опубликована</option>
              </select>
            </label>
            <label>Порядок в списке<input type="number" value={book.sort_order} onChange={(e) => setBook({ ...book, sort_order: Number(e.target.value) })} /></label>
            <div className="row"><button className="btn" disabled={main.busy} onClick={saveMain}>Сохранить</button> {main.view}</div>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Язык</h2>
        <LocaleTabs value={lang} onChange={setLang} filled={(l) => !!trs[l]?.title} />
        <div className="form">
          <label>Название<input value={cur.title} onChange={(e) => setCur({ title: e.target.value })} /></label>
          <label>Автор (как показывать)<input value={cur.author_name} onChange={(e) => setCur({ author_name: e.target.value })} /></label>
          <label>Описание<textarea rows={6} value={cur.description} onChange={(e) => setCur({ description: e.target.value })} /></label>
          <div className="row"><button className="btn" disabled={tr.busy} onClick={saveTr}>Сохранить перевод</button> {tr.view}</div>
        </div>

        <h3>Главы на этом языке</h3>
        {chapters.length ? (
          <table className="table">
            <tbody>
              {chapters.map((c, i) => (
                <tr key={c.id}>
                  <td className="nowrap">
                    <button className="icon" disabled={!i} onClick={() => move(i, -1)}>↑</button>
                    <button className="icon" disabled={i === chapters.length - 1} onClick={() => move(i, 1)}>↓</button>
                  </td>
                  <td><Link to={`/${locale}/admin/chapters/${c.id}`}>{c.title}</Link></td>
                  <td className="nowrap"><label className="check"><input type="checkbox" checked={c.is_free_excerpt} onChange={(e) => patchCh(c, { is_free_excerpt: e.target.checked })} /> бесплатно</label></td>
                  <td><button className="icon" onClick={() => delCh(c)} title="Удалить">✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">Глав пока нет.</p>}
        <div className="row">
          <input placeholder="Название новой главы" value={newCh} onChange={(e) => setNewCh(e.target.value)} />
          <button className="btn" disabled={ch.busy} onClick={add}>Добавить главу</button> {ch.view}
        </div>
        <details className="import">
          <summary>Вставить сразу весь текст книги</summary>
          <p className="muted small">Каждая глава начинается со строки «# Название главы». Абзацы разделяйте пустой строкой.</p>
          <textarea rows={10} value={importText} onChange={(e) => setImportText(e.target.value)} placeholder={'# Глава 1\n\nТекст первой главы…\n\n# Глава 2\n\nТекст второй главы…'} />
          <button className="btn" disabled={ch.busy} onClick={doImport}>Импортировать главы</button>
        </details>
      </section>

      <p><button className="btn danger" onClick={delBook}>Удалить книгу</button></p>
    </>
  );
}
