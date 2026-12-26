import type { Metadata } from 'next';
import NotFoundView from '@/features/landing/NotFoundView';

export const metadata: Metadata = { title: 'Page not found · Kartesian' };

export default function NotFound() {
  return <NotFoundView />;
}
