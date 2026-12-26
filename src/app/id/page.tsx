import LandingPage from '@/features/landing/LandingPage';
import { landingMetadata, landingViewport } from '@/features/landing/metadata';

export const metadata = landingMetadata('id');
export const viewport = landingViewport;

export default function IndonesianHome() {
  return <LandingPage locale="id" />;
}
