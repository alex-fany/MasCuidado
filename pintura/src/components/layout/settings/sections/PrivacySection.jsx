import SectionWrapper from '../SectionWrapper';
import { LegalPolicies } from '../../../legal/LegalPolicies';

export default function PrivacySection() {
  return <SectionWrapper compact><div className="py-3"><LegalPolicies /></div></SectionWrapper>;
}
