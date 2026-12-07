import { useCallback, useEffect, useState } from 'react';
import { SUPABASE_URL } from './supabase';

/** Image address: a full URL or a file shipped with the site ("./images/…"), otherwise a Supabase Storage path. */
export const publicUrl = (bucket: string, path: string | null | undefined) =>
  !path ? null : /^(https?:)?\/\/|^\.\//.test(path) ? path : `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;

/** Translation for the locale, falling back to Russian, then to any. */
export function pick<T extends { locale: string }>(list: T[] | null | undefined, locale: string): T | undefined {
  if (!list?.length) return undefined;
  return list.find((t) => t.locale === locale) ?? list.find((t) => t.locale === 'ru') ?? list[0];
}

export const paragraphs = (text: string) =>
  text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    fn().then(
      (data) => alive && setState({ data, loading: false }),
      (e) => alive && setState({ error: String(e?.message ?? e), loading: false }),
    );
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

/** Throws on a Supabase error so useAsync can show it. */
export function must<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}

const TK_MONTHS = ['ýanwar', 'fewral', 'mart', 'aprel', 'maý', 'iýun', 'iýul', 'awgust', 'sentýabr', 'oktýabr', 'noýabr', 'dekabr'];

/** Browsers have no Turkmen month names, so Turkmen dates are formatted by hand. */
export function fmtDate(iso: string | null | undefined, locale: string) {
  if (!iso) return '';
  const d = new Date(iso);
  if (locale === 'tk') return `${d.getFullYear()}-nji ýylyň ${d.getDate()}-nji ${TK_MONTHS[d.getMonth()]}y`;
  return d.toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });
}

export const slugify = (s: string) =>
  s.toLowerCase().trim()
    .replace(/[а-яё]/g, (c) => ({ а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya' } as Record<string,string>)[c] ?? c)
    .replace(/[çğışöüňäžý]/g, (c) => ({ ç:'c',ğ:'g',ı:'i',ş:'s',ö:'o',ü:'u',ň:'n',ä:'a',ž:'z',ý:'y' } as Record<string,string>)[c] ?? c)
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Price shown under every book and the WhatsApp number that receives purchase requests. */
export const BOOK_PRICE_USD = 9.99;
export const WHATSAPP_NUMBER = '18455498279';

export const priceText = (locale: string) =>
  locale === 'en' ? `$${BOOK_PRICE_USD.toFixed(2)}` : `${BOOK_PRICE_USD.toFixed(2).replace('.', ',')} $`;

const WA_MESSAGE: Record<string, (title: string) => string> = {
  ru: (n) => `Здравствуйте, меня интересует книга «${n}». Как можно ее купить?`,
  tk: (n) => `Salam, meni «${n}» kitaby gyzyklandyrýar. Ony nädip satyn alyp bolar?`,
  en: (n) => `Hello, I am interested in the book "${n}". How can I buy it?`,
  tr: (n) => `Merhaba, «${n}» kitabıyla ilgileniyorum. Nasıl satın alabilirim?`,
};

export const whatsappLink = (locale: string, title: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent((WA_MESSAGE[locale] ?? WA_MESSAGE.ru)(title))}`;
