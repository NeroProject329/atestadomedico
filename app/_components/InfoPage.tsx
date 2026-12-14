import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

export default function InfoPage({ eyebrow, title, description, current }: { eyebrow: string; title: string; description: string; current?: string }) {
  return (
    <>
      <SiteHeader current={current} />
      <main id="conteudo" className="utilityPage infoPage">
        <div className="utilityIntro">
          <a className="back" href="/">← Voltar ao início</a>
          <p className="sectionEyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="utilityGraphic"><img src="/assets/clinica-recepcao.webp" alt="" /></div>
      </main>
      <SiteFooter />
    </>
  );
}
