import LandingPage from '@/features/landing/LandingPage';
import { landingMetadata } from '@/features/landing/metadata';

export const metadata = landingMetadata('en');

export default function EnglishHome() {
  return <LandingPage locale="en" />;
}
