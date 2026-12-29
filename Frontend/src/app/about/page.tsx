import { companyMetadata } from '../_components/CompanyPage';
import { AboutView } from './AboutView';

export const metadata = companyMetadata('about');

export default function Page() {
  return <AboutView />;
}
