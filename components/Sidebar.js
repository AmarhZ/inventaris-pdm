'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/login/actions';
const NAV = [
  ['/dashboard', 'Dashboard', false], ['/data-barang', 'Data Barang', true], ['/lokasi', 'Lokasi', true], ['/scan-barang', 'Scan Barang', false],
  ['/persetujuan', 'Persetujuan', true], ['/riwayat', 'Riwayat', false], ['/laporan', 'Laporan', true], ['/akun', 'Kelola Akun', true],
];
export default function Sidebar({ admin, pending = 0 }) {
  const path = usePathname();
  return (
    <aside className="sb">
      <div className="bwrap"><img src="/logo-putih.png" alt="Logo Muhammadiyah" /><div><b>Aset Lazismu</b><small>PDM Banyumas</small></div></div>
      {NAV.filter(([, , a]) => admin || !a).map(([href, label]) => (
        <Link key={href} href={href} className={path.startsWith(href) ? 'on' : ''}>
          {label}{href === '/persetujuan' && pending > 0 && <span className="nb">{pending}</span>}
        </Link>
      ))}
      <form action={logout}><button type="submit">Keluar</button></form>
    </aside>
  );
}
