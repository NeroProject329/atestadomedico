'use client';
import { useEffect, useRef, useState } from 'react';
import SiteHeader from './_components/SiteHeader';
import SiteFooter from './_components/SiteFooter';
import { ReasonPicker, SymptomDatePicker } from './_components/ClinicPickers';
import { CopyPixLine, PixPaymentBox, PixQr, usePixPayment } from './components/PixPayment';
import { BASE_ATTESTADO_PRICE, formatCurrency as currency } from './lib/pricing';
import { recordFunnelStages, resetFunnelAttempt } from './lib/funnel-analytics';

const emptyDetails = { cpf: '', name: '', email: '', phone: '', city: '', state: '' };
type Details = typeof emptyDetails;

function formatCPF(value: string) {
  const d = value.replace(/\D/g, '').slice(0, 11);
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join('.') + (d.length > 9 ? '-' + d.slice(9) : '');
}

function formatPhone(value: string) {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (!d) return '';
  if (d.length <= 2) return '(' + d;
  const n = d.slice(2), split = n.length > 8 ? 5 : 4;
  return '(' + d.slice(0, 2) + ') ' + n.slice(0, split) + (n.length > split ? '-' + n.slice(split) : '');
}

const stateNames: Record<string, string> = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };
const states = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
const steps = ['Problema', 'Médico', 'Sintomas', 'Avaliação', 'Dados', 'Finalização'];
const issues = ['Sintoma de coronavírus', 'Estresse', 'Enxaqueca', 'Dor nas costas', 'Cólica menstrual', 'Cistite', 'Outros', 'Resfriado / gripe', 'Gastroenterite'];
const issueIcons: Record<string, string> = { 'Sintoma de coronavírus': 'issue-ghost', 'Estresse': 'issue-zap', 'Enxaqueca': 'issue-brain', 'Dor nas costas': 'issue-activity', 'Cólica menstrual': 'issue-baby', 'Cistite': 'issue-activity', 'Outros': 'issue-circle-plus', 'Resfriado / gripe': 'issue-thermometer', 'Gastroenterite': 'issue-activity' };
const symptoms = ['Febre', 'Náusea', 'Diarreia', 'Tosse sem catarro', 'Tosse com catarro', 'Mal-estar', 'Fadiga', 'Pressão arterial elevada', 'O corpo não pode se mover livremente', 'Evento estressante na vida', 'Distúrbio do sono'];

const reviews = [
  { name: 'Roberto Almeida', when: 'há 2 semanas', text: 'Excelente alternativa para quem não pode se deslocar até uma clínica. Processo seguro e documento aceito sem problemas pelo meu empregador.' },
  { name: 'Ana Beatriz Costa', when: 'há 1 semana', text: 'Fiquei surpresa com a rapidez. Em menos de 10 minutos já estava com o PDF em mãos. Muito prático e confiável!' },
  { name: 'Marcos Oliveira', when: 'há 3 dias', text: 'O suporte via WhatsApp foi muito atencioso quando tive uma dúvida sobre o QR Code. O atestado é totalmente oficial.' },
  { name: 'Juliana Mendes', when: 'há 5 dias', text: 'Sistema intuitivo e muito rápido. Salvou meu dia pois estava com muita febre e não conseguia dirigir até o hospital.' },
  { name: 'Ricardo Souza', when: 'há 4 dias', text: 'Preço justo pela conveniência. O documento vem com assinatura digital ICP-Brasil, o que dá total segurança jurídica.' },
  { name: 'Carla Ferreira', when: 'há 6 dias', text: 'Segunda vez que utilizo e o padrão continua alto. Recomendo para quem busca agilidade e seriedade.' },
  { name: 'Fernando Lima', when: 'há 2 dias', text: 'Muito melhor que ficar horas em uma sala de espera. O médico foi muito criterioso na avaliação do questionário.' },
  { name: 'Patrícia Gomes', when: 'há 1 dia', text: 'Rápido, fácil e seguro. O atestado foi validado pela empresa imediatamente através do código de verificação.' }
];

