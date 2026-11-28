import { a } from './i18n';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, useLocale } from '../app';
import { Loading } from '../pages/shared';
import Inquiries from './Inquiries';
import BooksAdmin from './BooksAdmin';
import BookEdit from './BookEdit';
import ChapterEdit from './ChapterEdit';
import BlogAdmin from './BlogAdmin';
import PostEdit from './PostEdit';
import AuthorEdit from './AuthorEdit';
import AccessAdmin from './AccessAdmin';
import UsersAdmin from './UsersAdmin';
import TextsAdmin from './TextsAdmin';

export default function AdminRoutes() {
  const { user, ready } = useAuth();
  const locale = useLocale();
  if (!ready) return <Loading />;
  if (!user) return <Navigate to={`/${locale}/login`} replace />;
  if (!user.isAdmin) return <p className="error">{a('Нет прав администратора.')}</p>;
  const base = `/${locale}/admin`;
  return (
    <div className="admin">
      <nav className="admin-nav">
        <NavLink end to={base}>{a('Сообщения')}</NavLink>
        <NavLink to={`${base}/books`}>{a('Книги')}</NavLink>
        <NavLink to={`${base}/blog`}>{a('Блог')}</NavLink>
        <NavLink to={`${base}/author`}>{a('Об авторе')}</NavLink>
        <NavLink to={`${base}/access`}>{a('Доступ к книгам')}</NavLink>
        <NavLink to={`${base}/users`}>{a('Пользователи')}</NavLink>
        <NavLink to={`${base}/texts`}>{a('Тексты сайта')}</NavLink>
      </nav>
      <div className="admin-body">
        <Routes>
          <Route index element={<Inquiries />} />
          <Route path="books" element={<BooksAdmin />} />
          <Route path="books/:id" element={<BookEdit />} />
          <Route path="chapters/:id" element={<ChapterEdit />} />
          <Route path="blog" element={<BlogAdmin />} />
          <Route path="blog/:id" element={<PostEdit />} />
          <Route path="author" element={<AuthorEdit />} />
          <Route path="access" element={<AccessAdmin />} />
          <Route path="users" element={<UsersAdmin />} />
          <Route path="texts" element={<TextsAdmin />} />
        </Routes>
      </div>
    </div>
  );
}
