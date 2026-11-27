create type public.app_role as enum ('admin','reader');
create type public.content_status as enum ('draft','published');
create type public.access_source as enum ('manual','stripe');
create type public.inquiry_status as enum ('new','handled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role public.app_role not null default 'reader',
  created_at timestamptz not null default now()
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  cover_path text,
  status public.content_status not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create table public.book_translations (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  locale text not null check (locale in ('ru','tk','en','tr')),
  title text not null,
  author_name text not null default '',
  description text not null default '',
  unique (book_id, locale)
);
create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  locale text not null check (locale in ('ru','tk','en','tr')),
  ord int not null,
  title text not null,
  is_free_excerpt boolean not null default false
);
create index on public.chapters (book_id, locale, ord);
create table public.chapter_contents (
  chapter_id uuid primary key references public.chapters(id) on delete cascade,
  content text not null default ''
);

create table public.book_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  source public.access_source not null default 'manual',
  granted_at timestamptz not null default now(),
  unique (user_id, book_id)
);
create index on public.book_access (book_id);

create table public.reading_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  position int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, chapter_id)
);
create index on public.reading_progress (chapter_id);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  cover_path text,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.blog_post_translations (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  locale text not null check (locale in ('ru','tk','en','tr')),
  title text not null,
  body text not null default '',
  unique (post_id, locale)
);

create table public.author_profile (
  id text primary key default 'main' check (id = 'main'),
  photo_path text,
  socials jsonb not null default '{}'
);
insert into public.author_profile (id) values ('main');
create table public.author_translations (
  id uuid primary key default gen_random_uuid(),
  locale text not null unique check (locale in ('ru','tk','en','tr')),
  biography text not null default '',
  works text not null default ''
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  locale text not null,
  book_id uuid references public.books(id) on delete set null,
  status public.inquiry_status not null default 'new',
  created_at timestamptz not null default now()
);
create index on public.inquiries (book_id);

create table public.ui_strings (
  key text not null,
  locale text not null check (locale in ('ru','tk','en','tr')),
  value text not null,
  primary key (key, locale)
);
create table public.site_settings (
  key text primary key,
  value text not null default ''
);

create function public.has_book_access(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin() or exists (
    select 1 from public.book_access where user_id = (select auth.uid()) and book_id = b);
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.book_translations enable row level security;
alter table public.chapters enable row level security;
alter table public.chapter_contents enable row level security;
alter table public.book_access enable row level security;
alter table public.reading_progress enable row level security;
alter table public.blog_posts enable row level security;
alter table public.blog_post_translations enable row level security;
alter table public.author_profile enable row level security;
alter table public.author_translations enable row level security;
alter table public.inquiries enable row level security;
alter table public.ui_strings enable row level security;
alter table public.site_settings enable row level security;

create policy "own or admin read" on public.profiles for select using (id = (select auth.uid()) or public.is_admin());
create policy "admin update" on public.profiles for update using (public.is_admin()) with check (public.is_admin());

create policy "published books" on public.books for select using (status = 'published' or public.is_admin());
create policy "admin books" on public.books for all using (public.is_admin()) with check (public.is_admin());

create policy "translations of visible books" on public.book_translations for select
  using (public.is_admin() or exists (select 1 from public.books b where b.id = book_id and b.status = 'published'));
create policy "admin book translations" on public.book_translations for all using (public.is_admin()) with check (public.is_admin());

create policy "chapter list of visible books" on public.chapters for select
  using (public.is_admin() or exists (select 1 from public.books b where b.id = book_id and b.status = 'published'));
create policy "admin chapters" on public.chapters for all using (public.is_admin()) with check (public.is_admin());

-- the text itself: free excerpt for all, full text only with access
create policy "content free or with access" on public.chapter_contents for select
  using (exists (
    select 1 from public.chapters c
    where c.id = chapter_id
      and (c.is_free_excerpt or public.has_book_access(c.book_id))));
create policy "admin content" on public.chapter_contents for all using (public.is_admin()) with check (public.is_admin());

create policy "own access or admin" on public.book_access for select using (user_id = (select auth.uid()) or public.is_admin());
create policy "admin manage access" on public.book_access for all using (public.is_admin()) with check (public.is_admin());

create policy "own progress read" on public.reading_progress for select using (user_id = (select auth.uid()));
create policy "own progress insert" on public.reading_progress for insert with check (user_id = (select auth.uid()));
create policy "own progress update" on public.reading_progress for update using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "published posts" on public.blog_posts for select using (status = 'published' or public.is_admin());
create policy "admin posts" on public.blog_posts for all using (public.is_admin()) with check (public.is_admin());
create policy "translations of visible posts" on public.blog_post_translations for select
  using (public.is_admin() or exists (select 1 from public.blog_posts p where p.id = post_id and p.status = 'published'));
create policy "admin post translations" on public.blog_post_translations for all using (public.is_admin()) with check (public.is_admin());

create policy "public author" on public.author_profile for select using (true);
create policy "admin author" on public.author_profile for all using (public.is_admin()) with check (public.is_admin());
create policy "public author texts" on public.author_translations for select using (true);
create policy "admin author texts" on public.author_translations for all using (public.is_admin()) with check (public.is_admin());

-- inquiries: written only by the server (service role); read by admin
create policy "admin inquiries" on public.inquiries for all using (public.is_admin()) with check (public.is_admin());

create policy "public ui strings" on public.ui_strings for select using (true);
create policy "admin ui strings" on public.ui_strings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- storage: public images only (covers, blog, author photo). Book texts never go to storage.
insert into storage.buckets (id, name, public) values
  ('covers','covers',true), ('blog-images','blog-images',true), ('author','author',true);
create policy "admin upload images" on storage.objects for insert to authenticated
  with check (bucket_id in ('covers','blog-images','author') and public.is_admin());
create policy "admin update images" on storage.objects for update to authenticated
  using (bucket_id in ('covers','blog-images','author') and public.is_admin());
create policy "admin delete images" on storage.objects for delete to authenticated
  using (bucket_id in ('covers','blog-images','author') and public.is_admin());
