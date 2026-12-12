import type { Metadata } from 'next';
import InfoPage from '../_components/InfoPage';

export const metadata: Metadata = { title: 'Central de Ajuda - Atestado Rápido', description: 'Encontre respostas para suas dúvidas sobre atestado médico online. Perguntas frequentes e suporte completo.' };

export default function Ajuda() {
  return <InfoPage eyebrow="Central de Ajuda" title="Dúvidas Frequentes" description="Encontre respostas para suas dúvidas sobre atestado médico online. Perguntas frequentes e suporte completo." />;
}
