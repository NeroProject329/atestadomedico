import type { Metadata } from 'next';
import { BASE_ATTESTADO_PRICE, formatCurrency } from './lib/pricing';
import './globals.css';
export const metadata: Metadata = {
  title: 'Atestado Médico Online 24/7 - Em 5 Minutos | Atestado Rápido',
  icons: { icon: { url: '/assets/logo-png.png', type: 'image/png', sizes: '1254x1254' } },
  description: `Obtenha seu atestado médico online agora por apenas ${formatCurrency(BASE_ATTESTADO_PRICE)}. Simples, rápido e confiável. Documentos assinados por médicos brasileiros com CRM ativo. Válido legalmente.`
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>}
