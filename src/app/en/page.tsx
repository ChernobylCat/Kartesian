import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Kartesian' };

/** English lived here until it became the default at `/`; keep old links working. */
export default function EnglishHome() {
  return (
    <main className="loading-screen">
      <meta httpEquiv="refresh" content="0; url=/?lang=en" />
      <Link href="/?lang=en">Kartesian</Link>
    </main>
  );
}
