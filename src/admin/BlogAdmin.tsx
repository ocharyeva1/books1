import { a, dateLocale } from './i18n';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale } from '../app';
import { sb } from '../supabase';
import { must, pick, slugify, useAsync } from '../lib';
import { Err, Loading } from '../pages/shared';
import { check, useSaver } from './ui';

export default function BlogAdmin() {
  const locale = useLocale();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const s = useSaver();
  const q = useAsync(async () => must(await sb.from('blog_posts')
    .select('id,slug,status,published_at,created_at,blog_post_translations(locale,title)').order('created_at', { ascending: false })), []);
  const create = () => s.run(async () => {
    const t = title.trim();
    if (!t) throw new Error(a('Введите заголовок'));
    const p = check(await sb.from('blog_posts').insert({ slug: `${slugify(t) || 'post'}-${Date.now().toString(36)}` }).select('id').single());
    check(await sb.from('blog_post_translations').insert({ post_id: p!.id, locale: 'ru', title: t }));
    nav(`/${locale}/admin/blog/${p!.id}`);
  });
  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  return (
    <>
      <h1>{a('Блог')}</h1>
      <div className="row">
        <input placeholder={a('Заголовок новой записи')} value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="btn" disabled={s.busy} onClick={create}>{a('Новая запись')}</button> {s.view}
      </div>
      <table className="table">
        <tbody>
          {q.data!.map((p) => (
            <tr key={p.id}>
              <td><Link to={`/${locale}/admin/blog/${p.id}`}>{pick(p.blog_post_translations, 'ru')?.title ?? p.slug}</Link></td>
              <td className="muted small">{new Date(p.published_at ?? p.created_at).toLocaleDateString(dateLocale())}</td>
              <td><span className={p.status === 'published' ? 'tag free' : 'tag'}>{p.status === 'published' ? a('опубликована') : a('черновик')}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
