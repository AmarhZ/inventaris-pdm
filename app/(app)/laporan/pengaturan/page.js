import Link from 'next/link';
import PageTop from '@/components/PageTop';
import SusutForm from '@/components/SusutForm';
import { getCfgSusut } from '@/lib/barang.server';
import { simpanSusut } from './actions';
export const dynamic = 'force-dynamic';
export default async function Pengaturan() {
  const cfg = await getCfgSusut();
  return (
    <>
      <PageTop title="Pengaturan Penyusutan" subtitle="Umur ekonomis dan nilai sisa per kategori"><Link className="btn o" href="/laporan?type=penyusutan">Kembali ke Laporan</Link></PageTop>
      <div className="note">Metode garis lurus. Penyusutan dihitung per bulan penuh sejak tanggal perolehan, sampai mencapai nilai sisa. Angka bawaan hanyalah asumsi awal. Sesuaikan dengan kebijakan akuntansi organisasi Anda.</div>
      <div className="card" style={{ maxWidth: 720 }}><SusutForm action={simpanSusut} cfg={cfg} /></div>
    </>
  );
}
