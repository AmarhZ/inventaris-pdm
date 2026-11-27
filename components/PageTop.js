import Link from 'next/link';
import { getSession } from '@/lib/session';
export default async function PageTop({ title, subtitle, children }) {
  const s = await getSession();
  return (
    <div className="top">
      <div><h1>{title}</h1><p>{subtitle}</p></div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        {children}
        <Link href="/profil" className="me" title="Profil saya" style={{ textDecoration: 'none', color: 'inherit' }}><div className="av">{s?.username?.[0]?.toUpperCase()}</div>{s?.username}</Link>
      </div>
    </div>
  );
}
