import { a } from './i18n';
import { useEffect, useState } from 'react';
import { sb } from '../supabase';
import { useAsync } from '../lib';
import { Loading } from '../pages/shared';
import { dictionaries, type Locale } from '../i18n';
import { LocaleTabs, check, useSaver } from './ui';

/** Any built-in phrase of the site can be replaced per language; empty field = built-in text. */
export default function TextsAdmin() {
  const [lang, setLang] = useState<Locale>('ru');
  const s = useSaver();
  const q = useAsync(async () => (await sb.from('ui_strings').select('key,locale,value')).data ?? [], []);
  const [vals, setVals] = useState<Record<string, string>>({});
  useEffect(() => { if (q.data) setVals(Object.fromEntries(q.data.map((r) => [`${r.locale}|${r.key}`, r.value]))); }, [q.data]);
  if (q.loading && !q.data) return <Loading />;
  const keys = ['site.name', ...Object.keys(dictionaries.ru)];

  const save = () => s.run(async () => {
    const original = new Map((q.data ?? []).map((r) => [`${r.locale}|${r.key}`, r.value]));
    for (const [k, v] of Object.entries(vals)) {
      const [locale, key] = k.split('|');
      if (original.get(k) === v) continue;
      if (v.trim()) check(await sb.from('ui_strings').upsert({ key, locale, value: v }));
      else check(await sb.from('ui_strings').delete().eq('key', key).eq('locale', locale));
    }
    q.reload();
  }, a('Сохранено. Обновите страницу, чтобы увидеть изменения.'));

  return (
    <>
      <h1>{a('Тексты сайта')}</h1>
      <p className="muted">{a('Здесь можно заменить любую надпись на сайте. Пустое поле — используется стандартный текст (показан серым).')}</p>
      <LocaleTabs value={lang} onChange={setLang} />
      <div className="form">
        {keys.map((key) => {
          const id = `${lang}|${key}`;
          const def = key === 'site.name' ? dictionaries[lang]['site.defaultName'] : (dictionaries[lang] as Record<string, string>)[key];
          return (
            <label key={id}><span className="muted small">{key === 'site.name' ? a('Название сайта') : key}</span>
              <input placeholder={def} value={vals[id] ?? ''} onChange={(e) => setVals({ ...vals, [id]: e.target.value })} />
            </label>
          );
        })}
        <div className="row sticky"><button className="btn" disabled={s.busy} onClick={save}>{a('Сохранить')}</button> {s.view}</div>
      </div>
    </>
  );
}
