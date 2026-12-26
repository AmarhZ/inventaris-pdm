'use client';
import { useActionState } from 'react';
export default function PinjamForm({ action, maks, defNama, minTgl, defTgl, maksTgl }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa} key={st?.ok || 'p'}>
      {st?.error && <div className="alert-err" style={{ marginBottom: 12 }}>{st.error}</div>}
      {st?.ok && <div className="alert-ok">{st.ok}</div>}
      <div className="g2">
        <div className="fg"><label>Nama Peminjam *</label><input name="peminjam" required defaultValue={defNama} /></div>
        <div className="fg"><label>Jumlah (maks {maks}) *</label><input name="jumlah" type="number" min={1} max={maks} defaultValue={1} required /></div>
      </div>
      <div className="g2">
        <div className="fg"><label>Tenggat Kembali *</label><input name="tenggat" type="date" min={minTgl} max={maksTgl} defaultValue={defTgl} required /></div>
        <div className="fg"><label>Catatan</label><input name="catatan" placeholder="Opsional, mis. untuk acara" /></div>
      </div>
      <button className="btn" disabled={p}>{p ? 'Menyimpan...' : 'Catat Peminjaman'}</button>
    </form>
  );
}
