import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { ATESTADO_TEMPLATE_B64 } from './atestado-template';

// Geração do PDF do atestado sobre o modelo oficial (atestado-template.ts):
// o fundo já vem limpo, sem os valores do exemplo, e apenas os trechos variáveis
// são desenhados nos mesmos lugares, com as mesmas fontes/tamanhos do modelo.
// Datas: atendimento, fecho, "Emitido em" e assinatura são sempre hoje/agora
// (America/Sao_Paulo). O início dos sintomas é a data do formulário (padrão:
// hoje), impressa em linha própria — pode diferir do dia do atendimento.
// Os QR codes do modelo só aparecem quando o extra de verificação está selecionado.

export type AtestadoPdfFields = {
  name: string;
  cpf: string;
  city: string;
  state: string;
  issue: string;
  symptoms: string[];
  onsetDate: string | null; // ISO yyyy-mm-dd; null = hoje
  periodDays: number;
  includeCid: boolean;
  includeQr: boolean;
};

// CID-10 por motivo principal selecionado no funil (passo 1).
const CID_BY_ISSUE: Record<string, string> = {
  'Sintoma de coronavírus': 'U07.1',
  'Estresse': 'F43.9',
  'Enxaqueca': 'G43.9',
  'Dor nas costas': 'M54.9',
  'Cólica menstrual': 'N94.6',
  'Cistite': 'N30.9',
  'Resfriado / gripe': 'J00',
  'Gastroenterite': 'A09.9',
};

const PERIOD_EXTENSO = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze'];

// StandardFonts do pdf-lib usam WinAnsi: mantém só o Latin-1 imprimível.
function winAnsiSafe(value: string) {
  return value.replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ').replace(/\s+/g, ' ').trim();
}

function saoPauloNow() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  });
  const parts: Record<string, string> = {};
  for (const part of fmt.formatToParts(now)) parts[part.type] = part.value;
  const monthName = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo', month: 'long',
  }).format(now);
  return {
    dateStr: `${parts.day}/${parts.month}/${parts.year}`,
    timeStr: `${parts.hour}:${parts.minute}:${parts.second}`,
    hhmm: `${parts.hour}:${parts.minute}`,
    longDate: `${Number(parts.day)} de ${monthName} de ${parts.year}`,
  };
}

function formatOnset(iso: string | null, fallback: string) {
  if (!iso) return fallback;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : fallback;
}

