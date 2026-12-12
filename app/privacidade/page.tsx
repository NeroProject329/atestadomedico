import type { Metadata } from 'next';
import InfoPage from '../_components/InfoPage';

export const metadata: Metadata = { title: 'Política de Privacidade - Atestado Rápido', description: 'Política de privacidade do Atestado Rápido. Saiba como protegemos seus dados pessoais e médicos de acordo com a LGPD.' };

export default function Privacidade() {
  return <InfoPage eyebrow="Legal" title="Política de Privacidade" description="Política de privacidade do Atestado Rápido. Saiba como protegemos seus dados pessoais e médicos de acordo com a LGPD." />;
}
