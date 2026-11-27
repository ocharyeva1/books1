import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { sb } from './supabase';
import { dictionaries, isLocale, defaultLocale, type Locale } from './i18n';

export type User = { id: string; email: string; isAdmin: boolean } | null;
type AuthCtx = { user: User; ready: boolean; refresh: () => Promise<void> };
const Auth = createContext<AuthCtx>({ user: null, ready: false, refresh: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [ready, setReady] = useState(false);
  const load = async () => {
    const { data } = await sb.auth.getSession();
    const u = data.session?.user;
    if (!u) { setUser(null); setReady(true); return; }
    const { data: p } = await sb.from('profiles').select('role').eq('id', u.id).maybeSingle();
    setUser({ id: u.id, email: u.email ?? '', isAdmin: p?.role === 'admin' });
    setReady(true);
  };
  useEffect(() => {
    load();
    const { data } = sb.auth.onAuthStateChange((ev) => {
      if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT' || ev === 'USER_UPDATED') setTimeout(load, 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return <Auth.Provider value={{ user, ready, refresh: load }}>{children}</Auth.Provider>;
}
export const useAuth = () => useContext(Auth);

/** UI strings for the current locale: built-in dictionary overridden by the ui_strings table. */
const overrides: Partial<Record<Locale, Record<string, string>>> = {};
const Strings = createContext<Record<string, string>>({});

export function StringsProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [extra, setExtra] = useState<Record<string, string>>(overrides[locale] ?? {});
  useEffect(() => {
    document.documentElement.lang = locale;
    try { localStorage.setItem('locale', locale); } catch { /* ignore */ }
    if (overrides[locale]) { setExtra(overrides[locale]!); return; }
    sb.from('ui_strings').select('key,value').eq('locale', locale).then(({ data }) => {
      const m: Record<string, string> = {};
      for (const r of data ?? []) m[r.key] = r.value;
      overrides[locale] = m;
      setExtra(m);
    });
  }, [locale]);
  return <Strings.Provider value={{ ...dictionaries[locale], ...extra }}>{children}</Strings.Provider>;
}

export function useT() {
  const s = useContext(Strings);
  return (k: string) => s[k] ?? k;
}

export function useLocale(): Locale {
  const { locale = defaultLocale } = useParams();
  return isLocale(locale) ? locale : defaultLocale;
}
