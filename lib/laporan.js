import { sql } from '@/lib/db';
import { rp, cap, waktu, hariIni, JENIS_SERVIS } from '@/lib/barang';
import { susut } from '@/lib/susut';
export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const TYPES = {
  kategori: { label: 'Per Kategori', head: ['Kategori', 'Jumlah Barang', 'Total Unit', 'Total Nilai', 'Persentase'],
    row: (r, p) => [r.kategori, r.jumlah_barang, r.total_unit, p ? rp(r.total_nilai) : r.total_nilai, r.pct + '%'] },
  lokasi: { label: 'Per Lokasi', head: ['Lokasi', 'Jumlah Barang', 'Total Unit', 'Total Nilai'],
    row: (r, p) => [r.lokasi, r.jumlah_barang, r.total_unit, p ? rp(r.total_nilai) : r.total_nilai] },
  penyusutan: { label: 'Penyusutan', head: ['Kode', 'Nama Barang', 'Kategori', 'Tgl Perolehan', 'Jumlah', 'Harga Perolehan', 'Umur (thn)', 'Akumulasi Penyusutan', 'Nilai Buku'],
    row: (r, p) => [r.kode_barang, r.nama_barang, r.kategori, r.tgl, r.jumlah, p ? rp(r.perolehan) : r.perolehan, r.umur, p ? rp(r.akumulasi) : r.akumulasi, p ? rp(r.nilaiBuku) : r.nilaiBuku] },
  servis: { label: 'Servis', head: ['Tanggal', 'Kode', 'Nama Barang', 'Jenis', 'Vendor', 'Biaya', 'Keterangan'],
    row: (r, p) => [r.tanggal, r.kode_barang, r.nama_barang, JENIS_SERVIS[r.jenis], r.vendor || '-', p ? rp(r.biaya) : r.biaya, r.keterangan || ''] },
  triwulan: { label: 'Mutasi Triwulan', head: ['Tgl Disetujui', 'Kode', 'Nama Barang', 'Jumlah', 'Dari Lokasi', 'Ke Lokasi', 'Alasan', 'Pengaju'],
    row: (r) => [r.tgl, r.kode_barang, r.nama_barang, r.jumlah, r.dari_lokasi, r.ke_lokasi, r.alasan, r.username] },
  peminjaman: { label: 'Peminjaman', head: ['Barang', 'Peminjam', 'Jumlah', 'Tgl Pinjam', 'Tenggat', 'Tgl Kembali', 'Status'],
    row: (r) => [`${r.kode_barang} - ${r.nama_barang}`, r.peminjam, r.jumlah, r.tgl_pinjam, r.tenggat, r.kembali || '-', r.status] },
  rusak: { label: 'Barang Rusak', head: ['Kode', 'Nama Barang', 'Kategori', 'Kondisi', 'Tgl Pembelian', 'Jumlah', 'Harga', 'Total Nilai'],
    row: (r, p) => [r.kode_barang, r.nama_barang, r.kategori, cap(r.kondisi), r.tgl, r.jumlah, p ? rp(r.harga) : r.harga, p ? rp(r.harga * r.jumlah) : r.harga * r.jumlah] },
  perolehan: { label: 'Perolehan Aset', head: ['Bulan', 'Jumlah Barang', 'Total Nilai'],
    row: (r, p) => [r.label, r.jumlah_barang, p ? rp(r.total_nilai) : r.total_nilai] },
  mutasi: { label: 'Mutasi Barang', head: ['Tanggal', 'Barang', 'Dari', 'Ke', 'Alasan', 'Status', 'Pengaju'],
    row: (r, p) => [p ? waktu(r.created_at) : new Date(r.created_at).toISOString().slice(0, 16).replace('T', ' '), `${r.kode_barang} - ${r.nama_barang}`, r.dari_lokasi, r.ke_lokasi, r.alasan, cap(r.status), r.username] },
};
export async function getLaporan(type, { tahun, kategori, kondisi, triwulan }) {
  if (type === 'kategori') {
    const rows = await sql`SELECT kategori, COUNT(*)::int AS jumlah_barang, COALESCE(SUM(jumlah),0)::int AS total_unit, COALESCE(SUM(harga*jumlah),0)::float AS total_nilai
      FROM barang WHERE status='aktif' AND (${kategori}='' OR kategori=${kategori}) AND (${kondisi}='' OR kondisi=${kondisi}) GROUP BY kategori ORDER BY total_nilai DESC`;
    const tot = rows.reduce((a, r) => a + r.total_nilai, 0);
    return rows.map((r) => ({ ...r, pct: tot ? Math.round((r.total_nilai / tot) * 1000) / 10 : 0 }));
  }
  if (type === 'penyusutan') {
    const [rows, cfg] = await Promise.all([
      sql`SELECT kode_barang, nama_barang, kategori, jumlah, harga::float AS harga, to_char(tanggal_pembelian, 'YYYY-MM-DD') AS tgl FROM barang WHERE status = 'aktif' AND (${kategori} = '' OR kategori = ${kategori}) ORDER BY kategori, kode_barang`,
      sql`SELECT kategori, umur_tahun, residu_persen FROM kategori_susut`,
    ]);
    const m = Object.fromEntries(cfg.map((c) => [c.kategori, c])), now = hariIni();
    return rows.map((r) => ({ ...r, ...susut(r, m[r.kategori], now) }));
  }
  if (type === 'servis') {
    return sql`SELECT to_char(s.tanggal, 'YYYY-MM-DD') AS tanggal, b.kode_barang, b.nama_barang, s.jenis, s.vendor, s.biaya::float AS biaya, s.keterangan FROM servis s JOIN barang b ON b.id = s.barang_id
      WHERE EXTRACT(YEAR FROM s.tanggal) = ${tahun} ORDER BY s.tanggal DESC, s.id DESC`;
  }
  if (type === 'triwulan') {
    const bulan = (triwulan - 1) * 3 + 1;
    return sql`SELECT to_char(m.updated_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS tgl, b.kode_barang, b.nama_barang, b.jumlah, m.dari_lokasi, m.ke_lokasi, m.alasan, m.username
      FROM mutasi m JOIN barang b ON b.id = m.barang_id
      WHERE m.status = 'disetujui' AND (m.updated_at AT TIME ZONE 'Asia/Jakarta')::date >= make_date(${tahun}::int, ${bulan}::int, 1)
        AND (m.updated_at AT TIME ZONE 'Asia/Jakarta')::date < (make_date(${tahun}::int, ${bulan}::int, 1) + interval '3 months')::date
      ORDER BY m.updated_at, m.id`;
  }
  if (type === 'peminjaman') {
    return sql`SELECT b.kode_barang, b.nama_barang, p.peminjam, p.jumlah, to_char(p.tgl_pinjam, 'YYYY-MM-DD') AS tgl_pinjam, to_char(p.tenggat, 'YYYY-MM-DD') AS tenggat,
      to_char(p.tgl_kembali AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS kembali,
      CASE WHEN p.tgl_kembali IS NOT NULL THEN 'Dikembalikan' WHEN p.tenggat < (now() AT TIME ZONE 'Asia/Jakarta')::date THEN 'Terlambat' ELSE 'Dipinjam' END AS status
      FROM peminjaman p JOIN barang b ON b.id = p.barang_id WHERE EXTRACT(YEAR FROM p.tgl_pinjam) = ${tahun} ORDER BY p.tgl_pinjam DESC, p.id DESC`;
  }
  if (type === 'lokasi') {
    return sql`SELECT COALESCE(l.nama, 'Belum diatur') AS lokasi, COUNT(b.id)::int AS jumlah_barang, COALESCE(SUM(b.jumlah),0)::int AS total_unit, COALESCE(SUM(b.harga*b.jumlah),0)::float AS total_nilai
      FROM barang b LEFT JOIN lokasi l ON l.id = b.lokasi_id WHERE b.status='aktif' AND (${kategori}='' OR b.kategori=${kategori}) GROUP BY 1 ORDER BY total_nilai DESC`;
  }
  if (type === 'rusak') {
    const rows = await sql`SELECT kode_barang, nama_barang, kategori, kondisi, to_char(tanggal_pembelian,'YYYY-MM-DD') AS tgl, jumlah, harga::float AS harga FROM barang
      WHERE status='aktif' AND (${kategori}='' OR kategori=${kategori})
      AND (CASE WHEN ${kondisi}='' THEN kondisi IN ('rusak ringan','rusak berat','rusak','perlu perbaikan') ELSE kondisi=${kondisi} END) ORDER BY kategori, nama_barang`;
    return rows;
  }
  if (type === 'perolehan') {
    const rows = await sql`SELECT EXTRACT(MONTH FROM tanggal_pembelian)::int AS bulan, COUNT(*)::int AS jumlah_barang, COALESCE(SUM(harga*jumlah),0)::float AS total_nilai
      FROM barang WHERE status='aktif' AND EXTRACT(YEAR FROM tanggal_pembelian)=${tahun} AND (${kategori}='' OR kategori=${kategori}) GROUP BY 1`;
    return BULAN.map((b, i) => { const r = rows.find((x) => x.bulan === i + 1); return { label: `${b} ${tahun}`, jumlah_barang: r?.jumlah_barang || 0, total_nilai: r?.total_nilai || 0 }; });
  }
  return sql`SELECT m.created_at, m.dari_lokasi, m.ke_lokasi, m.alasan, m.status, m.username, b.nama_barang, b.kode_barang FROM mutasi m JOIN barang b ON b.id=m.barang_id
    WHERE EXTRACT(YEAR FROM m.created_at)=${tahun} ORDER BY m.created_at DESC`;
}
export function parseParams(sp) {
  const type = TYPES[sp.type] ? sp.type : 'kategori';
  const y = parseInt(sp.tahun, 10);
  const t = parseInt(sp.triwulan, 10), nowQ = Math.ceil(Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta', month: 'numeric' })) / 3);
  return { type, tahun: y >= 2000 && y <= 2100 ? y : new Date().getFullYear(), triwulan: t >= 1 && t <= 4 ? t : nowQ, kategori: sp.kategori || '', kondisi: sp.kondisi || '' };
}
