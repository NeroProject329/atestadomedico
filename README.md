# Funil — estudo visual V4

Protótipo local Next.js, React e TypeScript. Execute `npm install` e `npm run dev` e abra http://localhost:3000.

## Assets
32 arquivos originais usados ou disponíveis em `public/assets`, incluindo a fotografia AVIF e os 31 SVGs. O PNG de avaliações está em `referencias`, fora da pasta pública: serve apenas para inspeção e não representa avaliações verificadas do protótipo. Veja `referencias/manifest.json` para a correspondência completa.

## Escopo
Reconstrução visual aproximada da gravação: largura da navegação, área hero, fotografia, card, passos, formulário e checkout fictício. A fonte original não está no ZIP; foram usados fallbacks locais. As seções inferiores não estão integralmente documentadas no vídeo. O fluxo usa dados fictícios e não emite documentos, não cobra, não oferece atendimento médico nem transmite ou armazena dados pessoais em servidor. Marca e textos foram adaptados para evitar confusão com serviço real.

## Validação
A instalação das dependências deve ser realizada no seu ambiente.

## Atualização V3
Sete SVGs originais do formulário foram adicionados à etapa Problema, com correspondência às nove opções conforme a gravação. O ícone activity é compartilhado por Dor nas costas, Cistite e Gastroenterite. Os estados padrão e selecionado usam o componente Asset existente. Demais etapas e checkout permanecem inalterados, em modo demonstrativo.

## Atualização V4
- Azul principal #0DA2E7 em botões, indicadores, estados ativos e ícones de destaque.
- Campos de teste editáveis com máscaras de CPF e telefone, e-mail, cidade e seleção de UF. O botão avança após preenchimento e validação básica de formato (sem consulta de CPF). Os valores ficam apenas no estado React, são preservados ao voltar e apagados ao reiniciar ou recarregar. Use dados fictícios.
- Transições direcionais de 420 ms entre cards e progresso de 550 ms, com suporte a movimento reduzido. Nenhuma biblioteca adicional. Checkout continua simulado.

## Atualização V5 — mobile
Layout baseado no vídeo de 09/12/2026 às 04:45, com breakpoint de 700 px. Menu hambúrguer expansível, hero textual sem foto no celular, CTAs empilhados, progresso abaixo do título, seis indicadores compactos, opções em uma coluna, botões de navegação em largura total, campos com fonte de 16 px, opções de período em quatro colunas, checkout e rodapé empilhados. Mantidos o desktop da V4, o azul #0DA2E7, os 33 assets e o escopo demonstrativo. Sem novas dependências. Use exclusivamente dados fictícios.

## V6 — Copy da referência
- A rota local `/referencia` disponibiliza os textos literais extraídos do JavaScript fornecido, organizados por seção e linha de origem. Arquivos `referencias/copy-original.json` e `referencias/copy-original.txt` permitem revisar os trechos.
- O formulário demonstrativo recebeu ajustes de rótulos, opções, subtítulos e placeholders e um campo de detalhes editável. A identidade visual e as transições anteriores foram preservadas.
- A copy comercial e as alegações médicas não verificadas ficam separadas, como transcrição somente leitura. Não foram adicionadas integrações, dados dinâmicos, pagamento real, consulta de CPF ou emissão de atestado. Os dados digitados permanecem no estado local do React.

## V7 — comparação com o vídeo
- Rota `/consulta`: tela de consulta simulada, sem comunicação externa.
- Painéis expansíveis de transcrição contextual na página inicial e em cada etapa do fluxo.
- Transcrição integral da V6 mantida em `/referencia`; novos textos da consulta em `referencias/video-notas.md` e na rota `/consulta`.
- Campos de estado apresentam sigla e nome. Informações digitadas não são persistidas. Não há emissão de atestado, pagamento ou verificação real.
- Textos da oferta de referência continuam claramente separados das ações do protótipo.

