'use client';
import { useState } from 'react';

export default function Consulta() {
  const [value, setValue] = useState(''), [searched, setSearched] = useState(false);
  const format = (v: string) => { const d = v.replace(/\D/g, '').slice(0, 11); return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join('.') + (d.length > 9 ? '-' + d.slice(9) : ''); };
  return <>
    <header>
      <nav className="nav">
        <a className="brand consultBrand" href="/"><span className="logo"><span className="assetIcon" style={{ maskImage: 'url(/assets/file-text-3.svg)', WebkitMaskImage: 'url(/assets/file-text-3.svg)' }} /></span>Atestado Rápido</a>
        <div className="navlinks"><a href="/">Início</a><a href="/consultar">Consultar Validade</a><a href="/sobre">Sobre Nós</a></div>
        <div className="navright"><a className="navplain" href="/consultar">Consultar</a><a className="primary small" href="/solicitar">Solicitar Agora</a></div>
      </nav>
    </header>
    <main className="consultStudy">
      <a className="back" href="/">← Voltar ao início</a>
      <div className="consultIcon" aria-hidden="true"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg></div>
      <h1>Consultar Atestados</h1>
      <p>Informe seu CPF para acessar e baixar seus documentos originais.</p>
      <form className="panel fields" onSubmit={e => { e.preventDefault(); setSearched(true); }}>
        <label>CPF cadastrado<input value={value} onChange={e => { setValue(format(e.target.value)); setSearched(false); }} placeholder="000.000.000-00" inputMode="numeric" autoComplete="off" maxLength={14} /></label>
        <button type="submit" className="primary full" disabled={value.length !== 14}>Localizar Meus Atestados</button>
        {searched && <div role="status" className="notice"><strong>Atestado não encontrado</strong><br />Não conseguimos localizar o atestado solicitado.</div>}
      </form>
    </main>
    <footer>
      <div className="footerInner">
        <div><div className="brand"><span className="logo"><span className="assetIcon" style={{ maskImage: 'url(/assets/file-text-3.svg)', WebkitMaskImage: 'url(/assets/file-text-3.svg)' }} /></span> Atestado Rápido</div><p>A maior e mais segura plataforma de emissão de atestados médicos online do Brasil. Garantia de autenticidade e validade jurídica para sua tranquilidade.</p></div>
        <div><h4>SERVIÇOS</h4><nav><a className="footerReference" href="/solicitar">Solicitar Atestado</a><a className="footerReference" href="/consultar">Consultar Validade</a><a className="footerReference" href="/consultar">Segunda Via</a><a className="footerReference" href="/sobre">Telemedicina (Breve)</a></nav></div>
        <div><h4>EMPRESA</h4><nav><a className="footerReference" href="/sobre">Sobre Nós</a><a className="footerReference" href="/termos">Termos de Uso</a><a className="footerReference" href="/privacidade">Privacidade</a><a className="footerReference" href="/trabalhe-conosco">Trabalhe Conosco</a></nav></div>
        <div><h4>SUPORTE</h4><nav><a className="footerReference" href="/ajuda">Central de Ajuda</a><a className="footerReference" href="/ajuda#faq">FAQ</a><a className="footerReference" href="/contato">Contato</a><a className="footerReference" href="mailto:contato@atestadorapido.com.br">contato@atestadorapido.com.br</a></nav></div>
        <div><h4>Legal</h4><a className="footerReference" href="/termos">Termos de Uso</a><a className="footerReference" href="/privacidade">Política de Privacidade</a></div>
      </div>
      <div className="footerEnd">© 2026 Atestado Rápido. Todos os direitos reservados. CNPJ: 00.000.000/0000-00 <span className="footerSecure">100% SEGURO</span></div>
    </footer>
  </>;
}
