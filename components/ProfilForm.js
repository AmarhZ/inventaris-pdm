'use client';
import { useActionState } from 'react';
export default function ProfilForm({ action, user }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa} className="card" style={{ maxWidth: 640 }}>
      {st?.error && <div className="alert-err" style={{ marginBottom: 16 }}>{st.error}</div>}
      {st?.ok && <div className="alert-ok">{st.ok}</div>}
      <div className="fg"><label>Username</label><input value={user.username} readOnly /></div>
      <div className="fg"><label>Email *</label><input name="email" type="email" required defaultValue={user.email} /></div>
      <h2 style={{ marginTop: 22 }}>Ganti Password (opsional)</h2>
      <div className="fg"><label>Password Lama</label><input name="lama" type="password" autoComplete="current-password" /></div>
      <div className="fg"><label>Password Baru</label><input name="baru" type="password" minLength={6} autoComplete="new-password" /></div>
      <div className="fg"><label>Konfirmasi Password Baru</label><input name="baru2" type="password" minLength={6} autoComplete="new-password" /></div>
      <button className="btn" disabled={p}>{p ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
    </form>
  );
}