## V8 — Mapa de copy por posição
- `/referencia/posicoes`: 420 trechos da extração original e seis textos da gravação, separados em 11 telas e em posições específicas de interface (título, subtítulo, card, campo, botão, mensagem e rodapé).
- A página inicial, as etapas e a consulta apontam diretamente à seção correspondente. Rótulos compatíveis foram atualizados no protótipo; o campo opcional de hospital é local e usa dados fictícios.
- As alegações comerciais, médicas e de cobrança da referência permanecem citações não interativas; não foram transformadas em ofertas do protótipo. A transcrição integral foi preservada, inclusive fragmentos dinâmicos. Valores ausentes não foram inventados.
- Layout, assets, azul e transições da V7 preservados. Não há novas dependências nem integrações.

## V9 — referência em vídeo

Ajuste da interface principal a partir dos quadros do vídeo de 169 s: proporções de desktop, rótulos inline, consulta, resumo e estado de pagamento. Os painéis de referência foram retirados da experiência principal; o arquivo completo continua em `/referencia/posicoes`. O formulário é local, sem serviço médico, sem credenciais reais e sem cobrança. A copy de promessas médicas permanece apenas no arquivo de referência. Não foram importados dados pessoais, comprovantes nem códigos Pix da gravação.

## V10 — copy do vídeo

A copy visível do funil foi alinhada à gravação: marca, navegação, hero, selo do médico, etapas, rótulos de formulário, adicionais, resumo, termos, checkout e rodapé. A tela `/consulta` também recebeu os textos observados no vídeo. O formulário continua local e o QR/Pix é apenas visual; não há cobrança, emissão de documento ou consulta real.

## V13 — CSS mobile comparado com o site

Estilos mobile ajustados aos valores medidos em `atestadomedico.org` em viewport de 375–390 px: Plus Jakarta Sans importada da mesma fonte do site; cabeçalho translúcido de 81 px; hero com tipografia, cores, espaçamentos e CTA de 64 px equivalentes; seções com padding de 64 px, títulos de 30 px e textos de 18 px; ícones do "Como Funciona" de 112 px; cards de diferenciais, avaliações e FAQ com raios, fontes e gaps do site. Na etapa 1 do formulário: título de 30 px, rótulos de etapa de 10 px com `letter-spacing` de 1 px, painel com padding lateral de 34 px e opções de 16 px com altura mínima de 72 px. Nenhuma dependência nova; o formulário segue local e demonstrativo.

## V14 — pagamento PIX real com a API da Aven

- **Chave reservada:** copie `.env.example` para `.env.local` e preencha `AVEN_API_KEY` manualmente com a chave de **pagamento** da Aven (Finance → Integrations). A chave é lida em `app/lib/aven-server.ts`, usada somente pelas Route Handlers e nunca enviada ao navegador. A chave de saque não é necessária.
- **Criação da cobrança:** `POST /api/payment` monta o payload e chama `POST https://api.avenpayments.com/v1/payment` com `Authorization: Bearer <chave>`, `method: "PIX"`, `currency: "BRL"` e `amount` em centavos. O payload envia `payer` (nome, CPF/CNPJ, e-mail e telefone em E.164), `description`, `externalRef` único e `items` do tipo `DIGITAL`.
- **Código e QR reais:** a resposta `data.copypaste` substitui o antigo código PIX fixo. O QR é gerado a partir desse código com `qrcode.react` (`QRCodeSVG`), deixando de ser decorativo.
- **Verificação manual:** `GET /api/payment/[id]` consulta `GET /v1/payment/:id` quando o usuário clica em "Verificar Pagamento". O fluxo avança somente com `status: "PAID"`; `REFUSED` exibe erro e os demais estados pedem nova tentativa. A documentação da Aven recomenda webhook para status em produção e desaconselha polling — este botão faz uma consulta manual por clique, não automática.
- **Cobertura do funil:** o pagamento principal (etapa 6 → 7) e as três cobranças adicionais (prioridade R$ 19,90, dados do paciente R$ 9,90 e liberação do PDF R$ 14,90) passam a gerar Pix real. Os botões manuais "Já paguei"/"Liberar PDF" foram mantidos como fallback de demonstração.
- **Sem chave configurada:** a API responde 503 com mensagem explicativa e o checkout exibe o erro — nenhum código PIX inventado é mostrado.
- **Novo arquivo CSS:** bloco `/* V14 */` ao final de `app/globals.css` para mensagens de status/erro do Pix; o `fill` fixo do `.qrBox svg` foi removido para não pintar o QR real.

