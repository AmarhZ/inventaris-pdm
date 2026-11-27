'use client';
import { useActionState } from 'react';
import Link from 'next/link';
export default function AkunForm({ action, user, superAdmin, label }) {
  const [st, fa, p] = useActionState(action, null);
  const v = st?.values || user || {};
  const edit = !!user;
  const roles = [['user', 'User'], ['admin', 'Admin'], ...(superAdmin ? [['super_admin', 'Super Admin']] : [])];
  return (
    <form action={fa} className="card" style={{ maxWidth: 640 }}>
      {st?.error && <div className="alert-err" style={{ marginBottom: 16 }}>{st.error}</div>}
      <div className="fg"><label>Username *</label><input name="username" required defaultValue={v.username ?? ''} readOnly={edit} /></div>
      <div className="fg"><label>Email *</label><input name="email" type="email" required defaultValue={v.email ?? ''} /></div>
      <div className="fg"><label>Role *</label><select name="role" defaultValue={v.role ?? 'user'}>{roles.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      <div className="fg"><label>{edit ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password *'}</label><input name="password" type="password" minLength={6} required={!edit} autoComplete="new-password" /></div>
      <div className="fg"><label>Konfirmasi Password</label><input name="confirm" type="password" minLength={6} required={!edit} autoComplete="new-password" /></div>
      <div style={{ display: 'flex', gap: 10 }}><button className="btn" disabled={p}>{p ? 'Menyimpan...' : label}</button><Link className="btn o" href="/akun">Batal</Link></div>
    </form>
  );
}
