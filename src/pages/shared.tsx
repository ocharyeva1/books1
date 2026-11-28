import type React from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../app';
import { pick, publicUrl } from '../lib';

export type BookRow = {
  id: string; slug: string; cover_path: string | null; status?: string;
  book_translations: { locale: string; title: string; author_name: string; description: string }[];
};
export const BOOK_SELECT = 'id,slug,cover_path,status,sort_order,book_translations(locale,title,author_name,description)';

export function Loading() { return <p className="muted">…</p>; }
export function Err({ msg }: { msg?: string }) { return msg ? <p className="error">{msg}</p> : null; }

export function Cover({ path, title }: { path: string | null; title: string }) {
  const url = publicUrl('covers', path);
  return url ? <img className="cover" src={url} alt={title} loading="lazy" /> : <div className="cover cover-empty"><span>{title}</span></div>;
}

export function BookCard({ book }: { book: BookRow }) {
  const locale = useLocale();
  const tr = pick(book.book_translations, locale);
  const title = tr?.title ?? book.slug;
  return (
    <Link to={`/${locale}/books/${book.slug}`} className="book-card">
      <Cover path={book.cover_path} title={title} />
      <div className="book-card-t">{title}</div>
      {tr?.author_name && <div className="muted small">{tr.author_name}</div>}
    </Link>
  );
}

/** Wide picture with a title on top, used at the top of the main pages. */
export function Banner({ image, title, subtitle, children }: { image: string; title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <section className="banner" style={{ backgroundImage: `url(./images/${image})` }}>
      <div className="banner-in">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

export function Text({ text }: { text: string }) {
  // Paragraphs are separated by a blank line; a paragraph starting with "## " is a subheading,
  // a paragraph "![caption](./images/file.jpg)" is a picture with a caption,
  // and a paragraph wrapped in "**…**" is shown in bold.
  return <>{text.split(/\n\s*\n/).map((p, i) => {
    const t = p.trim();
    if (!t) return null;
    const img = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(t);
    if (img && /^(https:\/\/|\.\/)/.test(img[2])) {
      return (
        <figure key={i} className="fig">
          <img src={img[2]} alt={img[1]} loading="lazy" />
          {img[1] && <figcaption>{img[1]}</figcaption>}
        </figure>
      );
    }
    if (t.length > 4 && t.startsWith('**') && t.endsWith('**')) return <p key={i} className="strong"><strong>{t.slice(2, -2)}</strong></p>;
    return t.startsWith('## ') ? <h2 key={i}>{t.slice(3)}</h2> : <p key={i}>{t}</p>;
  })}</>;
}