## V15 — webhook de pagamento e página de obrigado

- **Destino:** `POST /api/webhooks/aven` recebe as notificações da Aven. O corpo de criação agora envia `notificationUrl` apontando para `https://atestadomedicohoje.vercel.app/api/webhooks/aven` (configurável por `AVEN_NOTIFICATION_URL`). A doc da Aven define `X-Webhook-Event` com `payment.paid` para pagamento liquidado; o payload é o próprio objeto do pagamento, com `status`, `paidAt`, `externalRef` e `data.e2e`.
- **Assinatura:** a Aven envia `X-Signature` (HMAC-SHA256 em Base64 do corpo, com `WEBHOOK_SECRET`) **apenas** para webhooks cadastrados no painel. Notificações enviadas ao `notificationUrl` **não assinam** — por isso `AVEN_WEBHOOK_SECRET` é opcional e a validação só ocorre quando o segredo e o header estão presentes. Nunca coloque essa chave no navegador.
- **Resposta e repetição:** a rota responde 2xx em poucos milissegundos, nunca 404/405/410 (isso cancelaria as reentregas), e é idempotente: um `payment.created` que chegue depois de um `payment.paid` não rebaixa o status.
- **Estado compartilhado:** `app/lib/payment-store.ts` guarda o status por `id`. Sem configuração usa um `Map` em memória (dev/instância única). Em Vercel com múltiplas instâncias, configure `KV_REST_API_URL` e `KV_REST_API_TOKEN` (Upstash Redis) — sem isso o webhook e o navegador podem cair em instâncias diferentes.
- **Atualização do navegador:** `GET /api/payment/status/[id]` lê apenas esse store. O hook `usePixPayment` consulta essa rota a cada 4 s enquanto o Pix está pendente e, ao receber `PAID`, avança automaticamente para a tela "Obrigado! Pagamento Confirmado". O botão "Verificar Pagamento" continua como fallback manual e consulta a Aven só por clique — não há polling automático em `GET /v1/payment/:id`, o que a doc proíbe.
- **Cobertura:** o pagamento principal e as três cobranças adicionais (R$ 19,90, R$ 9,90 e R$ 14,90) usam o mesmo mecanismo. Os botões manuais "Já paguei"/"Liberar PDF" seguem como fallback de demonstração.
- **CSS:** bloco `/* V15 */` ao final de `app/globals.css` para o cartão de agradecimento. `tsc` e `build` continuam passando.

## V17 - PDF do atestado gerado dos dados do formulário

- **Modelo:** o PDF de referência (1 página A4, sem campos de formulário) foi recriado com `pdf-lib` em `app/lib/atestado-pdf.ts` — dependência nova: `pdf-lib`. O documento é desenhado do zero no servidor a cada emissão, sem sobrepor texto no arquivo de exemplo.
- **Mapeamento:** nome ← `details.name`; CPF ← `details.cpf`; cidade/UF ← `details.city`/`details.state`; motivo do afastamento ← `issue`; sintomas ← `selected`; início dos sintomas ← `date` (padrão: hoje); período ← `period` (1 a 15 dias, com número e extenso, ex.: "3 (três) dias"); código do atestado ← `externalRef` da cobrança principal.
- **CID:** mapa por motivo em `atestado-pdf.ts` (`U07.1` coronavírus, `F43.9` estresse, `G43.9` enxaqueca, `M54.9` dor nas costas, `N94.6` cólica menstrual, `N30.9` cistite, `J00` resfriado/gripe, `A09.9` gastroenterite), impresso como `CID: ...` somente quando o extra CID está selecionado e o motivo tem código ("Outros" não imprime CID).
- **Data e hora:** sempre o momento atual no servidor, em `America/Sao_Paulo` — atendimento, fecho ("{cidade} - {UF}, {data}"), "Emitido em" e assinatura eletrônica.
- **Médico emissor:** nome/CRM ficam na constante `MEDICO` em `atestado-pdf.ts`, marcada `// FILL:` — o formulário não coleta médico. Vazio, a linha do nome/CRM é omitida do PDF (nenhum profissional é inventado).
- **Rota:** `POST /api/atestado/documento` aceita `document` (campos do formulário) e gera o PDF antes de gravar em `atestado_documentos`; `pdfBase64` direto continua aceito. `GET /api/atestado/documento?taxId=...` devolve o PDF mais recente do CPF para download.
- **Funil:** `unlockPdf` envia os campos do formulário na emissão; a tela do atestado mostra o link "Baixar atestado (PDF)".

