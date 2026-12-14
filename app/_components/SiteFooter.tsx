const groups = [
  ['Serviços', [
    ['/solicitar', 'Solicitar atestado'],
    ['/consultar', 'Consultar validade'],
    ['/consultar', 'Segunda via'],
    ['/sobre', 'Telemedicina (breve)'],
  ]],
  ['Empresa', [
    ['/sobre', 'Sobre nós'],
    ['/trabalhe-conosco', 'Trabalhe conosco'],
    ['/termos', 'Termos de uso'],
    ['/privacidade', 'Política de privacidade'],
  ]],
  ['Suporte', [
    ['/ajuda', 'Central de ajuda'],
    ['/#faq', 'Perguntas frequentes'],
    ['/contato', 'Contato'],
    ['mailto:contato@atestadorapido.com.br', 'contato@atestadorapido.com.br'],
  ]],
] as const;

const socials = [
  ['Facebook', 'https://www.facebook.com/atestadorapido', 'facebook-23'],
  ['Instagram', 'https://www.instagram.com/atestadorapido', 'instagram-24'],
  ['Twitter', 'https://twitter.com/atestadorapido', 'twitter-25'],
];

export default function SiteFooter({ showSocials = false }: { showSocials?: boolean }) {
  return (
    <footer className="siteFooter">
      <div className="footerInner">
        <div className="footerIntro">
          <a className="brand" href="/"><span className="logo"><img src="/assets/file-text-3.svg" alt="" /></span> Atestado Rápido</a>
          <p>A maior e mais segura plataforma de emissão de atestados médicos online do Brasil. Garantia de autenticidade e validade jurídica para sua tranquilidade.</p>
          {showSocials && <div className="footerSocial">{socials.map(([label, href, icon]) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}><img src={`/assets/${icon}.svg`} alt="" /></a>
          ))}</div>}
        </div>
        {groups.map(([title, entries]) => (
          <nav aria-label={title} key={title}>
            <h2>{title}</h2>
            {entries.map(([href, label]) => <a href={href} key={label}>{label}</a>)}
          </nav>
        ))}
      </div>
      <div className="footerEnd"><span>© 2026 Atestado Rápido. Todos os direitos reservados.</span><span>CNPJ: 00.000.000/0000-00</span></div>
    </footer>
  );
}
