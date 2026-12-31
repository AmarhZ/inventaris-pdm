// Penyusutan garis lurus per bulan penuh sejak tanggal perolehan.
// akumulasi = (harga x (1 - residu%)) x bulan berjalan / (umur x 12), maksimal sebesar nilai yang dapat disusutkan.
export const DEFAULT_CFG = { umur_tahun: 4, residu_persen: 0 };
export function bulanBerjalan(tgl, now) {
  const [y1, m1, d1] = String(tgl).slice(0, 10).split('-').map(Number), [y2, m2, d2] = String(now).slice(0, 10).split('-').map(Number);
  if (!y1 || !y2) return 0;
  return Math.max(0, (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0));
}
export function susut({ harga, jumlah, tgl }, cfg, now) {
  const { umur_tahun: umur, residu_persen: residu } = { ...DEFAULT_CFG, ...(cfg || {}) };
  const bulan = bulanBerjalan(tgl, now);
  const dasar = harga * (1 - residu / 100);
  const akumUnit = Math.min(dasar, (dasar * bulan) / (umur * 12));
  return {
    umur, residu, bulan,
    perolehan: Math.round(harga * jumlah), akumulasi: Math.round(akumUnit * jumlah), nilaiBuku: Math.round((harga - akumUnit) * jumlah),
    persen: dasar > 0 ? Math.min(100, Math.round((akumUnit / dasar) * 100)) : 0, penuh: bulan >= umur * 12,
  };
}
export function totalBuku(rows, cfgMap, now) {
  return rows.reduce((a, r) => a + susut(r, cfgMap[r.kategori], now).nilaiBuku, 0);
}
