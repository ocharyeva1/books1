# Сайт автора: книги, блог, читалка

Статический сайт (React + Vite) для GitHub Pages. Данные хранятся в Supabase
(проект `author-reading-site`); доступ к текстам защищён правилами базы (RLS):
бесплатные главы видят все, остальные — только читатели, которым выдан доступ.

Адрес после публикации: **https://ocharyeva1.github.io/books1/**

## Что есть
- 4 языка: русский, туркменский, английский, турецкий
- Книги с обложками, описанием и оглавлением; бесплатные отрывки
- Читалка с сохранением места, где остановился читатель
- Блог, страница «Об авторе», форма связи (с выбором книги)
- Вход по паролю или по ссылке на почту, личный кабинет «Мои книги»
- Админка: книги и главы (можно вставить весь текст книги сразу), блог,
  биография и фото, сообщения, выдача доступа к книгам, роли, все надписи сайта

## Публикация на GitHub Pages
1. В репозитории: **Settings → Pages → Source: GitHub Actions**.
2. Каждый push в `main` сам собирает и публикует сайт (`.github/workflows/deploy.yml`).

## Настройка Supabase (один раз)
1. **Authentication → URL Configuration**:
   - Site URL: `https://ocharyeva1.github.io/books1/`
   - Redirect URLs: добавить `https://ocharyeva1.github.io/books1/` и `http://localhost:5173/`
2. Зарегистрируйтесь на сайте, затем сделайте себя администратором
   (SQL Editor в Supabase):
   ```sql
   update public.profiles set role = 'admin' where email = 'ВАШ_EMAIL';
   ```
3. Письма о новых сообщениях (необязательно): в **Edge Functions → Secrets** задать
   `RESEND_API_KEY` и `CONTACT_TO_EMAIL` (и при желании `CONTACT_FROM_EMAIL`).

## Локальный запуск
```bash
npm install
npm run dev
```

## Структура
- `src/pages` — страницы сайта, `src/admin` — админка, `src/i18n.ts` — тексты на 4 языках
- `supabase/migrations` — схема базы, `supabase/functions/contact` — функция формы связи
