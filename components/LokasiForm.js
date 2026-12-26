'use client';
import { useActionState } from 'react';
import Link from 'next/link';
export default function LokasiForm({ action, lokasi, label }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa} key={st?.ok || 'l'}>
      {st?.error && <div className="alert-err" style={{ marginBottom: 12 }}>{st.error}</div>}
      {st?.ok && <div className="alert-ok">{st.ok}</div>}
      <div className="fg"><label>Nama Lokasi *</label><input name="nama" required defaultValue={st?.values?.nama ?? lokasi?.nama ?? ''} /></div>
      <div className="fg"><label>Penanggung Jawab Ruangan</label><input name="penanggung_jawab" defaultValue={st?.values?.penanggung_jawab ?? lokasi?.penanggung_jawab ?? ''} placeholder="Opsional, tampil di KIR" /></div>
      <div style={{ display: 'flex', gap: 10 }}><button className="btn" disabled={p}>{p ? 'Menyimpan...' : label}</button>{lokasi && <Link className="btn o" href="/lokasi">Batal</Link>}</div>
    </form>
  );
}
