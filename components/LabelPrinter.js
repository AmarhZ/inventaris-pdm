'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
const MAX = 300;
export default function LabelPrinter({ items, initial }) {
  const [sel, setSel] = useState(() => new Set(initial));
  const [cols, setCols] = useState(3);
  const [qr, setQr] = useState({});
  const chosen = items.filter((i) => sel.has(i.id)).slice(0, MAX);
  useEffect(() => {
    let off = false;
    (async () => {
      const m = {};
      for (const i of chosen) if (!qr[i.kode]) m[i.kode] = await QRCode.toDataURL(JSON.stringify({ kode: i.kode }), { width: 240, margin: 1 });
      if (!off && Object.keys(m).length) setQr((p) => ({ ...p, ...m }));
    })();
    return () => { off = true; };
  }, [sel]); // eslint-disable-line
  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return (
    <div className="labelpage">
      <div className="card lpick noprint" style={{ marginBottom: 16 }}>
        <h2>Pilih Barang ({sel.size} dipilih{sel.size > MAX ? `, hanya ${MAX} pertama dicetak` : ''})</h2>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
          <button type="button" className="btn o" onClick={() => setSel(new Set(items.map((i) => i.id)))}>Pilih Semua</button>
          <button type="button" className="btn o" onClick={() => setSel(new Set())}>Kosongkan</button>
          <label style={{ fontWeight: 700, fontSize: 13 }}>Kolom per baris&nbsp;
            <select value={cols} onChange={(e) => setCols(Number(e.target.value))} style={{ padding: '8px 10px', border: '2px solid #8fa889', borderRadius: 6, font: 'inherit' }}>{[2, 3, 4].map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <button type="button" className="btn" disabled={!chosen.length} onClick={() => window.print()}>Cetak {chosen.length} Label</button>
        </div>
        <div className="sc" style={{ maxHeight: 320, overflowY: 'auto' }}><table>
          <thead><tr><th style={{ width: 40 }} /><th>Kode</th><th>Nama Barang</th><th>Kategori</th><th>Lokasi</th></tr></thead>
          <tbody>{items.length ? items.map((i) => (
            <tr key={i.id}><td><input type="checkbox" checked={sel.has(i.id)} onChange={() => toggle(i.id)} aria-label={`Pilih ${i.kode}`} /></td><td><b>{i.kode}</b></td><td>{i.nama}</td><td>{i.kategori}</td><td>{i.lokasi || '-'}</td></tr>
          )) : <tr><td colSpan={5} style={{ textAlign: 'center', color: '#5c6b5c' }}>Tidak ada barang untuk filter ini</td></tr>}</tbody>
        </table></div>
      </div>
      <div className="lsheet" style={{ '--cols': cols }}>
        {chosen.map((i) => (
          <div className="lbl" key={i.id}>
            {qr[i.kode] ? <img src={qr[i.kode]} alt={`QR ${i.kode}`} /> : <div className="lbl-ph" />}
            <div className="lbl-t"><small>ASET LAZISMU PDM BANYUMAS</small><b>{i.kode}</b><span>{i.nama}</span><em>{i.lokasi || 'Belum diatur'} · {i.kategori}</em></div>
          </div>
        ))}
      </div>
    </div>
  );
}
