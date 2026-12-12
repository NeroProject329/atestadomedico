import type { Metadata } from 'next';
import InfoPage from '../_components/InfoPage';

export const metadata: Metadata = { title: 'Termos de Uso - Atestado Rápido', description: 'Leia os termos de uso do Atestado Rápido. Conheça as condições e regras para utilização da nossa plataforma de atestados médicos online.' };

export default function Termos() {
  return <InfoPage eyebrow="Legal" title="Termos de Uso" description="Leia os termos de uso do Atestado Rápido. Conheça as condições e regras para utilização da nossa plataforma de atestados médicos online." />;
}
