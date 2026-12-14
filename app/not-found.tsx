import SiteFooter from './_components/SiteFooter';
import SiteHeader from './_components/SiteHeader';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="utilityPage" id="conteudo">
        <div className="utilityIntro">
          <p className="sectionEyebrow">Erro 404</p>
          <h1>Página não encontrada</h1>
          <a className="primary" href="/">Voltar ao início</a>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
