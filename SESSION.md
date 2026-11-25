# SESSION.md — Estado atual para continuidade

Este arquivo é um snapshot mutável, não um histórico. Requisitos e decisões
pertencem ao `sdd_kit/`.

## Baseline

- Fase de protótipo de apresentação (`DEC-001`): somente frontend, dados estáticos.
- Direção visual aprovada: opção A, "Cromado na pista" (`frontend/design/direcao-visual.md`,
  contrato completo, com a seção Acabamento preenchida).
- Protótipo construído em `frontend/` (Vite + React + TS, CSS próprio, Motion, Lenis,
  roteador próprio, pré-renderização): landing, `/catalogo`, `/produto/<slug>` (107),
  lista de orçamento, sete rotas de `/admin/*` (métricas em `/admin/metricas`; `/painel` redireciona) e 404. Ver `frontend/README.md`.
- Na última validação completa, `npm run build` passou (typecheck, build, SSR,
  pré-renderização de 120 rotas + 404 e validação dos dados) e `npm test` passou
  (45 testes das regras puras).
- Rodada de ajustes da landing aplicada: hero com mosaico de peças ao fundo
  (`public/img/hero/mosaico-*.jpg`, `DEC-024`), emendas em corte inclinado com filete azul (no lugar da onda, definitivo),
  categorias em cartões marinho com a foto base do caminhão e peças destacadas em SVG
  com zoom por categoria (`public/img/categorias/`), Promoções só com as artes,
  fotos do estoque em largura total, promoções primeiro no catálogo e chips de
  categoria sem corte. Promoções com linhas de velocidade + aurora (Lightfall testado e
  descartado), mapa do Google embutido na seção Loja e foto do caminhão
  também no topo do catálogo.
- Admin de demonstração (`DEC-015`) em `/admin` (login simulado; Produtos, Promoções,
  Vendedores, Métricas), código em `frontend/src/admin/` e `styles/admin.css`. Só visual: edições
  ficam na memória da sessão do admin e não alteram o site.
- Docker: `frontend/docker-compose.yml` (nginx, porta 8084): `docker compose up -d --build`
  em `frontend/`.
- Publicação ativa em `https://mkautoparts.jksoftware.com.br`, pública e sem
  Cloudflare Access (`DEC-016`). Release `a2fed0e0d92a` (anterior `689c84f5f038` em `previous`) em Compose/rede isolados,
  atrás do Nginx central e proxy Cloudflare; TLS `Strict`, renovação simulada e origem
  restrita às faixas oficiais da Cloudflare. Smoke público aprovado nas rotas
  principais e 404; Chrome desktop/celular sem mensagens de console ou rolagem
  horizontal. Runbook e rollback em `deploy/vps/`.
- Imagens de uso no site em `frontend/public/img/` (hero e categorias em JPEG). Os
  materiais recebidos ficam em `docs/produtos/` e `docs/design/`. Fotos da loja foram
  recortadas sem a interface do Instagram, com placas de veículos e logos de
  fornecedores desfocados.
- Repositório público `github.com/JoaoVictorArbegaus/mk-autoparts` (`main`); material bruto do cliente e `.claude/` ficam fora.

## Trabalho ativo

- Definitivo por etapas (`docs/PLANO-DE-SKILLS.md`; skills no item 6; KiProdutos não é modelo).
  Etapa 1 aprovada (`DEC-030` a `DEC-032`). Etapa 2 aprovada: `sdd_kit/10`, `DEC-033` a
  `DEC-037`; falta o `/context` depois no item 5. Próxima: etapa 3 (banco, `jpa-patterns`).
- Uso real do protótipo (`DEC-028`, `docs/planejamento-uso-real.md`, `USO-*`): API em `api/`
  pronta e testada só localmente (ver `api/README.md`); nada publicado até a assinatura do contrato.
- Próxima reunião: aplicar as mudanças pedidas pela MK (hero com mosaico de produtos no
  lugar do caminhão, atendimento travado por link,
  rodízio, escolha de vendedor, painel `/vendedor` com preço, desconto, link, PDF e Word,
  sem quantidades públicas, selo como logo principal, melhorias M1 a M7). Regras em
  `DEC-017` a `DEC-021`; plano em `docs/planejamento-proxima-reuniao.md`; tarefas `REU-*`
  em `TASKS.md`.
- **Aviso ao sócio: a `feat/proxima-reuniao` foi mesclada em `main`** (a pedido do
  responsável) e o trabalho segue direto em `main`. A **próxima publicação na VPS a partir
  de `main` já leva as mudanças da próxima reunião**. A branch `feat/proxima-reuniao`
  (já contida em `main`) pode ser apagada.
