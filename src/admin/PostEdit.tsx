import { a } from './i18n';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLocale } from '../app';
import { sb } from '../supabase';
import { must, publicUrl, useAsync } from '../lib';
import { Err, Loading } from '../pages/shared';
import { type Locale } from '../i18n';
import { LocaleTabs, check, uploadImage, useSaver } from './ui';

type Tr = { locale: string; title: string; body: string };
type P = { id: string; slug: string; category: string; cover_path: string | null; status: string; published_at: string | null; blog_post_translations: Tr[] };

export default function PostEdit() {
  const { id = '' } = useParams();
  const locale = useLocale();
  const nav = useNavigate();
  const q = useAsync(async () => must(await sb.from('blog_posts')
    .select('id,slug,category,cover_path,status,published_at,blog_post_translations(locale,title,body)').eq('id', id).single()) as P, [id]);
  const [p, setP] = useState<P | null>(null);
  const [trs, setTrs] = useState<Record<string, Tr>>({});
  const [lang, setLang] = useState<Locale>('ru');
  const s = useSaver();
  useEffect(() => {
    if (!q.data) return;
    setP(q.data);
    setTrs(Object.fromEntries(q.data.blog_post_translations.map((t) => [t.locale, t])));
  }, [q.data]);
  if (q.loading && !p) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  if (!p) return null;
  const cur = trs[lang] ?? { locale: lang, title: '', body: '' };
  const img = publicUrl('blog-images', p.cover_path);

  const save = () => s.run(async () => {
    const published_at = p.status === 'published' ? p.published_at ?? new Date().toISOString() : p.published_at;
    check(await sb.from('blog_posts').update({ slug: p.slug.trim(), status: p.status, category: p.category, published_at }).eq('id', id));
    setP({ ...p, published_at });
    const rows = Object.values(trs).filter((t) => t.title.trim()).map((t) => ({ post_id: id, locale: t.locale, title: t.title.trim(), body: t.body }));
    if (rows.length) check(await sb.from('blog_post_translations').upsert(rows, { onConflict: 'post_id,locale' }));
  });
  const onImg = (f?: File) => f && s.run(async () => {
    const path = await uploadImage('blog-images', f, id);
    check(await sb.from('blog_posts').update({ cover_path: path }).eq('id', id));
    setP({ ...p, cover_path: path });
  }, a('Картинка загружена'));
  const del = () => confirm(a('Удалить запись?')) && s.run(async () => { check(await sb.from('blog_posts').delete().eq('id', id)); nav(`/${locale}/admin/blog`); });

  return (
    <>
      <p className="muted small"><Link to={`/${locale}/admin/blog`}>{a('← Блог')}</Link> · <Link to={`/${locale}/blog/${p.slug}`}>{a('Открыть на сайте')}</Link></p>
      <div className="form">
        <div className="row">
          <label>{a('Адрес')}<input value={p.slug} onChange={(e) => setP({ ...p, slug: e.target.value })} /></label>
          <label>{a('Статус')}
            <select value={p.status} onChange={(e) => setP({ ...p, status: e.target.value })}>
              <option value="draft">{a('Черновик')}</option><option value="published">{a('Опубликована')}</option>
            </select>
          </label>
          <label>{a('Раздел')}
            <select value={p.category} onChange={(e) => setP({ ...p, category: e.target.value })}>
              <option value="turkmenistan">{a('Туркменистан')}</option><option value="culture">{a('Традиции и культура')}</option><option value="medicine">{a('Медицина')}</option>
            </select>
          </label>
        </div>
        {img && <img src={img} alt="" className="post-img" style={{ maxWidth: 320 }} />}
        <label className="file">{a('Картинка записи')}<input type="file" accept="image/*" onChange={(e) => onImg(e.target.files?.[0])} /></label>
        <LocaleTabs value={lang} onChange={setLang} filled={(l) => !!trs[l]?.title} />
        <label>{a('Заголовок')}<input value={cur.title} onChange={(e) => setTrs({ ...trs, [lang]: { ...cur, title: e.target.value } })} /></label>
        <label>{a('Текст')}<textarea className="editor" rows={18} value={cur.body} onChange={(e) => setTrs({ ...trs, [lang]: { ...cur, body: e.target.value } })} /></label>
        <div className="row sticky"><button className="btn" disabled={s.busy} onClick={save}>{a('Сохранить')}</button> {s.view}</div>
      </div>
      <p><button className="btn danger" onClick={del}>{a('Удалить запись')}</button></p>
    </>
  );
}
