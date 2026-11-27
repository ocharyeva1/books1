import { useAuth } from '../app';
import { sb } from '../supabase';
import { must, useAsync } from '../lib';
import { Err, Loading } from '../pages/shared';
import { check, useSaver } from './ui';

export default function UsersAdmin() {
  const { user } = useAuth();
  const s = useSaver();
  const q = useAsync(async () => must(await sb.from('profiles').select('id,email,role,created_at').order('created_at', { ascending: false })), []);
  const setRole = (id: string, email: string, role: string) =>
    confirm(role === 'admin' ? `Сделать ${email} администратором?` : `Убрать права администратора у ${email}?`) &&
    s.run(async () => { check(await sb.from('profiles').update({ role }).eq('id', id)); q.reload(); });
  if (q.loading && !q.data) return <Loading />;
  if (q.error) return <Err msg={q.error} />;
  return (
    <>
      <h1>Пользователи</h1> {s.view}
      <table className="table">
        <thead><tr><th>Email</th><th>Зарегистрирован</th><th>Роль</th><th /></tr></thead>
        <tbody>
          {q.data!.map((p) => (
            <tr key={p.id}>
              <td>{p.email}</td>
              <td className="muted small">{new Date(p.created_at).toLocaleDateString('ru')}</td>
              <td>{p.role === 'admin' ? <b>админ</b> : 'читатель'}</td>
              <td>{p.id !== user?.id && (
                <button className="btn small ghost" onClick={() => setRole(p.id, p.email, p.role === 'admin' ? 'reader' : 'admin')}>
                  {p.role === 'admin' ? 'Сделать читателем' : 'Сделать админом'}
                </button>)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
