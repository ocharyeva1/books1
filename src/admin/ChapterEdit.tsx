import { a } from './i18n';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocale } from '../app';
import { sb } from '../supabase';
import { must, useAsync } from '../lib';
import { Err, Loading } from '../pages/shared';
import { check, useSaver } from './ui';

export default function ChapterEdit() {
  const { id = '' } = useParams();
  const locale = useLocale();
  const q = useAsync(async () => {
    const c = must(await sb.from('chapters').select('id,book_id,locale,ord,title,is_free_excerpt').eq('id', id).single()) as
      { id: string; book_id: string; locale: string; ord: number; title: string; is_free_excerpt: boolean };
    const content = (await sb.from('chapter_contents').select('content').eq('chapter_id', id).maybeSingle()).data?.content as string ?? '';
    return { ...c, content };
  }, [id]);
  const [c, setC] = useState<NonNullable<typeof q.data> | null>(null);
  const s = useSaver();
  useEffect(() => { if (q.data) setC(q.data); }, [q.data]);
  if (q.loading && !c) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  if (!c) return null;

  const save = () => s.run(async () => {
    check(await sb.from('chapters').update({ title: c.title, is_free_excerpt: c.is_free_excerpt, ord: c.ord }).eq('id', id));
    check(await sb.from('chapter_contents').upsert({ chapter_id: id, content: c.content }));
  });
  const words = c.content.trim() ? c.content.trim().split(/\s+/).length : 0;

  return (
    <>
      <p className="muted small"><Link to={`/${locale}/admin/books/${c.book_id}`}>{a('← К книге')}</Link> {a('· язык:')} {c.locale}</p>
      <div className="form">
        <label>{a('Название главы')}<input value={c.title} onChange={(e) => setC({ ...c, title: e.target.value })} /></label>
        <div className="row">
          <label>{a('Номер')}<input type="number" value={c.ord} onChange={(e) => setC({ ...c, ord: Number(e.target.value) })} style={{ width: 90 }} /></label>
          <label className="check"><input type="checkbox" checked={c.is_free_excerpt} onChange={(e) => setC({ ...c, is_free_excerpt: e.target.checked })} /> {a('Бесплатный отрывок (видят все)')}</label>
        </div>
        <label>{a('Текст')} <span className="muted small">{a('— абзацы разделяйте пустой строкой · слов:')} {words}</span>
          <textarea className="editor" rows={28} value={c.content} onChange={(e) => setC({ ...c, content: e.target.value })} />
        </label>
        <div className="row sticky"><button className="btn" disabled={s.busy} onClick={save}>{a('Сохранить главу')}</button> {s.view}</div>
      </div>
    </>
  );
}