## V18 - PDF sobre o modelo oficial, só trocando os valores

- **Fundo = modelo:** `app/lib/atestado-template.ts` guarda o PDF de referência em base64 (1 página A4). `generateAtestadoPdf` em `app/lib/atestado-pdf.ts` embute essa página com `embedPdf` do `pdf-lib` e redesenha apenas os trechos variáveis nos lugares medidos do modelo (retângulos brancos sobre nome, parágrafo, CID, fecho, "Emitido em" e assinatura). Todo o restante — logos, QR codes, regras, título, nota legal e bloco de assinatura — permanece exatamente como no modelo.
- **Trocas:** nome (caixa alta, ao lado de "PARA" e no parágrafo), CPF no lugar do CNS, período com extenso ("3 (três) dias"), CID do mapa por motivo (só com o extra CID; sem ele, a linha é apenas coberta), cidade/UF no fecho, e data/hora atuais (`America/Sao_Paulo`) no fecho, em "Emitido em" e na assinatura. No parágrafo, a data é a do início dos sintomas (`date`, padrão hoje) com a hora atual.
- **Motivo/sintomas:** o modelo não tem campo para eles; quando preenchidos, entram como linhas logo abaixo do CID, sem alterar o restante.

## V19 - início dos sintomas separado do atendimento

- **Datas distintas:** no parágrafo, "foi atendido(a) ... na data" é sempre hoje com a hora atual (o dia em que pegou o atestado), igual ao fecho, "Emitido em" e assinatura. O início dos sintomas (`date` do formulário, padrão hoje) virou linha própria ("Início dos sintomas: DD/MM/AAAA") junto de motivo/sintomas — ex.: sintomas desde o dia 13, atendimento e emissão no dia 15.

## V20 - PDF só após pagamento aprovado; CID/QR fiéis às opções

- **Trava de pagamento:** `POST /api/atestado/documento` confere o `pix_status` da solicitação (`getRequestPixStatus` em `app/lib/atestado-store.ts`) e só gera/grava com `PAID` — sem pagamento confirmado responde 403, sem banco 503. O botão de demonstração "Liberar PDF" (sem pagamento) foi removido do funil; o desbloqueio acontece pelo Pix (webhook ou verificação manual aprovada).
- **Extras do checkout:** `includeCid` (opção 0) e `includeQr` (opção 1) vão no payload e mandam no PDF — sem CID selecionado a linha some; sem QR selecionado os dois QR codes do modelo são cobertos (retângulos brancos nas posições medidas: superior direito e inferior). Com QR selecionado, permanecem os QRs do modelo.

## V21 - comprovante de pagamento em R2

- **Motivo:** imagem de comprovante (1–5 MB) não vai para o banco; o Neon guarda só metadados e o arquivo fica no Cloudflare R2 (API S3, bucket privado).
- **Tabela:** `db/003_comprovantes.sql` — `id`, `external_ref` (FK), `cpf_key`, `object_key` único, `mime_type`, `size_bytes`, `sha256`, `status` (`PENDING`/`APPROVED`/`REJECTED`) e `created_at`, nos mesmos moldes de `atestado_documentos`.
- **Cliente:** `app/lib/r2.ts` lê `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` e `R2_BUCKET` no servidor (SDK `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`, dependências novas); sem elas, as rotas respondem 503.
- **Upload pré-assinado:** `POST /api/comprovante/upload-url` valida CPF, tipo (JPEG/PNG/WebP/PDF) e tamanho (≤10 MB) e devolve um PUT assinado de 10 min para `comprovantes/{externalRef}/{uuid}.ext` — a imagem vai do navegador direto ao R2. `POST /api/comprovante/confirm` confere o objeto (HEAD), calcula o SHA-256, grava a linha `PENDING` e apaga objeto inválido.
- **Funil:** o bloco "Já paguei — anexar comprovante" na tela do Pix pede a URL, envia o arquivo e confirma; enviar o comprovante **não** aprova o pagamento sozinho (fica `PENDING` para revisão; a geração do PDF segue exigindo Pix `PAID`).

