import LandingPage from '@/features/landing/LandingPage';
import { landingMetadata } from '@/features/landing/metadata';

export const metadata = landingMetadata('id');

export default function Home() {
  return <LandingPage locale="id" />;
}