const faqs: Array<[string, string]> = [
  ['O atestado médico online é válido legalmente?', 'Sim, o atestado médico digital é válido legalmente em todo o território nacional, conforme a Resolução CFM nº 2.299/21. Ele possui assinatura digital com certificado ICP-Brasil, garantindo sua autenticidade e validade jurídica para fins trabalhistas e estudantis.'],
  ['Quanto tempo leva para receber o atestado médico online?', 'O processo é muito rápido. Após o preenchimento do questionário e aprovação médica, o documento é emitido em cerca de 5 a 10 minutos e enviado diretamente para o seu e-mail ou WhatsApp.'],
  ['Por quanto tempo posso me afastar com o atestado médico online?', 'O período de afastamento depende da avaliação médica e dos sintomas relatados. Nossos médicos podem emitir atestados de horas ou dias, conforme a necessidade clínica de cada caso.'],
  ['E se meu empregador não aceitar o atestado médico online?', 'Por lei, as empresas são obrigadas a aceitar atestados médicos digitais válidos, desde que contenham a assinatura digital certificada. Caso haja recusa indevida, nosso suporte jurídico pode orientar sobre como proceder.'],
  ['Preciso fazer uma consulta por vídeo para conseguir um atestado online?', 'Nem sempre. Em muitos casos, a avaliação pode ser feita através de telemedicina assíncrona (questionário detalhado), conforme permitido pela legislação vigente. Se o médico julgar necessário, uma videochamada poderá ser solicitada.'],
  ['Como funciona o pagamento para atestado médico online?', 'O pagamento é realizado de forma segura através do nosso site, aceitando cartões de crédito, débito e PIX. O valor é único e cobre todo o processo de avaliação e emissão do documento.'],
  ['Posso pagar o atestado médico online com boleto bancário?', 'Verifique as opções de pagamento disponíveis no momento da solicitação. Geralmente priorizamos PIX e cartão para garantir a agilidade no atendimento, já que boletos podem levar dias para compensar.'],
  ['Como funciona a política de reembolso para atestado médico online?', 'Caso o médico avalie que não há necessidade de emissão de atestado após a análise, ou se houver algum problema técnico impeditivo, garantimos o reembolso integral do valor pago.'],
  ['Quem são os médicos que emitem os atestados online?', 'Trabalhamos apenas com médicos devidamente registrados no Conselho Regional de Medicina (CRM), com especialidades variadas para atender diferentes tipos de sintomas e necessidades.'],
  ['Os médicos que emitem atestados online são licenciados?', 'Sim, todos os profissionais da nossa plataforma possuem registro ativo no CRM e certificação digital para assinar documentos médicos com validade legal.'],
  ['O atestado médico online serve para justificar faltas em qualquer situação?', 'Serve para justificar faltas por motivos de saúde. Ele não deve ser utilizado para fins estéticos ou situações que não envolvam incapacidade laboral ou escolar.'],
  ['Como funciona o processo de emissão do atestado médico online?', '1. Você preenche um formulário de triagem. 2. Realiza o pagamento. 3. Um médico analisa seu caso. 4. Se aprovado, o atestado é assinado digitalmente e enviado para você.'],
  ['Meus dados estão seguros ao solicitar um atestado médico online?', 'Sim, seguimos rigorosamente a Lei Geral de Proteção de Dados (LGPD) e utilizamos criptografia de ponta a ponta para proteger suas informações médicas e pessoais.'],
  ['Posso solicitar atestado médico online para outra pessoa?', 'Sim, é possível solicitar para dependentes (como filhos ou idosos), desde que você seja o responsável legal e forneça as informações corretas do paciente durante o cadastro.'],
  ['O serviço de atestado médico online está disponível 24 horas por dia?', 'Sim, nossa plataforma funciona 24/7. Temos médicos de plantão para avaliar solicitações a qualquer hora do dia ou da noite, incluindo finais de semana e feriados.'],
  ['Como conseguir um atestado médico no Brasil?', 'Você pode obter através de consulta presencial (SUS ou particular) ou via telemedicina. Nossa plataforma facilita esse acesso de forma 100% digital e legalizada.'],
  ['O que diz a lei sobre o atestado médico no Brasil?', 'A lei garante o direito ao atestado médico para justificar ausências por motivo de doença. A Portaria do Ministério da Saúde e resoluções do CFM regulamentam a emissão digital, garantindo sua validade.']
];

type Extra = { icon: string; name: string; short: string; desc: string; price: number; badge?: string };
const extras: Extra[] = [
  { icon: '📄', name: 'Incluir CID no atestado', short: 'Inclusão de CID-10', desc: 'Código internacional da doença (CID-10). Recomendado para INSS, empresas grandes e perícias.', price: 9.99 },
  { icon: '🔒', name: 'Verificação Digital com QR Code', short: 'QR Code de Autenticidade', desc: 'QR Code que permite à empresa verificar a autenticidade online. Ideal para RH rigoroso.', price: 9.99 },
  { icon: '📋', name: 'Pacote 3 Atestados', short: 'Pacote +2 Créditos Extras', desc: 'Compre 3 atestados pelo preço de 2. Os créditos ficam salvos na sua conta para usar quando precisar.', price: 39, badge: 'ECONOMIZE R$ 19!' }
];

const orderId = 'AT-0001';

function Asset({ name, className = '' }: { name: string; className?: string }) {
  return <span aria-hidden="true" className={`assetIcon ${className}`} style={{ maskImage: `url(/assets/${name}.svg)`, WebkitMaskImage: `url(/assets/${name}.svg)` }} />;
}

function Icon({ kind = 'doc' }: { kind?: string }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind === 'doc' ? <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v5h4M9 12h6M9 16h6" /></> : kind === 'check' ? <path d="m5 12 4 4L19 6" /> : <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>}</svg>;
}

