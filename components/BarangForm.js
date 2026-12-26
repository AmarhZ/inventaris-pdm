'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import { KATEGORI, KONDISI, cap } from '@/lib/barang';
const F = ({ v, name, label, type = 'text', req, ...p }) => (
  <div className="fg"><label>{label}{req && ' *'}</label><input name={name} type={type} required={req} defaultValue={v[name] ?? ''} {...p} /></div>
);
const S = ({ v, name, label, opts }) => (
  <div className="fg"><label>{label} *</label><select name={name} required defaultValue={v[name] ?? opts[0]}>{opts.map((o) => <option key={o} value={o}>{cap(o)}</option>)}</select></div>
);
export default function BarangForm({ action, barang = {}, label, lokasi = [] }) {
  const [state, formAction, pending] = useActionState(action, null);
  const v = state?.values || barang;
  return (
    <form action={formAction} className="card">
      {state?.error && <div className="alert-err" style={{ marginBottom: 16 }}>{state.error}</div>}
      <div className="g2">
        <div>
          <F v={v} name="nama_barang" label="Nama Barang" req />
          <S v={v} name="kategori" label="Kategori" opts={KATEGORI} />
          <F v={v} name="tanggal_pembelian" label="Tanggal Pembelian" type="date" req defaultValue={state?.values?.tanggal_pembelian || barang.tgl || new Date().toISOString().slice(0, 10)} />
          <F v={v} name="unit" label="Unit" req placeholder="Unit, Lusin, Buah..." />
          <div className="fg"><label>Detail / Spesifikasi</label><textarea name="detail" rows={4} defaultValue={v.detail ?? ''} /></div>
        </div>
        <div>
          <F v={v} name="jumlah" label="Jumlah" type="number" min={1} req defaultValue={v.jumlah ?? 1} />
          <F v={v} name="vendor" label="Vendor / Supplier" />
          <F v={v} name="harga" label="Harga satuan (Rp)" type="number" min={0} req defaultValue={v.harga ? Math.round(v.harga) : ''} />
          <S v={v} name="kondisi" label="Kondisi" opts={KONDISI.filter((k) => k !== 'dipinjam' || v.kondisi === 'dipinjam')} />
          <div className="fg"><label>Lokasi *</label><select name="lokasi_id" required defaultValue={String(v.lokasi_id ?? '')}><option value="">Pilih lokasi</option>{lokasi.map((l) => <option key={l.id} value={l.id}>{l.nama}</option>)}</select></div>
          {barang.kode_barang && <div className="fg"><label>Kode Barang</label><input value={barang.kode_barang} readOnly /></div>}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn" disabled={pending} style={{ cursor: 'pointer' }}>{pending ? 'Menyimpan...' : label}</button>
        <Link className="btn o" href={barang.id ? `/data-barang/${barang.id}` : '/data-barang'}>Batal</Link>
      </div>
    </form>
  );
}
