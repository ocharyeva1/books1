alter table public.blog_posts
  add column category text not null default 'turkmenistan'
  check (category in ('turkmenistan', 'medicine'));
create index blog_posts_category_idx on public.blog_posts (category, published_at desc);
