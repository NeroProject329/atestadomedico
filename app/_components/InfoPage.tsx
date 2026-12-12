export default function InfoPage({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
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
      <div className="sectionHead">
        <span className="sectionEyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </main>
    <footer>
      <div className="footerInner">
        <div>
          <a className="brand" href="/"><span className="logo"><span className="assetIcon" style={{ maskImage: 'url(/assets/file-text-3.svg)', WebkitMaskImage: 'url(/assets/file-text-3.svg)' }} /></span> Atestado Rápido</a>
          <p>A maior e mais segura plataforma de emissão de atestados médicos online do Brasil. Garantia de autenticidade e validade jurídica para sua tranquilidade.</p>
        </div>
        <div><h4>SERVIÇOS</h4><nav><a className="footerReference" href="/solicitar">Solicitar Atestado</a><a className="footerReference" href="/consultar">Consultar Validade</a><a className="footerReference" href="/consultar">Segunda Via</a><a className="footerReference" href="/sobre">Telemedicina (Breve)</a></nav></div>
        <div><h4>EMPRESA</h4><nav><a className="footerReference" href="/sobre">Sobre Nós</a><a className="footerReference" href="/termos">Termos de Uso</a><a className="footerReference" href="/privacidade">Privacidade</a><a className="footerReference" href="/trabalhe-conosco">Trabalhe Conosco</a></nav></div>
        <div><h4>SUPORTE</h4><nav><a className="footerReference" href="/ajuda">Central de Ajuda</a><a className="footerReference" href="/ajuda#faq">FAQ</a><a className="footerReference" href="/contato">Contato</a><a className="footerReference" href="mailto:contato@atestadorapido.com.br">contato@atestadorapido.com.br</a></nav></div>
        <div><h4>Legal</h4><a className="footerReference" href="/termos">Termos de Uso</a><a className="footerReference" href="/privacidade">Política de Privacidade</a></div>
      </div>
      <div className="footerEnd">© 2026 Atestado Rápido. Todos os direitos reservados. CNPJ: 00.000.000/0000-00 <span className="footerSecure">100% SEGURO</span></div>
    </footer>
  </>;
}
