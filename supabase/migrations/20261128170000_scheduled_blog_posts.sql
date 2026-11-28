-- A published post becomes visible to readers only once its published_at time has come.
drop policy "published posts" on public.blog_posts;
create policy "published posts" on public.blog_posts for select
  using ((status = 'published' and (published_at is null or published_at <= now())) or public.is_admin());

drop policy "translations of visible posts" on public.blog_post_translations;
create policy "translations of visible posts" on public.blog_post_translations for select
  using (public.is_admin() or exists (
    select 1 from public.blog_posts p
    where p.id = post_id and p.status = 'published' and (p.published_at is null or p.published_at <= now())));
