import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import './styles.css';
import { AuthProvider, StringsProvider } from './app';
import { defaultLocale, isLocale, type Locale } from './i18n';
import Layout from './Layout';
import Home from './pages/Home';
import Books from './pages/Books';
import Book from './pages/Book';
import Reader from './pages/Reader';
import Blog from './pages/Blog';
import Post from './pages/Post';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Account from './pages/Account';
const AdminRoutes = lazy(() => import('./admin/AdminRoutes'));

function savedLocale(): Locale {
  try {
    const l = localStorage.getItem('locale');
    if (l && isLocale(l)) return l;
  } catch { /* ignore */ }
  const nav = navigator.language.slice(0, 2);
  return isLocale(nav) ? nav : defaultLocale;
}

function LocaleRoot() {
  const { locale = '' } = useParams();
  if (!isLocale(locale)) return <Navigate to={`/${savedLocale()}`} replace />;
  return (
    <StringsProvider locale={locale}>
      <Layout />
    </StringsProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Navigate to={`/${savedLocale()}`} replace />} />
          <Route path="/:locale" element={<LocaleRoot />}>
            <Route index element={<Home />} />
            <Route path="books" element={<Books />} />
            <Route path="books/:slug" element={<Book />} />
            <Route path="books/:slug/read/:chapterId" element={<Reader />} />
            <Route path="blog" element={<Blog />} />
            <Route path="blog/:slug" element={<Post />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="login" element={<Login />} />
            <Route path="account" element={<Account />} />
            <Route path="admin/*" element={<Suspense fallback={null}><AdminRoutes /></Suspense>} />
            <Route path="*" element={<Navigate to="." replace />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  </StrictMode>,
);
