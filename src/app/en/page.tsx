import LandingPage from '@/features/landing/LandingPage';
import { landingMetadata, landingViewport } from '@/features/landing/metadata';

export const metadata = landingMetadata('en');
export const viewport = landingViewport;

export default function EnglishHome() {
  return <LandingPage locale="en" />;
}