function wrapText(font: PDFFont, text: string, size: number, maxWidth: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Coordenadas do modelo foram medidas com origem no canto superior esquerdo
// (a página tem 595.28 x 841.89). Aqui tudo é convertido para a origem do pdf-lib.
const PAGE_W = 595.28;
const PAGE_H = 841.89;

function baseline(topY: number, size: number) {
  return PAGE_H - topY - size * 0.8;
}

// Retângulo branco sobre uma área do fundo (origem superior, como nas medidas).
function coverQr(page: PDFPage, x0: number, y0: number, x1: number, y1: number) {
  page.drawRectangle({
    x: x0, y: PAGE_H - y1, width: x1 - x0, height: y1 - y0,
    color: rgb(1, 1, 1), borderWidth: 0,
  });
}

function drawLine(page: PDFPage, text: string, x: number, topY: number, font: PDFFont, size: number) {
  page.drawText(text, { x, y: baseline(topY, size), size, font, color: rgb(0, 0, 0) });
}

// Desenha o texto quebrado e devolve o topo (origem superior) logo após o bloco.
function drawWrapped(
  page: PDFPage,
  text: string,
  x: number,
  topY: number,
  maxWidth: number,
  font: PDFFont,
  size: number,
  lineHeight: number,
) {
  const lines = wrapText(font, text, size, maxWidth);
  lines.forEach((line, index) => drawLine(page, line, x, topY + index * lineHeight, font, size));
  return topY + lines.length * lineHeight;
}

export async function generateAtestadoPdf(
  fields: AtestadoPdfFields,
  // O modelo não tem campo para o código externo; o parâmetro fica na assinatura.
  _codeRef: string | null,
): Promise<Uint8Array> {
  const templateBytes = Buffer.from(ATESTADO_TEMPLATE_B64, 'base64');
  const doc = await PDFDocument.create();
  const [templatePage] = await doc.embedPdf(templateBytes);
  const page = doc.addPage([PAGE_W, PAGE_H]);
  page.drawPage(templatePage, { x: 0, y: 0, width: PAGE_W, height: PAGE_H });

  const helvetica = await doc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const times = await doc.embedFont(StandardFonts.TimesRoman);

  // Sem o extra de verificação, os QR codes do modelo são removidos.
  if (!fields.includeQr) {
    coverQr(page, 470, 22, 578, 130); // QR superior direito
    coverQr(page, 296, 700, 369, 773); // QR inferior
  }

  const now = saoPauloNow();
  const name = (winAnsiSafe(fields.name) || 'Paciente').toUpperCase();
  const cpf = winAnsiSafe(fields.cpf);
  const city = winAnsiSafe(fields.city) || 'UPA 24h Itaquera';
  const state = winAnsiSafe(fields.state);
  const issue = winAnsiSafe(fields.issue);
  const onset = formatOnset(fields.onsetDate, now.dateStr);
  const period = Math.min(15, Math.max(1, Math.round(fields.periodDays) || 1));
  const extenso = PERIOD_EXTENSO[period] ?? String(period);

  // ---- Nome do paciente (ao lado de "PARA") ----
  drawLine(page, ` ${name}`, 114, 196, helvetica, 15.2);

  // ---- Parágrafo principal (datas e período variáveis) ----
  const head =
    `Atesto para os devidos fins, que o(a), ${name}, CPF: ${cpf} foi atendido(a) no(a), ` +
    `UPA 24h Itaquera - Consultórios na data ${now.dateStr} às ${now.timeStr},`;
  let flowY = drawWrapped(page, head, 12.5, 253.7, 566, helvetica, 14.1, 15.5);
  const tail = `necessitando de ${period} (${extenso}) ${period === 1 ? 'dia' : 'dias'} de repouso por motivo de doença.`;
  flowY = drawWrapped(page, tail, 12.5, flowY + 2, 566, times, 15, 15.5);

  // ---- CID (Times 17.9 no modelo; sem o extra, só cobre) ----
  const cid = fields.includeCid ? CID_BY_ISSUE[fields.issue] : undefined;
  if (cid) {
    drawLine(page, `CID: ${cid}.`, 12.5, Math.max(318.7, flowY + 16), times, 17.9);
    flowY = Math.max(318.7, flowY + 16) + 18;
  }

  // ---- Motivo e sintomas: o modelo não tem campo para eles; entram logo abaixo do CID ----
  if (issue) {
    flowY = drawWrapped(page, `Motivo do afastamento: ${issue}.`, 12.5, flowY + 4, 566, times, 14, 18);
  }
  const symptoms = fields.symptoms.map(winAnsiSafe).filter(Boolean);
  if (symptoms.length > 0) {
    flowY = drawWrapped(page, `Sintomas relatados: ${symptoms.join(', ')}.`, 12.5, flowY + 4, 566, times, 14, 18);
  }
  flowY = drawWrapped(page, `Início dos sintomas: ${onset}.`, 12.5, flowY + 4, 566, times, 14, 18);

  // ---- Fecho: local e data de hoje, alinhado à direita como no modelo ----
  const closing = `${city}${state ? ` - ${state}` : ''}, ${now.longDate}.`;
  const closingTop = Math.max(420.3, flowY + 28);
  drawLine(page, closing, 550.6 - times.widthOfTextAtSize(closing, 15), closingTop, times, 15);

  // ---- "Emitido em" (sempre agora) ----
  drawLine(page, `Emitido em: ${now.dateStr} ${now.timeStr}`, 29, 674.9, helveticaBold, 7.6);

  // ---- Assinatura eletrônica (sempre agora) ----
  drawLine(page, `eletronicamente em ${now.dateStr}`, 303, 690, helveticaBold, 9.5);
  drawLine(page, `${now.hhmm} por:`, 387.1, 699.3, helveticaBold, 9.5);

  return doc.save();
}
