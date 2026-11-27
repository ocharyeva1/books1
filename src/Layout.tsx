import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useLocale, useT } from './app';
import { locales, localeNames } from './i18n';

export default function Layout() {
  const locale = useLocale();
  const t = useT();
  const { user } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  // Site name can be set per language in Admin → Texts (key "site.name").
  const brand = t('site.name') === 'site.name' ? t('site.defaultName') : t('site.name');

  const switchTo = (l: string) => nav(loc.pathname.replace(/^\/[a-z]{2}/, `/${l}`));
  const p = (s: string) => `/${locale}${s}`;

  return (
    <div className="shell">
      <header className="top">
        <div className="wrap top-in">
          <Link to={p('')} className="brand">{brand}</Link>
          <button className="burger" aria-label="menu" onClick={() => setOpen(!open)}>☰</button>
          <nav className={open ? 'nav open' : 'nav'} onClick={() => setOpen(false)}>
            <NavLink to={p('/books')}>{t('nav.books')}</NavLink>
            <NavLink to={p('/blog')}>{t('nav.blog')}</NavLink>
            <NavLink to={p('/about')}>{t('nav.about')}</NavLink>
            <NavLink to={p('/contact')}>{t('nav.contact')}</NavLink>
            {user?.isAdmin && <NavLink to={p('/admin')}>{t('nav.admin')}</NavLink>}
            {user ? (
              <NavLink to={p('/account')}>{t('nav.account')}</NavLink>
            ) : (
              <NavLink to={p('/login')}>{t('nav.login')}</NavLink>
            )}
          </nav>
          <select className="lang" value={locale} onChange={(e) => switchTo(e.target.value)} aria-label="language">
            {locales.map((l) => <option key={l} value={l}>{localeNames[l]}</option>)}
          </select>
        </div>
      </header>
      <main className="wrap main"><Outlet /></main>
      <footer className="foot">
        <div className="wrap">© {new Date().getFullYear()} · {t('footer.rights')}</div>
      </footer>
    </div>
  );
}
