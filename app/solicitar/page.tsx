import type { Metadata } from 'next';
import Funnel from '../funnel';

export const metadata: Metadata = { title: 'Solicitar Atestado Médico Online - Atestado Rápido', description: 'Solicite seu atestado médico online agora. Processo simples e rápido em apenas 5 minutos. Documento válido legalmente assinado por médicos com CRM ativo.' };

export default function Solicitar() {
  return <Funnel startStep={1} />;
}
