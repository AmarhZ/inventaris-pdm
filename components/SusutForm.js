'use client';
import { useActionState } from 'react';
import { KATEGORI } from '@/lib/barang';
export default function SusutForm({ action, cfg }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa}>
      {st?.error && <div className="alert-err" style={{ marginBottom: 12 }}>{st.error}</div>}
      {st?.ok && <div className="alert-ok">{st.ok}</div>}
      <div className="sc"><table>
        <thead><tr><th>Kategori</th><th>Umur Ekonomis (tahun)</th><th>Nilai Sisa (% dari harga)</th></tr></thead>
        <tbody>{KATEGORI.map((k, i) => (
          <tr key={k}><td><b>{k}</b></td>
            <td><input name={`umur_${i}`} type="number" min={1} max={50} defaultValue={cfg[k]?.umur_tahun ?? 4} required style={{ width: 120, padding: 8, border: '2px solid #8fa889', borderRadius: 6, font: 'inherit' }} /></td>
            <td><input name={`residu_${i}`} type="number" min={0} max={90} defaultValue={cfg[k]?.residu_persen ?? 0} required style={{ width: 120, padding: 8, border: '2px solid #8fa889', borderRadius: 6, font: 'inherit' }} /></td></tr>
        ))}</tbody>
      </table></div>
      <button className="btn" style={{ marginTop: 14 }} disabled={p}>{p ? 'Menyimpan...' : 'Simpan Pengaturan'}</button>
    </form>
  );
}
