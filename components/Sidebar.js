'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/login/actions';
import Icon from '@/components/Icon';
const NAV = [
  ['/dashboard', 'Dashboard', false, 'home'], ['/data-barang', 'Data Barang', true, 'box'], ['/lokasi', 'Lokasi', true, 'pin'], ['/kir', 'KIR Ruangan', false, 'book'], ['/label', 'Cetak Label', true, 'printer'], ['/scan-barang', 'Scan Barang', false, 'scan'], ['/peminjaman', 'Peminjaman', false, 'loan'], ['/opname', 'Stok Opname', false, 'clip'],
  ['/persetujuan', 'Persetujuan', true, 'check'], ['/servis', 'Servis', true, 'tool'], ['/riwayat', 'Riwayat', false, 'history'], ['/laporan', 'Laporan', true, 'chart'], ['/akun', 'Kelola Akun', true, 'users'],
];
export default function Sidebar({ admin, pending = 0, terlambat = 0, servis = 0 }) {
  const path = usePathname();
  return (
    <aside className="sb">
      <div className="bwrap"><img src="/logo-putih.png" alt="Logo Muhammadiyah" /><div><b>Aset Lazismu</b><small>PDM Banyumas</small></div></div>
      {NAV.filter(([, , a]) => admin || !a).map(([href, label, , icon]) => (
        <Link key={href} href={href} className={path.startsWith(href) ? 'on' : ''}>
          <Icon name={icon} />{label}{href === '/persetujuan' && pending > 0 && <span className="nb">{pending}</span>}{href === '/servis' && servis > 0 && <span className="nb">{servis}</span>}{href === '/peminjaman' && terlambat > 0 && <span className="nb">{terlambat}</span>}
        </Link>
      ))}
      <form action={logout}><button type="submit"><Icon name="logout" />Keluar</button></form>
    </aside>
  );
}
