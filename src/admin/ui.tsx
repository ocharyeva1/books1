import { a } from './i18n';
import { useState, type ReactNode } from 'react';
import { sb } from '../supabase';
import { locales, localeNames, type Locale } from '../i18n';

export function LocaleTabs({ value, onChange, filled }: { value: Locale; onChange: (l: Locale) => void; filled?: (l: Locale) => boolean }) {
  return (
    <div className="tabs">
      {locales.map((l) => (
        <button key={l} type="button" className={l === value ? 'tab on' : 'tab'} onClick={() => onChange(l)}>
          {localeNames[l]}{filled && !filled(l) ? ' ·' : ''}
        </button>
      ))}
    </div>
  );
}

/** Uploads a public image and returns its path inside the bucket. */
export async function uploadImage(bucket: 'covers' | 'blog-images' | 'author', file: File, prefix: string) {
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const path = `${prefix}/${Date.now()}.${ext}`;
  const { error } = await sb.storage.from(bucket).upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw new Error(error.message);
  return path;
}

export function useSaver() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<unknown>, okText = a('Сохранено')) => {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: okText }); }
    catch (e) { setMsg({ ok: false, text: String((e as Error).message ?? e) }); }
    finally { setBusy(false); }
  };
  const view: ReactNode = msg ? <span className={msg.ok ? 'ok' : 'error'}>{msg.text}</span> : null;
  return { run, busy, view };
}

export const check = <T,>(r: { data: T; error: { message: string } | null }) => {
  if (r.error) throw new Error(r.error.message);
  return r.data;
};