## V22 - aviso de liberação na tela de análise e no anexo

- **Texto ao usuário:** a tela "Analisando seu pagamento..." (a que aguarda o webhook de pago da Aven) e o bloco "Já paguei — anexar comprovante" na tela do Pix passam a dizer que o atestado só é disponibilizado após o envio do comprovante e a confirmação do pagamento. A mensagem de sucesso do envio foi alinhada ao mesmo texto.

## V23 - modal do atestado ao confirmar pagamento e comprovante

- **Gatilho duplo:** com o Pix `PAID` **e** o comprovante enviado (`receiptDone`), o funil dispara a geração uma única vez (mesmo POST do desbloqueio, com a mesma trava de servidor) e abre um modal com o resumo do atestado e botão de download do PDF salvo.
- **Upload sempre visível:** o bloco de anexo saiu de dentro do estado não pago — continua acessível depois que o pagamento confirma, até o envio.
- **Download seguro:** o botão só libera quando o POST de geração responde OK ("Preparando seu PDF..." enquanto isso); fechar o modal não perde nada — o link "Baixar atestado (PDF)" segue na tela do documento.

## V24 - tela do atestado mostra o PDF, sem repetir os dados

- **Prévia real:** com o PDF liberado, a tela do documento embute o próprio arquivo (`<iframe>` para `GET /api/atestado/documento?taxId=...&inline=1`) com botão de download logo abaixo — nada de repetir nome/CPF/motivo em quadros, já que a etapa anterior já anuncia a disponibilidade.
- **Modo inline:** a rota de download aceita `inline=1` (`Content-Disposition: inline`); sem o parâmetro, segue como anexo para o botão baixar.
- **Bloqueado segue igual:** antes do desbloqueio, os quadros de informação e o cadeado de R$ 14,90 continuam.

## V25 - modal embute o PDF

- **Prévia no modal:** junto ao resumo, o modal de liberação agora embute o PDF gerado (`&inline=1`, altura própria no cartão) acima do botão de download — o cliente vê o documento antes de baixar.

## V16 - atestado salvo no banco ao emitir

- **Tabela:** `db/002_atestado_documentos.sql` cria `atestado_documentos` (Neon/Postgres, mesmo padrão do `db/001_atestado_requests.sql`): `id`, `external_ref` (FK para `atestado_requests`), `cpf_key`, `pdf_data` (bytea), `pdf_sha256` e `issued_at`. Aplique no banco com `psql "$DATABASE_URL" -f db/002_atestado_documentos.sql` (ou pelo SQL Editor do Neon).
- **Gravação:** `recordIssuedAtestado` em `app/lib/atestado-store.ts` resolve a solicitação pelo `external_ref` (ou a mais recente do mesmo `cpf_key`), insere a linha ligada ao CPF — nunca em claro, só o HMAC `cpf_key` — e marca `issuance_status = 'ISSUED'` em `atestado_requests`. O `pdfBase64` é opcional: quando um gerador de PDF enviar os bytes, eles são gravados em `pdf_data` com o SHA-256 em `pdf_sha256` (limite de 5 MB validado na rota).
- **Rota:** `POST /api/atestado/documento` recebe `{ taxId, externalRef?, pdfBase64? }`, valida CPF/CNPJ e responde 201; sem `DATABASE_URL` responde 503. Hoje o funil não gera arquivo PDF (o desbloqueio é uma tela), então a emissão é registrada sem bytes; o campo já aceita o arquivo quando o gerador existir.
- **Funil:** ao liberar o PDF (pagamento de R$ 14,90 ou botão de demonstração), `unlockPdf` chama a rota uma única vez por solicitação, sem bloquear a tela se o banco estiver fora.


