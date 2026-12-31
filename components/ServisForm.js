'use client';
import { useActionState } from 'react';
import { JENIS_SERVIS } from '@/lib/barang';
export default function ServisForm({ action, hariIni }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa} key={st?.ok || 's'}>
      {st?.error && <div className="alert-err" style={{ marginBottom: 12 }}>{st.error}</div>}
      {st?.ok && <div className="alert-ok">{st.ok}</div>}
      <div className="g2">
        <div className="fg"><label>Tanggal Servis *</label><input name="tanggal" type="date" max={hariIni} defaultValue={hariIni} required /></div>
        <div className="fg"><label>Jenis *</label><select name="jenis" defaultValue="perbaikan">{Object.entries(JENIS_SERVIS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      </div>
      <div className="g2">
        <div className="fg"><label>Biaya (Rp)</label><input name="biaya" type="number" min={0} defaultValue={0} /></div>
        <div className="fg"><label>Vendor / Teknisi</label><input name="vendor" /></div>
      </div>
      <div className="fg"><label>Keterangan</label><textarea name="keterangan" rows={2} placeholder="Apa yang dikerjakan" /></div>
      <div className="g2">
        <div className="fg"><label>Servis Berikutnya (opsional)</label><input name="berikutnya" type="date" min={hariIni} /></div>
        <div className="fg"><label>&nbsp;</label><label style={{ display: 'flex', gap: 8, alignItems: 'center', textTransform: 'none', letterSpacing: 0, fontSize: 13 }}><input type="checkbox" name="set_baik" style={{ width: 'auto' }} /> Setelah perbaikan, tandai kondisi barang menjadi Baik</label></div>
      </div>
      <button className="btn" disabled={p}>{p ? 'Menyimpan...' : 'Catat Servis'}</button>
    </form>
  );
}
