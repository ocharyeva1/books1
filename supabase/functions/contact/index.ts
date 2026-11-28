import { createClient } from 'jsr:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  // every header supabase-js may send; the preflight below also echoes whatever the browser asks for
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage, x-supabase-api-version, x-region',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    const asked = req.headers.get('access-control-request-headers');
    return new Response('ok', { headers: asked ? { ...cors, 'Access-Control-Allow-Headers': asked } : cors });
  }
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: 'bad_json' }, 400); }

  // honeypot: bots fill the hidden field
  if (b.website) return json({ ok: true });

  const name = String(b.name ?? '').trim().slice(0, 200);
  const email = String(b.email ?? '').trim().slice(0, 200);
  const message = String(b.message ?? '').trim().slice(0, 5000);
  const locale = ['ru', 'tk', 'en', 'tr'].includes(String(b.locale)) ? String(b.locale) : 'ru';
  const bookSlug = String(b.book_slug ?? '').slice(0, 200);
  if (!name || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'invalid' }, 400);

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  // simple rate limit: max 5 inquiries per email per hour
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await sb.from('inquiries').select('id', { count: 'exact', head: true }).eq('email', email).gte('created_at', since);
  if ((count ?? 0) >= 5) return json({ error: 'rate' }, 429);

  let bookId: string | null = null;
  let bookTitle = '';
  if (bookSlug) {
    const { data: book } = await sb.from('books').select('id, book_translations(locale,title)').eq('slug', bookSlug).maybeSingle();
    if (book) {
      bookId = book.id;
      const tr = (book.book_translations as { locale: string; title: string }[]) ?? [];
      bookTitle = (tr.find((t) => t.locale === locale) ?? tr[0])?.title ?? bookSlug;
    }
  }

  const { error } = await sb.from('inquiries').insert({ name, email, message, locale, book_id: bookId });
  if (error) return json({ error: 'db' }, 500);

  // Optional email to the author. Works only after RESEND_API_KEY and CONTACT_TO_EMAIL secrets are set.
  const key = Deno.env.get('RESEND_API_KEY');
  const to = Deno.env.get('CONTACT_TO_EMAIL');
  if (key && to) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: Deno.env.get('CONTACT_FROM_EMAIL') ?? 'onboarding@resend.dev',
          to: [to],
          reply_to: email,
          subject: bookTitle ? `Заявка: ${bookTitle}` : 'Сообщение с сайта',
          html: `<p><b>${esc(name)}</b> (${esc(email)}), язык: ${locale}</p>${bookTitle ? `<p>Книга: ${esc(bookTitle)}</p>` : ''}<p>${esc(message).replace(/\n/g, '<br>')}</p>`,
        }),
      });
    } catch (_) { /* inquiry is saved anyway */ }
  }
  return json({ ok: true });
});
