import { useLocale, useT } from '../app';
import { sb } from '../supabase';
import { pick, publicUrl, useAsync } from '../lib';
import { Banner, Err, Loading, Text } from './shared';

export default function About() {
  const locale = useLocale();
  const t = useT();
  const q = useAsync(async () => {
    const [a, tr] = await Promise.all([
      sb.from('author_profile').select('photo_path,socials').maybeSingle(),
      sb.from('author_translations').select('locale,biography,works'),
    ]);
    return { profile: a.data, tr: tr.data ?? [] };
  }, []);
  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  const tr = pick(q.data!.tr, locale);
  const photo = publicUrl('author', q.data!.profile?.photo_path);
  const socials = Object.entries((q.data!.profile?.socials ?? {}) as Record<string, string>).filter(([, v]) => v);
  return (
    <article className="about">
      <Banner image="bg-reading.jpg" title={t('about.title')} />
      <div className="about-in">
        {photo && <img src={photo} alt="" className="about-photo" />}
        <div className="prose">
          {tr?.biography ? <Text text={tr.biography} /> : <p className="muted">{t('about.empty')}</p>}
          {tr?.works && (<><h2>{t('about.works')}</h2><Text text={tr.works} /></>)}
          {socials.length > 0 && (
            <p className="socials">{socials.map(([k, v]) => <a key={k} href={v} target="_blank" rel="noreferrer">{k}</a>)}</p>
          )}
        </div>
      </div>
    </article>
  );
}
