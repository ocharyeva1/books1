import type React from 'react';
import { Link } from 'react-router-dom';
import { useLocale, useT } from '../app';
import { pick, priceText, publicUrl, whatsappLink } from '../lib';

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

export function BuyButton({ title, ghost, small }: { title: string; ghost?: boolean; small?: boolean }) {
  const locale = useLocale();
  const t = useT();
  return (
    <a className={`btn${ghost ? ' ghost' : ''}${small ? ' sm' : ''}`} href={whatsappLink(locale, title)} target="_blank" rel="noopener noreferrer">{t('books.buy')}</a>
  );
}

export function Price() {
  const locale = useLocale();
  return <div className="price">{priceText(locale)}</div>;
}

export function BookCard({ book }: { book: BookRow }) {
  const locale = useLocale();
  const tr = pick(book.book_translations, locale);
  const title = tr?.title ?? book.slug;
  return (
    <div className="book-card">
      <Link to={`/${locale}/books/${book.slug}`} className="book-card-link">
        <Cover path={book.cover_path} title={title} />
        <div className="book-card-t">{title}</div>
        {tr?.author_name && <div className="muted small">{tr.author_name}</div>}
      </Link>
      <Price />
      <BuyButton title={title} small />
    </div>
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

/** Text with inline links written as [label](https://…); only https links become clickable. */
function Inline({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  const re = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<a key={m.index} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>);
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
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
    if (t.length > 4 && t.startsWith('**') && t.endsWith('**')) return <p key={i} className="strong"><strong><Inline text={t.slice(2, -2)} /></strong></p>;
    return t.startsWith('## ') ? <h2 key={i}>{t.slice(3)}</h2> : <p key={i}><Inline text={t} /></p>;
  })}</>;
}
