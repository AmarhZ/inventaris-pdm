'use client';
export default function PrintButton() {
  return <button type="button" className="btn o noprint" onClick={() => window.print()}>Cetak / PDF</button>;
}
