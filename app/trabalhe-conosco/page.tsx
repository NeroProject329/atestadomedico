import type { Metadata } from 'next';
import InfoPage from '../_components/InfoPage';

export const metadata: Metadata = { title: 'Trabalhe Conosco - Atestado Rápido', description: 'Junte-se à equipe do Atestado Rápido. Oportunidades de trabalho e parcerias na área de telemedicina.' };

export default function TrabalheConosco() {
  return <InfoPage eyebrow="Empresa" title="Trabalhe Conosco" description="Junte-se à equipe do Atestado Rápido. Oportunidades de trabalho e parcerias na área de telemedicina." />;
}
