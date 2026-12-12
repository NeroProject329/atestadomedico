import type { Metadata } from 'next';
import InfoPage from '../_components/InfoPage';

export const metadata: Metadata = { title: 'Contato - Atestado Rápido', description: 'Entre em contato com o Atestado Rápido. Tire suas dúvidas, solicite suporte ou envie sugestões.' };

export default function Contato() {
  return <InfoPage eyebrow="Suporte" title="Contato" description="Entre em contato com o Atestado Rápido. Tire suas dúvidas, solicite suporte ou envie sugestões. contato@atestadorapido.com.br" />;
}
