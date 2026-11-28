import { a } from './i18n';
import { useEffect, useState } from 'react';
import { sb } from '../supabase';
import { publicUrl, useAsync } from '../lib';
import { Loading } from '../pages/shared';
import { type Locale } from '../i18n';
import { LocaleTabs, check, uploadImage, useSaver } from './ui';

type Tr = { locale: string; biography: string; works: string };
// Keys are stored in the database as they are; only the label is translated.
const SOCIALS = ['Instagram', 'Telegram', 'Facebook', 'YouTube', 'VK', 'Сайт'];

export default function AuthorEdit() {
  const q = useAsync(async () => {
    const [a, t] = await Promise.all([
      sb.from('author_profile').select('photo_path,socials').eq('id', 'main').maybeSingle(),
      sb.from('author_translations').select('locale,biography,works'),
    ]);
    return { photo: a.data?.photo_path as string | null, socials: (a.data?.socials ?? {}) as Record<string, string>, trs: (t.data ?? []) as Tr[] };
  }, []);
  const [photo, setPhoto] = useState<string | null>(null);
  const [socials, setSocials] = useState<Record<string, string>>({});
  const [trs, setTrs] = useState<Record<string, Tr>>({});
  const [lang, setLang] = useState<Locale>('ru');
  const s = useSaver();
  useEffect(() => {
    if (!q.data) return;
    setPhoto(q.data.photo); setSocials(q.data.socials);
    setTrs(Object.fromEntries(q.data.trs.map((t) => [t.locale, t])));
  }, [q.data]);
  if (q.loading && !q.data) return <Loading />;
  const cur = trs[lang] ?? { locale: lang, biography: '', works: '' };
  const set = (patch: Partial<Tr>) => setTrs({ ...trs, [lang]: { ...cur, ...patch } });

  const save = () => s.run(async () => {
    const clean = Object.fromEntries(Object.entries(socials).filter(([, v]) => v.trim()));
    check(await sb.from('author_profile').upsert({ id: 'main', photo_path: photo, socials: clean }));
    const rows = Object.values(trs).map((t) => ({ locale: t.locale, biography: t.biography, works: t.works }));
    if (rows.length) check(await sb.from('author_translations').upsert(rows, { onConflict: 'locale' }));
  });
  const onPhoto = (f?: File) => f && s.run(async () => {
    const path = await uploadImage('author', f, 'photo');
    check(await sb.from('author_profile').update({ photo_path: path }).eq('id', 'main'));
    setPhoto(path);
  }, a('Фото загружено'));
  const url = publicUrl('author', photo);

  return (
    <>
      <h1>{a('Об авторе')}</h1>
      <div className="form">
        {url && <img src={url} alt="" className="about-photo" />}
        <label className="file">{a('Фото автора')}<input type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} /></label>
        <LocaleTabs value={lang} onChange={setLang} filled={(l) => !!trs[l]?.biography} />
        <label>{a('Биография')} <span className="muted small">{a('— первый абзац показывается на главной')}</span>
          <textarea rows={12} value={cur.biography} onChange={(e) => set({ biography: e.target.value })} /></label>
        <label>{a('Произведения')}<textarea rows={6} value={cur.works} onChange={(e) => set({ works: e.target.value })} /></label>
        <h3>{a('Ссылки на соцсети')}</h3>
        {SOCIALS.map((k) => (
          <label key={k}>{a(k)}<input type="url" placeholder="https://…" value={socials[k] ?? ''} onChange={(e) => setSocials({ ...socials, [k]: e.target.value })} /></label>
        ))}
        <div className="row sticky"><button className="btn" disabled={s.busy} onClick={save}>{a('Сохранить')}</button> {s.view}</div>
      </div>
    </>
  );
}