- Feito: REU-07 (sem quantidades públicas; `CountUp` removido), REU-08 no cabeçalho e no
  admin (`selo-64/128.webp`), REU-15 (mosaico no hero; no celular, vitrine nítida no topo
  com recorte próprio `vitrine-{640,960}.jpg`, que encolhe com a altura da tela para o
  hero caber inteiro). Também em `main`: faixa de marcas sem botão de pausa, trilhos de
  categorias e promoções sem cartões repetidos (vão até o fim e voltam), botão flutuante
  do WhatsApp escondido enquanto o hero está na tela. Para retomar: em `frontend/`,
  `npm ci` e `npm run dev` (http://127.0.0.1:5173/) ou `docker compose up -d --build`
  (http://127.0.0.1:8084/). REU-01 a REU-03 feitas (fila do rodízio em `mk-fila-v1`, escolha de vendedor na lista, fila em `/admin/vendedores`). REU-13, REU-10, REU-04, REU-05 e REU-14 feitas (área do vendedor em `/vendedor`, `src/vendedor/`; orçamento do cliente em `/orcamento`). REU-06: documento do orçamento no modelo novo da MK (`DEC-025`; especificação e exemplo em `docs/pfd-regras/`, ignorado no Git), em `/vendedor/documento`, PDF pela impressão (rodapé em `@page`) e Word com `docx`; cálculo decimal em `src/vendedor/decimal.ts` e `orcamento.ts` (teste do exemplo: R$ 4.936,74); textos fixos em `src/content/documento.ts`; decisões fiscais a confirmar em PEND-035.
- No Windows, rode os testes com `D:\` maiúsculo (com `d:\` o Vitest falha ao ler `config`).
- Vendedores reais (`DEC-022`): oito, com nomes e WhatsApps em `sdd_kit/03-domain-model.md`
  (autorizados pela contratante; nono dígito já incluído). Fotos em
  `frontend/public/img/vendedores/<codigo>.webp`. Disponibilidade: todos, de segunda a domingo; aviso
  fora do horário comercial (`DEC-023`). Nomes confirmados (nome e sobrenome quando houver).
  Documento do orçamento: o responsável produz o modelo e o coloca no repositório
  (`PEND-035`); validade definida pelo vendedor, que também exclui o link.
- PROTO-05: Lighthouse no celular (`RNF-05`). PROTO-06: placeholders aguardam a MK.
- Melhorias feitas (`DEC-026`): busca por ano (M1), vigência de promoção (M5), compartilhar
  com meu link (M3) e QR do vendedor (M4, `uqr`). Pedidos da validação (`DEC-027`): PDF
  arrastável (`html-to-image`), exportar foto do produto e colar foto no admin.
- DOC-01 e proposta comercial prontos, fora do Git (`JKsoftware/Documentos/MKautoparts/Proposta/`;
  geradores em `Orcamento/_fonte/`). Aguardam revisão do responsável; valores não entram no repositório.

## Continuidade

- Fontes do mosaico (`docs/design/MosaicoProdutos.png`, composição
  `MosaicoProdutos-hero-2400.png` com escala 68 % e folha `docs/design/referencias-mosaico/`)
  ficam só na máquina do responsável (`docs/design/` é ignorado); o site usa os JPGs.
- Vendedores reais no código (REU-11): `?v=daniel`, `luiz`, `marcelo`, `marcelos`, `mauricio`, `silvio`, `taine`, `vitor`; base do painel regerada para eles; fotos ainda não chegaram (iniciais).
- Paleta dos gráficos do painel: `#1C4FD0` e `#EB6834` (validada pela skill `dataviz`).
- Ignore do detector do impeccable: `gradient-text` só em `landing.css` (cromado
  aprovado), em `.impeccable/config.json` (glob `**/styles/landing.css`).
- Destaques das categorias são desenhados em SVG; se o cliente quiser mais realismo,
  trocar por 6 edições da IA sobre `base.png` (prompts na conversa de ajustes) mantendo
  o mesmo cartão e zoom.
- JS principal: ~139 KB gzip (React, Motion, Lenis, dados). Catálogo, produto, painel e
  admin em arquivos separados (lazy; pré-render com `prerender` do React), CSS embutido no
  HTML e fontes locais. Lighthouse no celular registrado na PROTO-05.
- Frases das artes ("peças originais", "grande variedade", "atendimento
  especializado") não entram no texto do site até confirmação.
- Escopo do definitivo em `DEC-031`: IA, WhatsApp Business API e PDF do catálogo ficam fora.
- Agente `gerador-landing`, skills e hook do impeccable ligados por junções em `.claude/`
  (ver `AGENTS.md`); não editar os arquivos por elas.
