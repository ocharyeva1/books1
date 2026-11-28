alter table public.blog_posts drop constraint blog_posts_category_check;
alter table public.blog_posts add constraint blog_posts_category_check
  check (category in ('turkmenistan', 'medicine', 'culture'));
update public.blog_posts set category = 'culture' where slug = 'tradicii-i-kultura-turkmen';
