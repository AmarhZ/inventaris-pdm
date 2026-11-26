import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
const font = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font' });
export const metadata = { title: 'Aset Lazismu PDM Banyumas', description: 'Sistem inventaris aset' };
export default function RootLayout({ children }) {
  return <html lang="id"><body className={font.variable}>{children}</body></html>;
}
