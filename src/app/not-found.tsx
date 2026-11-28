import type { Metadata } from 'next';
import NotFoundView from '@/features/landing/NotFoundView';

export const metadata: Metadata = { title: 'Halaman tidak ditemukan · Kartesian' };

export default function NotFound() {
  return <NotFoundView />;
}
