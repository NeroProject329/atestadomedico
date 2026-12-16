import type { Metadata } from 'next';
import InfoPage from '../_components/InfoPage';

export const metadata: Metadata = { title: 'Política de Privacidade - Atestado Rápido', description: 'Política de privacidade do Atestado Rápido. Saiba como protegemos seus dados pessoais e médicos de acordo com a LGPD.' };

export default function Privacidade() {
  return <InfoPage eyebrow="Legal" title="Política de Privacidade" description="Política de privacidade do Atestado Rápido. Saiba como protegemos seus dados pessoais e médicos de acordo com a LGPD. Para entender onde o fluxo de solicitação pode ser melhorado, registramos a tela acessada e o horário com um identificador aleatório temporário no navegador. Esse registro não inclui os dados pessoais e de saúde preenchidos no formulário." />;
}
