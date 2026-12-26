import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Kartesian — Coordinate editor',
  description:
    'A precise coordinate print editor for A4, F4, Letter, Legal and custom sizes. Place text and images, follow a guide PDF, then print or export locally.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icons/app-icon.svg', apple: '/icons/app-icon.svg' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#2563eb' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