function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function Funnel({ startStep = 0 }: { startStep?: number }) {
  const [step, setStep] = useState(startStep), [issue, setIssue] = useState(''), [diagnosis, setDiagnosis] = useState(''), [selected, setSelected] = useState<string[]>([]), [date, setDate] = useState(''), [preset, setPreset] = useState('Hoje'), [period, setPeriod] = useState(1), [options, setOptions] = useState<number[]>([]), [agree, setAgree] = useState(false), [paid, setPaid] = useState(false);
  const [otherDetails, setOtherDetails] = useState('');
  const [processing, setProcessing] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(1);
  const [analyzeProgress, setAnalyzeProgress] = useState(0);
  const [queueNumber, setQueueNumber] = useState(512);
  const [pdfUnlocked, setPdfUnlocked] = useState(false);
  const pdfRecordedRef = useRef(false);
  const [receiptBusy, setReceiptBusy] = useState(false);
  const [receiptMsg, setReceiptMsg] = useState('');
  const [receiptError, setReceiptError] = useState('');
  const [receiptDone, setReceiptDone] = useState(false);
  const receiptInputRef = useRef<HTMLInputElement>(null);
  const [pdfReady, setPdfReady] = useState(false);
  const [certModalClosed, setCertModalClosed] = useState(false);
  const today = localToday();
  const homeTarget = useRef('');
  const mainPix = usePixPayment(() => { setPaid(true); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  const [details, setDetails] = useState<Details>({ ...emptyDetails });
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const updateDetails = (key: keyof Details, value: string) => setDetails(previous => ({ ...previous, [key]: value }));
  const total = BASE_ATTESTADO_PRICE + options.reduce((sum, i) => sum + extras[i].price, 0);
  const go = (n: number) => { if (n === step) return; setDirection(n > step ? 'forward' : 'backward'); setStep(n); window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); };
  useEffect(() => {
    const recordView = () => {
      const stages = [step];
      if (paid) stages.push(16);
      if (receiptDone) stages.push(17);
      if (pdfReady) stages.push(18);
      recordFunnelStages(stages);
    };
    recordView();
    document.addEventListener('visibilitychange', recordView);
    return () => document.removeEventListener('visibilitychange', recordView);
  }, [step, paid, receiptDone, pdfReady]);
  useEffect(() => {
    if (step !== 0 || !homeTarget.current) return;
    const target = homeTarget.current;
    homeTarget.current = '';
    if (window.location.hash === target) {
      document.getElementById(target.slice(1))?.scrollIntoView();
    } else {
      window.location.hash = target;
    }
  }, [step]);
  const finalizeOrder = async () => {
    if (!canNext || processing) return;
    setProcessing(true);
    const result = await mainPix.create(
      total,
      `Atestado médico online - ${period} ${period === 1 ? 'dia' : 'dias'} - ${details.name.trim()}`,
      { name: details.name, taxId: details.cpf, email: details.email, phone: details.phone },
      true,
    );
    setProcessing(false);
    if (result) go(7);
  };
  useEffect(() => {
    if (step !== 8) return;
    const timer = window.setTimeout(() => go(9), 1900);
    const interval = window.setInterval(() => setAnalyzeProgress(p => Math.min(100, p + 4)), 60);
    return () => { window.clearTimeout(timer); window.clearInterval(interval); };
  }, [step]);
  useEffect(() => { if (step !== 9) return; const timer = window.setTimeout(() => go(10), 4000); return () => window.clearTimeout(timer); }, [step]);
  useEffect(() => { if (step < 10 || step > 13) return; const interval = window.setInterval(() => setQueueNumber(n => Math.max(400, n - 1)), 1000); return () => window.clearInterval(interval); }, [step]);
  const reset = () => { resetFunnelAttempt(); setIssue(''); setDiagnosis(''); setOtherDetails(''); setSelected([]); setDate(''); setPreset('Hoje'); setPeriod(1); setOptions([]); setAgree(false); setPaid(false); setDetails({ ...emptyDetails }); setAnalyzeProgress(0); setQueueNumber(512); setPdfUnlocked(false); pdfRecordedRef.current = false; setReceiptBusy(false); setReceiptMsg(''); setReceiptError(''); setReceiptDone(false); setPdfReady(false); setCertModalClosed(false); go(0); };
  const unlockPdf = () => {
    setPdfUnlocked(true);
    if (pdfRecordedRef.current) return;
    pdfRecordedRef.current = true;
    void fetch('/api/atestado/documento', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taxId: details.cpf,
        externalRef: mainPix.payment?.externalRef ?? null,
        document: {
          name: details.name,
          cpf: details.cpf,
          city: details.city,
          state: details.state,
          issue,
          symptoms: selected,
          onsetDate: date || today,
          periodDays: period,
          includeCid: options.includes(0),
          includeQr: options.includes(1),
        },
      }),
    }).then((r) => { if (r.ok) setPdfReady(true); }).catch(() => undefined);
  };
  const sendReceipt = async (file: File | null) => {
    if (!file || receiptBusy) return;
    setReceiptBusy(true);
    setReceiptMsg('');
    setReceiptError('');
    try {
      const start = await fetch('/api/comprovante/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taxId: details.cpf,
          externalRef: mainPix.payment?.externalRef ?? null,
          contentType: file.type,
          size: file.size,
        }),
      });
      const startData = await start.json().catch(() => ({}));
      if (!start.ok) throw new Error(startData?.error || 'Não foi possível preparar o envio.');
      const put = await fetch(startData.uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });
      if (!put.ok) throw new Error('Falha ao enviar o comprovante.');
      const confirmation = await fetch('/api/comprovante/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taxId: details.cpf,
          externalRef: mainPix.payment?.externalRef ?? null,
          objectKey: startData.objectKey,
        }),
      });
      const confirmationData = await confirmation.json().catch(() => ({}));
      if (!confirmation.ok) throw new Error(confirmationData?.error || 'Não foi possível registrar o comprovante.');
      setReceiptMsg('Comprovante enviado. Seu atestado será disponibilizado após a confirmação do pagamento.');
      setReceiptDone(true);
    } catch (err) {
      setReceiptError(err instanceof Error ? err.message : 'Falha ao enviar o comprovante.');
    } finally {
      setReceiptBusy(false);
    }
  };
  const toggle = (s: string) => setSelected(v => v.includes(s) ? v.filter(x => x !== s) : [...v, s]);
  useEffect(() => { if (paid && receiptDone) unlockPdf(); }, [paid, receiptDone]);
  const canNext = step === 1 ? !!issue : step === 2 ? !!diagnosis : step === 3 ? selected.length > 0 : step === 5 ? Object.values(details).every(v => v.trim().length > 0) && details.cpf.replace(/\D/g, '').length === 11 && [10, 11].includes(details.phone.replace(/\D/g, '').length) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email) : step === 6 ? agree : true;
  const headings = ['', 'Qual seu problema de saúde?', 'Diagnóstico Prévio', 'Seus Sintomas', 'Detalhes Finais', 'Informe seus dados pessoais', 'Finalização'];
  const subtitles = ['', 'Selecione o motivo principal do seu atestado.', 'Informação importante para o médico avaliador.', 'Escolha os sintomas que você está sentindo no momento.', 'Informações sobre o início dos sintomas e período desejado.', 'Essas informações serão usadas para gerar seu atestado médico.', 'Estamos quase lá! Confira os detalhes do seu atestado antes de finalizar.'];

  return <>
    <SiteHeader current={step === 0 ? '/' : '/solicitar'} onHome={step !== 0 ? href => { homeTarget.current = href.slice(1); go(0); } : undefined} />

    {step === 0 ? <main id="conteudo" className="home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="heroInner">
          <img className="heroPhoto" src="/assets/clinica-abertura.webp" alt="" fetchPriority="high" />
          <div className="heroCopy">
            <form className="heroRequest" onSubmit={event => { event.preventDefault(); go(1); }}>
              <h1 id="hero-title">Solicite seu atestado médico on-line</h1>
              <p>Comece pelo questionário de saúde. O valor inicial da solicitação é de <strong>{currency(BASE_ATTESTADO_PRICE)}</strong>.</p>
              <ReasonPicker reasons={issues} value={issue} onChange={setIssue} />
              <button className="primary" type="submit">Solicitar atestado <Asset name="arrow-right-8" /></button>
            </form>
            <a className="heroTextLink" href="#como-funciona"><Asset name="shield-5" /> Entenda como funciona a solicitação <Asset name="chevron-down-22" /></a>
          </div>
        </div>
      </section>
      <section className="sectionLayout welcome" aria-labelledby="welcome-title">
        <div className="sectionHead">
          <span className="sectionEyebrow">Atendimento on-line</span>
          <h2 id="welcome-title">Do questionário <em>ao atestado digital</em></h2>
          <p>Conte o que está sentindo e informe quando os sintomas começaram. Se houver indicação após a avaliação médica, você poderá acessar o atestado em formato digital.</p>
          <a className="primary" href="/consultar">Consultar meu atestado <Asset name="arrow-right-8" /></a>
        </div>
        <div className="welcomeMedia">
          <img src="/assets/clinica-recepcao.webp" alt="Imagem ilustrativa de uma recepção de clínica" loading="lazy" />
          <div className="quickFacts">
            <div><Asset name="wifi-14" /><strong>On-line</strong><small>Questionário digital</small></div>
            <div><Asset name="calendar-17" /><strong>24 horas</strong><small>Disponibilidade da plataforma</small></div>
            <div><Asset name="file-check-7" /><strong>Em PDF</strong><small>Documento digital</small></div>
          </div>
        </div>
      </section>
      <section className="processBand" id="como-funciona" aria-labelledby="process-title">
        <div className="sectionLayout how">
          <div className="sectionHead">
            <div><span className="sectionEyebrow">Da solicitação ao documento</span><h2 id="process-title">Como <em>funciona</em></h2></div>
            <a className="roundLink" href="/solicitar" aria-label="Iniciar solicitação"><Asset name="arrow-right-8" /></a>
          </div>
          <div className="howGrid">
            {[
              ['clipboard-list-10', 'Preencha o questionário', 'Informe o motivo da solicitação e descreva os sintomas.'],
              ['stethoscope-11', 'Avaliação médica', 'As informações serão analisadas para avaliar a indicação de um atestado.'],
              ['download-12', 'Acesse o documento', 'Se emitido, o atestado poderá ser consultado em formato digital.']
            ].map(([icon, title, body]) => <article key={icon}><span className="howIcon"><Asset name={icon} /></span><h3>{title}</h3><p>{body}</p></article>)}
          </div>
        </div>
      </section>
      <section className="sectionLayout features" id="servicos" aria-labelledby="services-title">
        <aside className="servicesAside">
          <img src="/assets/clinica-estetoscopio.webp" alt="" loading="lazy" />
          <div><h3>Já fez sua solicitação?</h3><a href="/consultar">Localizar um atestado <Asset name="arrow-right-8" /></a></div>
        </aside>
        <div>
          <div className="sectionHead">
            <span className="sectionEyebrow">Serviços</span>
            <h2 id="services-title">Acesso ao seu <em>atestado digital</em></h2>
          </div>
          <div className="featureGrid">
            {[
              ['clipboard-list-10', 'Solicitação on-line', '/solicitar'],
              ['shield-15', 'Consultar validade', '/consultar'],
              ['file-text-3', 'Segunda via', '/consultar'],
              ['stethoscope-11', 'Como funciona', '#como-funciona'],
              ['calendar-17', 'Perguntas frequentes', '#faq'],
              ['wifi-14', 'Central de ajuda', '/ajuda']
            ].map(([icon, title, href]) => <a key={title} href={href}><span className="featureIcon"><Asset name={icon} /></span><strong>{title}</strong></a>)}
          </div>
        </div>
      </section>
      <section className="reviews" aria-labelledby="reviews-title">
        <div className="sectionLayout reviewLayout">
          <div className="sectionHead">
            <img className="googleBadge" src="/assets/avalia.png" alt="Google, avaliação de cinco estrelas" />
            <h2 id="reviews-title">Avaliações dos nossos clientes</h2>
            <div className="reviewControls">
              <button className="reviewArrow" aria-label="Avaliação anterior" onClick={() => setReviewIndex(v => (v + reviews.length - 1) % reviews.length)}><Asset name="chevron-left-19" /></button>
              <span aria-hidden="true">{reviewIndex + 1} / {reviews.length}</span>
              <button className="reviewArrow" aria-label="Próxima avaliação" onClick={() => setReviewIndex(v => (v + 1) % reviews.length)}><Asset name="chevron-right-20" /></button>
            </div>
          </div>
          <div aria-live="polite">
            <article className="reviewCard" key={reviewIndex}>
              <div className="reviewStars" aria-label="5 estrelas">★★★★★</div>
              <blockquote>{reviews[reviewIndex].text}</blockquote>
              <strong>{reviews[reviewIndex].name}</strong>
              <small>{reviews[reviewIndex].when}</small>
            </article>
          </div>
        </div>
      </section>
      <section className="sectionLayout faq" id="faq">
        <div className="sectionHead">
          <span className="sectionEyebrow">Dúvidas?</span>
          <h2>Perguntas Frequentes</h2>
          <p>Tire suas dúvidas sobre o serviço de atestado médico online</p>
        </div>
        <div className="faqList">
          {faqs.map(([q, a]) => <details key={q}>
            <summary>{q}<Asset name="chevron-down-22" /></summary>
            <p>{a}</p>
          </details>)}
        </div>
      </section>
    </main> : <main className={`funnel ${step >= 8 ? 'funnelStage' : ''}`} id="conteudo">
      {step <= 7 && <aside className="funnelRail" aria-label="Progresso da solicitação">
        <div className="funnelHeading">
          <div><button className="back" onClick={() => go(0)}>← Voltar ao início</button><h1>Solicitação de atestado</h1></div>
          <p className="stepCount">{step < 7 ? `Etapa ${step} de ${steps.length}` : 'Pagamento'}</p>
        </div>
        <div className="progress" aria-hidden="true"><i style={{ width: `${Math.min(step, 6) / 6 * 100}%` }} /></div>
        <ol className="steps">{steps.map((label, index) => (
          <li key={label} aria-current={step === index + 1 ? 'step' : undefined} className={step > index + 1 ? 'done' : step === index + 1 ? 'current' : ''}>
            <span>{step > index + 1 ? '✓' : index + 1}</span><small>{label}</small>
          </li>
        ))}</ol>
      </aside>}
      <div className="funnelContent">
      <section className={`panel motion-${direction} panel-step-${step}`} key={step}>
        {step <= 6 ? <>
          {step !== 6 && <div className="panelheading"><h2>{headings[step]}</h2><p>{subtitles[step]}</p></div>}
          {step === 1 && <div className="issueGrid">{issues.map(s => <button key={s} className={`choice ${issue === s ? 'active' : ''}`} aria-pressed={issue === s} onClick={() => setIssue(s)}><span className="issueIcon"><Asset name={issueIcons[s]} /></span><span>{s}</span><span className="selectCircle">{issue === s ? '✓' : ''}</span></button>)}</div>}
          {step === 2 && <><p className="center question">Um médico já te diagnosticou esta doença pessoalmente?*</p><div className="chips">{['Sim', 'Não', 'Talvez'].map(s => <button key={s} aria-pressed={diagnosis === s} className={diagnosis === s ? 'active' : ''} onClick={() => setDiagnosis(s)}>{s}</button>)}</div></>}
          {step === 3 && <div className="chips">{symptoms.map(s => <button key={s} aria-pressed={selected.includes(s)} className={selected.includes(s) ? 'active' : ''} onClick={() => toggle(s)}>{s}</button>)}</div>}
          {step === 4 && <div className="fields">
            <label>Outros sintomas ou detalhes que gostaria de mencionar?<textarea placeholder="Descreva aqui outros sintomas ou detalhes importantes..." value={otherDetails} onChange={e => setOtherDetails(e.target.value)} /></label>
            <SymptomDatePicker value={date || today} preset={preset} today={today} onChange={(nextDate, nextPreset) => {
              setDate(nextDate);
              setPreset(nextPreset);
            }} />
            <p className="fieldLabel" id="period-label">Por quantos dias você precisa do atestado?</p>
            <div className="numbers" role="group" aria-labelledby="period-label">{[1, 2, 3, 4, 5, 6, 7].map(n => <button key={n} aria-pressed={period === n} className={period === n ? 'active' : ''} onClick={() => setPeriod(n)}>{n}</button>)}</div>
            <div className="notice">ⓘ O período final de afastamento será definido pelo médico após a avaliação do seu caso clínico.</div>
          </div>}
          {step === 5 && <form id="details-form" className="fields personalFields" autoComplete="off" onSubmit={e => { e.preventDefault(); if (canNext) go(6); }}>
            <label htmlFor="demo-cpf">CPF<input id="demo-cpf" type="text" inputMode="numeric" placeholder="000.000.000-00" value={details.cpf} onChange={e => updateDetails('cpf', formatCPF(e.target.value))} maxLength={14} required /></label>
            <label htmlFor="demo-name">Nome Completo<input id="demo-name" type="text" placeholder="Digite seu nome completo" value={details.name} onChange={e => updateDetails('name', e.target.value)} maxLength={120} required /></label>
            <label htmlFor="demo-email">E-mail<input id="demo-email" type="email" placeholder="seu@email.com" value={details.email} onChange={e => updateDetails('email', e.target.value)} maxLength={254} required /></label>
            <label htmlFor="demo-phone">Telefone *<input id="demo-phone" type="tel" inputMode="tel" placeholder="(00) 00000-0000" value={details.phone} onChange={e => updateDetails('phone', formatPhone(e.target.value))} maxLength={15} required /><small className="fieldHint">Seu telefone será usado para comunicação sobre o atestado</small></label>
            <div className="two"><label htmlFor="demo-city">Cidade *<input id="demo-city" type="text" placeholder="São Paulo" value={details.city} onChange={e => updateDetails('city', e.target.value)} maxLength={100} required /></label><label htmlFor="demo-state">Estado *<select id="demo-state" value={details.state} onChange={e => updateDetails('state', e.target.value)} required><option value="" disabled>Selecione</option>{states.map(uf => <option key={uf} value={uf}>{uf} - {stateNames[uf]}</option>)}</select></label></div>
          </form>}

          {step === 6 && <div className="checkout">
            <div className="panelheading"><h2>{headings[step]}</h2></div>
            <div className="summary"><strong>Olá, {details.name.trim().split(/\s+/)[0] || 'Pessoa Exemplo'}!</strong><p>Estamos quase lá! Confira os detalhes do seu atestado antes de finalizar.</p></div>
            <div className="upsells"><strong>⚡ Adicione ao seu pedido</strong>{extras.map((x, i) => <label className={`extra ${options.includes(i) ? 'active' : ''}`} key={x.name}><input type="checkbox" checked={options.includes(i)} onChange={() => setOptions(v => v.includes(i) ? v.filter(n => n !== i) : [...v, i])} /><span><b>{x.icon} {x.name}{x.badge && <em className="extraBadge">{x.badge}</em>}</b><small>{x.desc}</small></span><strong>+{currency(x.price)}</strong></label>)}</div>
            <div className="summary">
              <strong>Resumo do Pedido</strong>
              <div className="line summaryItem"><span>Atestado Médico - {period} {period === 1 ? 'Dia' : 'Dias'}<small>{issue}{options.includes(0) ? ' • Inclui CID' : ''}{options.includes(1) ? ' • Inclui QR Code' : ''}</small></span><b>{currency(BASE_ATTESTADO_PRICE)}</b></div>
              {options.includes(0) && <div className="line"><span>{extras[0].short}</span><b>{currency(extras[0].price)}</b></div>}
              {options.includes(1) && <div className="line"><span>{extras[1].short}</span><b>{currency(extras[1].price)}</b></div>}
              {options.includes(2) && <div className="line"><span>{extras[2].short}</span><b>{currency(extras[2].price)}</b></div>}
              <div className="line total"><span>Total:</span><b>{currency(total)}</b></div>
            </div>
            <div className="notice green locationNote"><strong>📍 Emissão Local (Hospitais de {details.city || 'sua região'})</strong><p>Seu atestado é emitido e assinado digitalmente em minutos por unidades de saúde parceiras próximas a você.</p></div>
            <h4>Forma de Pagamento</h4>
            <div className="choice active payChoice"><span className="radioDot" /> Pix <small>LIBERAÇÃO IMEDIATA</small></div>
            <label className="consent"><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} /> <span>Concordo com os <a href="/termos" target="_blank" rel="noopener">Termos de Uso</a> e <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a></span></label>
            <div className="notice checkoutStatement"><span className="statementCheck" aria-hidden="true">✓</span><span>Estou ciente de que o atendimento é realizado por Médicos brasileiros com CRM ativo e que, caso o atestado não seja aceito, terei direito ao reembolso integral do valor pago.</span></div>
            {mainPix.error && <p className="pixError" role="alert">{mainPix.error}</p>}
            <button className="primary full finalizeButton" disabled={!canNext || processing} onClick={finalizeOrder}>{processing ? 'Gerando seu Pix...' : <>Finalizar Pedido <Icon kind="check" /></>}</button>
            <p className="checkoutFinePrint">Ao clicar em "Finalizar Pedido", você concorda em pagar o valor de {currency(total)} pelo atestado médico online via Pix. O atestado estará disponível no sistema do site em até 5 minutos após a confirmação do pagamento, avaliado por Médicos brasileiros com CRM ativo de plantão. Você poderá baixar o PDF do atestado diretamente do site assim que o pagamento for confirmado.</p>
          </div>}

          <div className="actions"><button className="back" onClick={() => go(step - 1)}>← Etapa Anterior</button>{step !== 6 && <button className="primary" disabled={!canNext} type={step === 5 ? 'submit' : 'button'} form={step === 5 ? 'details-form' : undefined} onClick={() => { if (step !== 5) go(step + 1); }}>Próxima Etapa →</button>}</div>
        </> : step === 7 ? <>
          <div className="panelheading"><h3>{paid ? 'Obrigado! Pagamento Confirmado' : 'Finalize seu Pagamento'}</h3><p>{paid ? 'Obrigado! Confirmamos a liquidação do seu pagamento. Clique para continuar e acessar seu atestado.' : 'Escaneie o QR Code ou copie o código PIX para pagar'}</p></div>
          {paid && <div className="thanksBox"><span className="thanksCheck"><Icon kind="check" /></span><span><strong>Obrigado pela sua confiança!</strong><small>Recebemos a confirmação do pagamento. Seu atestado está sendo preparado.</small></span></div>}
          {!paid && <>
            <div className="checkoutMeta"><span>Valor Total: <b>{currency(total)}</b></span><span>Pedido: {mainPix.payment?.externalRef ?? orderId}</span></div>
            {mainPix.payment && <>
              <PixQr value={mainPix.payment.pixCode} />
              <label className="fields">Código PIX (Copia e Cola)<CopyPixLine code={mainPix.payment.pixCode} /></label>
            </>}
            {mainPix.error && <p className="pixError" role="alert">{mainPix.error}</p>}
            {mainPix.notice && <p className="pixStatus" role="status">{mainPix.notice}</p>}
            <div className="notice payAviso"><span className="pinBadge" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d9505f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.6" /></svg></span>Seu atestado é emitido por hospitais parceiros em sua região. A assinatura digital tem validade jurídica.</div>
            <div className="notice payInstructions"><strong><Asset name="clock-13" /> Como pagar:</strong><ol><li>Abra o app do seu banco</li><li>Escaneie o QR Code ou cole o código PIX</li><li>Confirme o pagamento</li><li>Aguarde a confirmação automática</li></ol></div>
            <button className="primary full" disabled={mainPix.checking || !mainPix.payment} onClick={() => mainPix.verify(() => { setPaid(true); window.scrollTo({ top: 0, behavior: 'smooth' }); })}>{mainPix.checking ? 'Verificando pagamento...' : 'Verificar Pagamento'}</button>
            <p className="checkoutFinePrint">O pagamento será verificado automaticamente. Você também pode clicar no botão acima para verificar manualmente.</p>
          </>}
          <div className="receiptUpload">
            <p className="receiptUploadTitle">Já paguei</p>
            <small id="receipt-upload-hint">O atestado só será disponibilizado após o envio do comprovante e a confirmação do pagamento.</small>
            <button type="button" className="outline receiptUploadButton" aria-describedby="receipt-upload-hint"
              disabled={receiptBusy || !mainPix.payment} onClick={() => receiptInputRef.current?.click()}>
              <Asset name="file-text-3" />
              {receiptBusy ? 'Enviando comprovante…' : 'Enviar comprovante'}
            </button>
            <input ref={receiptInputRef} id="receipt-file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"
              hidden disabled={receiptBusy || !mainPix.payment} onChange={(event) => { void sendReceipt(event.target.files?.[0] ?? null); event.target.value = ''; }} />
            {receiptBusy && <p className="srOnly" role="status">Enviando comprovante.</p>}
            {receiptMsg && <p className="pixStatus" role="status">{receiptMsg}</p>}
            {receiptError && <p className="pixError" role="alert">{receiptError}</p>}
          </div>
          {paid && <button className="primary full" onClick={() => { setAnalyzeProgress(0); go(8); }}>Continuar para oferta de prioridade</button>}
          <button className="back full" onClick={() => go(6)}>← Voltar</button>
        </> : <>
          {step === 8 && <div className="stageScreen">
            <div className="analyzeRing"><Icon kind="check" /></div>
            <h3>Analisando seu pagamento...</h3>
            <div className="analyzeBar"><i style={{ width: `${analyzeProgress}%` }} /></div>
            <p className="muted">Seu atestado só será disponibilizado após o envio do comprovante e a confirmação do pagamento.</p>
          </div>}
          {step === 9 && <div className="stageScreen">
            <div className="queueCard"><small>ATESTADO RÁPIDO</small><p>Você está na fila</p><strong>#{queueNumber}</strong><p>Calculando rotas de entrega e assinaturas disponíveis...</p></div>
            <div className="notice warn"><strong>Alta demanda detectada</strong><p>Devido a instabilidades no sistema do SUS, o tempo de entrega pode levar até 48 horas.</p></div>
          </div>}
          {step === 10 && <div className="stageScreen">
            <p className="muted">Você está na fila</p><strong className="queueBig">#{queueNumber}</strong>
            <p className="muted">Seu atestado será gerado em até <b>48 horas</b> e enviado para o e-mail cadastrado.</p>
            <div className="priorityBox"><b>Quer receber em até 5 minutos?</b><small>Prioridade máxima: atestado enviado em até 5 minutos.</small><button className="primary full" onClick={() => go(11)}>Prioridade máxima — R$ 19,90</button></div>
            <button className="linkButton" onClick={() => go(12)}>Continuar sem prioridade (48h)</button>
          </div>}
          {step === 11 && <div className="stageScreen">
            <p className="muted">Você está na fila</p><strong className="queueBig">#{queueNumber}</strong>
            <h3>Prioridade máxima</h3><p className="muted">Valor: <b>R$ 19,90</b></p><p className="muted">Após o pagamento, seu atestado será enviado em até 5 minutos.</p>
            <PixPaymentBox amount={19.9} description="Prioridade maxima - atestado em ate 5 minutos" payer={{ name: details.name, taxId: details.cpf, email: details.email, phone: details.phone }} onPaid={() => go(12)} />
            <button className="primary full green" onClick={() => go(12)}><Icon kind="check" /> Já paguei</button>
            <button className="linkButton" onClick={() => go(12)}>Continuar sem prioridade (48h)</button>
          </div>}
          {step === 12 && <div className="stageScreen">
            <div className="errorIcon">!</div><h3>Erro de consulta de dados</h3>
            <p className="muted">Tivemos divergências entre os dados cadastrados e os dados que você nos passou — mas podemos deixar essa passar. Se quiser que o atestado seja gerado exatamente com os dados que você nos informou, pague uma taxa de <b>R$ 9,90</b>.</p>
            <div className="priorityBox"><b>Atestado com seus dados</b><small>Geramos o documento exatamente como você informou.</small><button className="primary full" onClick={() => go(13)}>Usar meus dados — R$ 9,90</button></div>
            <button className="linkButton" onClick={() => go(14)}>Continuar com dados do hospital</button>
          </div>}
          {step === 13 && <div className="stageScreen">
            <h3>Usar meus dados</h3><p className="muted">Valor: <b>R$ 9,90</b></p><p className="muted">Após o pagamento, o atestado será gerado com os dados que você informou.</p>
            <PixPaymentBox amount={9.9} description="Atestado com os dados informados" payer={{ name: details.name, taxId: details.cpf, email: details.email, phone: details.phone }} onPaid={() => go(14)} />
            <button className="primary full green" onClick={() => go(14)}><Icon kind="check" /> Já paguei</button>
            <button className="linkButton" onClick={() => go(14)}>Continuar com dados do hospital</button>
          </div>}
          {step === 14 && <div className="stageScreen">
            <div className="successIcon"><Icon kind="check" /></div><h3>Tudo certo!</h3>
            <p className="muted">Seu atestado será gerado em até 48h e enviado para o e-mail cadastrado.</p>
            <button className="primary full" onClick={() => go(15)}>Ver meu atestado</button>
          </div>}
          {step === 15 && <div className="stageScreen docScreen">
            <button className="back" onClick={() => go(14)}>← Voltar</button>
            <div className="docHeader"><h3>Atestado Disponível</h3><p>Código: {orderId}</p></div>
            {pdfUnlocked ? <>
              {pdfReady
                ? <iframe className="certPreview" title="Seu atestado" src={`/api/atestado/documento?taxId=${encodeURIComponent(details.cpf)}&inline=1`} />
                : <p className="pixStatus" role="status">Preparando seu PDF...</p>}
              {pdfReady && <a className="primary full certDownload" href={`/api/atestado/documento?taxId=${encodeURIComponent(details.cpf)}`} download>Baixar atestado (PDF)</a>}
            </> : <>
              <h4>Informações do Paciente</h4>
              <div className="docBox"><p>Nome Completo<b>{details.name || 'Paciente'}</b></p><p>CPF<b>{details.cpf}</b></p></div>
              <h4>Detalhes do Atestado</h4>
              <div className="docBox"><p>Motivo do Afastamento<b>{issue}</b></p><p>Emissão<b>{new Date().toLocaleDateString('pt-BR')}</b></p><p>Duração<b>{period} dia(s)</b></p>{options.includes(0) && <p>CID-10<b>J10</b></p>}</div>
              <div className="lockBox"><div><strong>Pague para liberar o PDF</strong><span>R$ 14,90</span></div><PixPaymentBox amount={14.9} description="Liberacao do PDF do atestado medico" payer={{ name: details.name, taxId: details.cpf, email: details.email, phone: details.phone }} onPaid={unlockPdf} /></div>
            </>}
            <div className="notice blue"><b>Garantia de Autenticidade</b><p>Este atestado foi gerado com base em informações de saúde declaradas. A validade jurídica é garantida pela assinatura digital do médico emissor. Você pode validar este documento a qualquer momento no site oficial do ITI (validar.iti.gov.br).</p></div>
            <button className="linkButton" onClick={reset}>Solicitar outro atestado</button>
          </div>}
        </>}
      </section>
      {step <= 7 && <div className="trust"><span>♙ DADOS CRIPTOGRAFADOS</span><span>✓ VALIDADE EM TODO BRASIL</span><span>◷ EMISSÃO EM MINUTOS</span></div>}
      </div>
    </main>}
    {paid && receiptDone && pdfUnlocked && !certModalClosed && (
      <div className="certModalOverlay" role="dialog" aria-modal="true" aria-label="Atestado liberado">
        <div className="certModal">
          <button className="certModalClose" onClick={() => setCertModalClosed(true)} aria-label="Fechar">×</button>
          <div className="certModalSummary">
            <div className="thanksCheck"><Icon kind="check" /></div>
            <h3>Seu atestado está pronto!</h3>
            <p className="muted">Pagamento confirmado e comprovante recebido. Baixe o arquivo agora ou consulte depois pelo CPF.</p>
            <div className="docBox">
              <p>Nome Completo<b>{details.name || 'Paciente'}</b></p>
              <p>CPF<b>{details.cpf}</b></p>
              <p>Motivo do Afastamento<b>{issue}</b></p>
              <p>Duração<b>{period} dia(s)</b></p>
            </div>
          </div>
          <div className="certModalPreview">
            {pdfReady
              ? <iframe className="certPreview" title="Seu atestado" src={`/api/atestado/documento?taxId=${encodeURIComponent(details.cpf)}&inline=1`} />
              : <p className="pixStatus" role="status">Preparando seu PDF...</p>}
          </div>
          <div className="certModalActions">
            {pdfReady && <a className="primary full certDownload" href={`/api/atestado/documento?taxId=${encodeURIComponent(details.cpf)}`} download>Baixar atestado (PDF)</a>}
            <button className="linkButton" onClick={() => setCertModalClosed(true)}>Fechar</button>
          </div>
        </div>
      </div>
    )}
    <SiteFooter showSocials />
  </>;
}
