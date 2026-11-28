import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth, useLocale, useT } from '../app';
import { sb } from '../supabase';
import { pick, useAsync } from '../lib';
import { BOOK_SELECT, Banner, type BookRow } from './shared';

export default function Contact() {
  const locale = useLocale();
  const t = useT();
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'error' | 'rate'>('idle');
  const books = useAsync(async () => ((await sb.from('books').select(BOOK_SELECT).eq('status', 'published').order('sort_order')).data ?? []) as BookRow[], []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setState('sending');
    const { error } = await sb.functions.invoke('contact', {
      body: {
        name: f.get('name'), email: f.get('email'), message: f.get('message'),
        book_slug: f.get('book') || '', website: f.get('website') || '', locale,
      },
    });
    if (!error) { setState('ok'); form.reset(); return; }
    const status = (error as { context?: Response }).context?.status;
    setState(status === 429 ? 'rate' : 'error');
  }

  if (state === 'ok') return <><Banner image="bg-city.jpg" title={t('contact.title')} /><p className="notice">{t('contact.ok')}</p></>;
  return (
    <>
      <Banner image="bg-city.jpg" title={t('contact.title')} />
      <form className="form" onSubmit={submit}>
        <label>{t('contact.name')}<input name="name" required maxLength={200} /></label>
        <label>{t('contact.email')}<input name="email" type="email" required maxLength={200} defaultValue={user?.email} /></label>
        <label>{t('contact.book')}
          <select name="book" defaultValue={params.get('book') ?? ''} key={books.data?.length}>
            <option value="">—</option>
            {books.data?.map((b) => <option key={b.id} value={b.slug}>{pick(b.book_translations, locale)?.title ?? b.slug}</option>)}
          </select>
        </label>
        <label>{t('contact.message')}<textarea name="message" required rows={6} maxLength={5000} /></label>
        <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        {state === 'error' && <p className="error">{t('contact.error')}</p>}
        {state === 'rate' && <p className="error">{t('contact.rate')}</p>}
        <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? t('contact.sending') : t('contact.send')}</button>
      </form>
    </>
  );
}
