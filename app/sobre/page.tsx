import type { Metadata } from 'next';
import InfoPage from '../_components/InfoPage';

export const metadata: Metadata = { title: 'Sobre Nós - Atestado Rápido | Tecnologia a Serviço da Saúde', description: 'Conheça o Atestado Rápido. Nossa missão é desburocratizar o acesso a documentos médicos no Brasil através de tecnologia segura e legalizada.' };

export default function Sobre() {
  return <InfoPage current="/sobre" eyebrow="Sobre nós" title="Tecnologia a Serviço da Saúde" description="Conheça o Atestado Rápido. Nossa missão é desburocratizar o acesso a documentos médicos no Brasil através de tecnologia segura e legalizada." />;
}
