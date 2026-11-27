import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, useLocale, useT } from '../app';
import { sb, siteUrl } from '../supabase';

export default function Login() {
  const locale = useLocale();
  const t = useT();
  const { user } = useAuth();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={`/${locale}/account`} replace />;

  async function run(e: FormEvent<HTMLFormElement>, mode: 'in' | 'up' | 'magic') {
    e.preventDefault();
    const form = (e.currentTarget as HTMLElement).closest('form')!;
    const f = new FormData(form);
    const email = String(f.get('email') ?? '').trim();
    const password = String(f.get('password') ?? '');
    setBusy(true); setMsg(null);
    const redirect = siteUrl();
    const r = mode === 'in' ? await sb.auth.signInWithPassword({ email, password })
      : mode === 'up' ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: redirect } })
      : await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect } });
    setBusy(false);
    if (r.error) return setMsg({ ok: false, text: `${t('auth.error')}: ${r.error.message}` });
    if (mode === 'magic') setMsg({ ok: true, text: t('auth.magicSent') });
    else if (mode === 'up' && !r.data.session) setMsg({ ok: true, text: t('auth.signUpSent') });
  }

  return (
    <>
      <h1>{t('auth.title')}</h1>
      <form className="form narrow" onSubmit={(e) => run(e, 'in')}>
        <label>{t('auth.email')}<input name="email" type="email" required autoComplete="email" /></label>
        <label>{t('auth.password')}<input name="password" type="password" minLength={6} autoComplete="current-password" /></label>
        {msg && <p className={msg.ok ? 'notice' : 'error'}>{msg.text}</p>}
        <div className="row">
          <button className="btn" disabled={busy}>{t('auth.signIn')}</button>
          <button className="btn ghost" type="button" disabled={busy} onClick={(e) => run(e as unknown as FormEvent<HTMLFormElement>, 'up')}>{t('auth.signUp')}</button>
        </div>
        <button className="linkbtn" type="button" disabled={busy} onClick={(e) => run(e as unknown as FormEvent<HTMLFormElement>, 'magic')}>{t('auth.magic')}</button>
      </form>
    </>
  );
}
