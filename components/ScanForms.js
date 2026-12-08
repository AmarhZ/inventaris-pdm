'use client';
import { useActionState } from 'react';
import { KATEGORI, cap } from '@/lib/barang';
const Msg = ({ s }) => s?.error ? <div className="alert-err" style={{ margin: '0 0 12px' }}>{s.error}</div> : s?.ok ? <div className="alert-ok">{s.ok}</div> : null;
export function StatusForm({ action, options, current }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa}><Msg s={st} />
      <div className="fg"><label>Status Baru</label><select name="status" defaultValue={current}>{options.map((o) => <option key={o} value={o}>{cap(o)}</option>)}</select></div>
      <div className="fg"><label>Keterangan</label><textarea name="keterangan" rows={2} placeholder="Opsional" /></div>
      <button className="btn" disabled={p}>{p ? 'Menyimpan...' : 'Update Status'}</button>
    </form>
  );
}
export function MutasiForm({ action, dari, opsi }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa} key={st?.ok || 'm'}><Msg s={st} />
      <div className="g2">
        <div className="fg"><label>Lokasi Saat Ini</label><input value={dari} readOnly style={{ background: '#EEF3EC' }} /></div>
        <div className="fg"><label>Pindah Ke *</label><select name="ke_lokasi_id" required defaultValue=""><option value="" disabled>Pilih lokasi</option>{opsi.map((l) => <option key={l.id} value={l.id}>{l.nama}</option>)}</select></div>
      </div>
      <div className="fg"><label>Alasan *</label><textarea name="alasan" rows={2} required /></div>
      <button className="btn o" disabled={p}>{p ? 'Mengirim...' : 'Ajukan Mutasi'}</button>
    </form>
  );
}
export function RequestForm({ action }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa} key={st?.ok || 'f'}><Msg s={st} />
      <div className="fg"><label>Nama Barang *</label><input name="nama_barang" required /></div>
      <div className="g2"><div className="fg"><label>Kategori *</label><select name="kategori">{KATEGORI.map((k) => <option key={k}>{k}</option>)}</select></div>
      <div className="fg"><label>Jumlah *</label><input name="jumlah" type="number" min={1} defaultValue={1} required /></div></div>
      <div className="fg"><label>Alasan *</label><textarea name="alasan" rows={2} required /></div>
      <button className="btn" disabled={p}>{p ? 'Mengirim...' : 'Kirim Request ke Admin'}</button>
    </form>
  );
}
