'use client';
import { useState } from 'react';
import SiteHeader from '../_components/SiteHeader';
import SiteFooter from '../_components/SiteFooter';

export default function Consulta() {
  const [value, setValue] = useState(''), [searched, setSearched] = useState(false);
  const format = (v: string) => { const d = v.replace(/\D/g, '').slice(0, 11); return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join('.') + (d.length > 9 ? '-' + d.slice(9) : ''); };
  return <>
    <SiteHeader current="/consultar" />
    <main className="utilityPage lookupPage" id="conteudo">
      <div className="utilityIntro">
        <a className="back" href="/">← Voltar ao início</a>
        <p className="sectionEyebrow">Consulta de validade</p>
        <h1>Consultar atestados</h1>
        <p>Informe seu CPF para acessar e baixar seus documentos originais.</p>
      </div>
      <form className="panel fields lookupForm" onSubmit={e => { e.preventDefault(); setSearched(true); }}>
        <h2>Localize seu documento</h2>
        <label>CPF cadastrado<input value={value} onChange={e => { setValue(format(e.target.value)); setSearched(false); }} placeholder="000.000.000-00" inputMode="numeric" autoComplete="off" maxLength={14} /></label>
        <button type="submit" className="primary full" disabled={value.length !== 14}>Localizar Meus Atestados</button>
        {searched && <div role="status" className="notice"><strong>Atestado não encontrado</strong><br />Não conseguimos localizar o atestado solicitado.</div>}
      </form>
    </main>
    <SiteFooter />
  </>;
}
