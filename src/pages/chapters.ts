import { sb } from '../supabase';
import { must } from '../lib';

export type Chapter = { id: string; locale: string; ord: number; title: string; is_free_excerpt: boolean };

/** Chapters of a book in the reader's language; falls back to Russian, then to any language present. */
export async function loadChapters(bookId: string, locale: string) {
  const all = must(await sb.from('chapters').select('id,locale,ord,title,is_free_excerpt').eq('book_id', bookId).order('ord')) as Chapter[];
  const has = (l: string) => all.some((c) => c.locale === l);
  const used = has(locale) ? locale : has('ru') ? 'ru' : all[0]?.locale;
  return { chapters: all.filter((c) => c.locale === used), chaptersLocale: used };
}
