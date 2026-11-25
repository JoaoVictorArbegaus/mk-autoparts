# 99 — Registro de decisões

Este documento registra decisões aprovadas que orientam o projeto. Uma decisão aceita
não deve ser reaberta por preferência técnica de uma futura sessão. Mudanças exigem
autorização humana, atualização dos documentos afetados e novo registro aqui.

## Status

- `ACEITA`: decisão vigente.
- `SUBSTITUÍDA`: não vigente; aponta a sucessora.
- `PENDENTE`: requer decisão humana. As pendências do cliente ficam em
  `docs/client-questions.md` com os IDs `PEND-*`.

## Decisões aceitas

### DEC-001 — Fase de protótipo somente frontend

- **Status:** ACEITA (responsável humano).
- **Decisão:** A primeira entrega é um protótipo de apresentação para a MK
  Autoparts: landing page + catálogo online com produtos pré-cadastrados, sem
  backend, banco, autenticação real ou deploy de produção. `DEC-015` acrescenta
  posteriormente um admin apenas demonstrativo, sem persistência.
- **Consequência:** API, banco, administração real e parte de `12`/`13` ficam fora
  do escopo. As especificações do produto definitivo serão decididas depois da
  apresentação, com a KiProdutos como referência de processo.

### DEC-002 — Frontend pelo agente e skills do landing-pages

- **Status:** ACEITA (responsável humano).
- **Decisão:** O frontend segue o agente `gerador-landing` e as skills
  `ui-ux-pro-max`, `design-taste-frontend` e `impeccable` de
  `D:\IntelliJ\Workspace\landing-pages`, ligados por junções em `.claude/agents` e
  `.claude/skills`, com o hook do impeccable em `.claude/settings.local.json`. A
  pasta do cliente do agente é `frontend/`.
- **Consequência:** Checkpoint de direção visual obrigatório; páginas vivas por
  padrão; verificação da Etapa 4 como critério de pronto. Agente e skills não são
  editados por este projeto, porque as junções alteram os originais.

### DEC-003 — Stack Vite + React com várias rotas pré-renderizadas

- **Status:** ACEITA (decisão delegada pelo responsável humano, que pediu landing
  fluida, com componentes React e otimizada).
- **Decisão:** Manter a stack fixa do agente (Vite + React + TypeScript, CSS
  próprio, Motion, Lenis, pré-renderização sem biblioteca extra) em vez de Next.js.
  Estender a pré-renderização para landing, catálogo e cada produto; roteamento
  próprio pela History API. Vitest como única dependência de desenvolvimento
  adicional, para as regras puras.
- **Motivo:** É a stack em que o pipeline e as skills foram calibrados; o protótipo
  não precisa de servidor; o HTML pré-renderizado por produto atende SEO e
  desempenho. Nenhum agente do landing-pages usa Next.js.
- **Consequência:** A stack do produto definitivo foi decidida depois em `DEC-030`.
- **Extensão (REU-06):** biblioteca `docx` (versão fixa) para gerar o orçamento em Word no
  navegador, carregada só quando o vendedor pede o Word. O PDF não usa biblioteca: é a página
  A4 do orçamento impressa pelo navegador ("Salvar como PDF"), porque o protótipo não tem
  servidor; o guia do modelo recomenda Chrome headless no servidor para o produto definitivo.
- **Extensão (REU-18, M4):** biblioteca `uqr` (0.1.2, versão fixa, MIT, sem dependências) para
  o QR Code do link do vendedor, carregada só na área do vendedor (pedaço separado de ~10 KB).
- **Extensão (REU-20):** biblioteca `html-to-image` (1.11.11, versão fixa, MIT) para transformar a
  folha do orçamento em imagem e gerar o PDF como arquivo no navegador (o PDF em si é montado por
  código próprio, `src/vendedor/pdfArquivo.ts`), carregada só na tela do documento. Substitui a
  impressão como caminho principal do "Salvar PDF"; a impressão fica de reserva se a geração falhar.

### DEC-004 — Preço único e promoção individual

- **Status:** SUBSTITUÍDA por `DEC-008`.
- **Decisão:** Cada produto mostra um único preço; promoção individual com preço
  original riscado. Kits, Reels e contas de clientes da KiProdutos não entram.
- **Consequência:** Varejo × atacado fica em `PEND-001`.

### DEC-005 — Dados estáticos tipados extraídos do PDF

- **Status:** ACEITA (responsável humano).
- **Decisão:** Os produtos do protótipo são os reais do PDF que a MK envia hoje,
  transcritos em arquivos TypeScript em `frontend/src/content/`, validados no build.
- **Consequência:** Sem PDF não há massa de produtos; dados fictícios só com selo
  `[EXEMPLO]` e somente se o responsável humano pedir.

### DEC-006 — Lista de orçamento enviada pelo WhatsApp

- **Status:** ACEITA para o protótipo (responsável humano).
- **Decisão:** Lista no navegador (`localStorage`), com quantidade, revalidação
  contra os dados atuais e envio de mensagem pronta pelo WhatsApp, como o carrinho
  da KiProdutos.

### DEC-007 — Busca e filtros

- **Status:** ACEITA (responsável humano).
- **Decisão:** Busca por nome, código interno, códigos originais e marca; filtros
  por categoria, montadora, modelo, marca da peça e promoção; estado na URL.

### DEC-008 — Preço só nas promoções

- **Status:** ACEITA (responsável humano).
- **Decisão:** O PDF do cliente não tem preços; só as promoções têm preço. Produtos
  comuns aparecem sem preço e servem para organizar o que o cliente quer e levar ao
  WhatsApp, onde o atendimento faz o orçamento. Produtos em promoção mostram selo e
  preço promocional (original riscado só se informado).
- **Substitui:** `DEC-004` (preço em todos os produtos).
- **Complemento:** vale para o catálogo público. O orçamento montado pelo vendedor
  pode ter preços e descontos definidos por ele (`DEC-018`).
- **Consequência:** Sem ordenação por preço nem total da lista; filtro "Somente
  promoções" mantido; `Offer` no JSON-LD só em promoção. A lista ganha uma
  observação opcional para o cliente informar o caminhão e a cidade de envio.
  Mostrar preços no futuro fica em `PEND-001`. O documento de dados da empresa
  (`docs/fontes/dados-empresa.md`) indica preços públicos; o responsável humano
  manteve esta decisão para o protótipo.

### DEC-009 — Produto definitivo orientado a vendedores e métricas

- **Status:** ACEITA como direção do produto definitivo (responsável humano); as
  regras detalhadas continuam pendentes (`PEND-017` a `PEND-026`).
- **Decisão:** O objetivo principal do produto é ser o catálogo dos vendedores,
  substituindo o PDF e as imagens de promoção enviadas pelo WhatsApp. O produto
  definitivo terá link por vendedor com atribuição da navegação, registro de
  eventos, carrinho no servidor (ativo, abandonado, finalizado) e painel de
  métricas por vendedor, produto e funil. Direção consolidada e aprovada pelo
  responsável humano nesta decisão.
- **Protótipo:** simulado conforme `DEC-010`, que substitui a decisão anterior de
  não simular nada.
- **Consequência:** O protótipo mantém o destino do WhatsApp e as ações do visitante
  (abrir produto, buscar, adicionar, remover, enviar) em pontos únicos do código,
  para que vendedor e eventos entrem depois sem reescrever componentes
  (`10-architecture.md`).

### DEC-010 — Simulação de vendedores e métricas no protótipo

- **Status:** ACEITA (responsável humano). Fonte:
  `docs/fontes/regras-prototipo-v0.2.md`.
- **Decisão:** O protótipo demonstra, sem backend, o link de vendedor com aviso
  "Atendimento: `<nome>`", o registro das ações do visitante e dos carrinhos
  (finalizados e não finalizados) no `localStorage` e um painel de métricas com
  números fictícios fixos somados às ações da demonstração. O painel fica só na tela
  Métricas do admin (`/admin/metricas`); a rota pública `/painel` foi retirada e
  redireciona para lá (pedido do responsável: o painel já aparece no admin).
- **WhatsApp:** "Enviar pelo WhatsApp" abre o WhatsApp real com a mensagem pronta,
  para o número do vendedor da sessão; os vendedores fictícios usam o número da
  empresa, (49) 99110-0096, para não expor telefones inventados.
- **Painel:** rota sem link na navegação, sem login, `noindex`, com selo de
  demonstração e botão para zerar os dados locais.
- **Fora:** atribuição no servidor, carrinho no servidor,
  abandono por tempo, login, LGPD e integrações (`PEND-020` a `PEND-026`).
- **Substitui:** o item "Protótipo" de `DEC-009`. Os vendedores fictícios e o número
  único da empresa foram substituídos pelos vendedores reais de `DEC-022`.

### DEC-011 — Fluxo de atendimento por vendedor e grupo de vendedores

- **Status:** ACEITA como regra do produto definitivo (responsável humano). Não
  precisa estar no protótipo. **Parcialmente substituída por `DEC-017`:** o trecho
  sobre o visitante sem link (contato central e grupo de vendedores) passa a seguir
  o rodízio e a escolha manual de `DEC-017`. O restante continua vigente.
- **Decisão:**
  - O cliente que entra em contato com a loja pelo WhatsApp é atendido por um
    vendedor, que envia o próprio link do catálogo. A navegação e a lista ficam
    atribuídas a esse vendedor, e o envio vai para o WhatsApp dele.
  - O cliente que entra no catálogo sem link de vendedor envia a lista (ou pede
    contato) para um **contato central** de WhatsApp, por `wa.me` com a mensagem
    pronta. Esse contato encaminha o atendimento para o grupo de WhatsApp dos
    vendedores, onde um vendedor assume. O cliente não entra no grupo.
  - O contato central poderá ser, no futuro, um atendente automático com IA. A IA
    ainda não existe e não faz parte do trabalho atual (`PEND-027`).
  - O vendedor que assume no grupo fecha a venda pelo próprio WhatsApp. O carrinho
    enviado continua com origem "direta" nas métricas. O vendedor só passa a ser o
    dono se o cliente precisar voltar ao catálogo: nesse caso ele manda o próprio
    link, e a navegação e os carrinhos seguintes ficam atribuídos a ele.
- **Protótipo:** sem vendedor, o envio vai para o número da empresa,
  (49) 99110-0096, que faz o papel do contato central (`DEC-010`). O encaminhamento
  ao grupo e a IA não são demonstrados.
- **Consequência:** O site só precisa abrir `wa.me` para um número (vendedor ou
  central), com a mensagem pronta; o link de convite de grupo não é usado. A IA e o
  encaminhamento ficam fora do site, como integração do produto definitivo.
- **Substitui:** a versão anterior desta decisão, que mandava o cliente direto para
  o grupo (o link de grupo não aceita mensagem pronta).

### DEC-012 — Peças com lado direito e esquerdo como um produto

- **Status:** ACEITA (responsável humano).
- **Decisão:** No PDF, a maioria das peças vem em par LD/LE, com códigos MK e
  originais diferentes por lado. Cada peça vira um único produto com `variantes`
  por lado; o visitante escolhe LD, LE ou o par ao adicionar à lista, e cada lado
  vai com o próprio código para o WhatsApp.
- **Consequência:** O item da lista passa a ser produto + lado; busca encontra o
  produto por qualquer código de lado.

### DEC-013 — Artes de promoção na landing

- **Status:** ACEITA (responsável humano).
- **Decisão:** As artes de promoção recebidas do cliente (`docs/produtos/`)
  aparecem num carrossel na landing, cada uma levando ao produto em promoção. O
  produto tem card e detalhe próprios, com a peça recortada da arte e o preço da
  arte (`RN-02A`). O texto das artes não substitui o texto acessível: cada arte tem
  `alt` com produto e preço.
- **Consequência:** As promoções atuais são três peças que não estão no PDF:
  paralama Bitrem Randon até 2008 (LD/LE, R$ 109,90 cada), caixa de ferramentas
  50 L com suportes (R$ 439,00) e caixa de lanterna Randon original (LD/LE,
  R$ 119,90 cada lado). As artes não trazem preço "de".

### DEC-014 — Contatos, endereço e marca

- **Status:** ACEITA (responsável humano).
- **Decisão:** Para o protótipo, usar o endereço Av. Corina Caon, 103 – Ponte
  Grande, Lages – SC. O PDF de abril de 2025 traz R. Josefina Amorim, 364; por isso
  rua, número, complemento, bairro, cidade, UF e CEP serão reapresentados ao
  contratante para confirmação (`PEND-028`). WhatsApp
  (49) 99110-0096 para a lista e os botões de contato; telefone (49) 3018-8278
  exibido como "Ligar" no contato e no rodapé. Identidade pelo sistema de
  logotipos v1.1, com grafia "MK Autoparts".
- **Resolve:** `PEND-005` (parte de telefones) e `PEND-018`.

### DEC-015 — Admin de demonstração no protótipo

- **Status:** ACEITA (responsável humano). Amplia `DEC-001` e `DEC-010`.
- **Decisão:** O protótipo ganha um admin de demonstração em `/admin`, com login simulado (aceita
  qualquer usuário e senha; sessão marcada só no navegador) e as telas Produtos (lista, busca,
  filtros, novo, editar, ativar/desativar), Promoções (pôr/tirar produto, preço), Vendedores
  (cadastro, link `?v=` para copiar, ativar/desativar) e Métricas (o painel de `DEC-010` dentro do
  admin).
- **Efeito:** só visual. As telas respondem durante a sessão (listas e formulários atualizam na
  memória), mas nada altera o site público e tudo volta ao original ao recarregar. Cada tela mostra
  o selo "Demonstração: nada é salvo no site".
- **Fora:** autenticação real, permissões, upload real de imagem, persistência e API (produto
  definitivo, `DEC-031`).
- **Consequência:** `/admin/*` é `noindex`, fora da navegação pública e sem eventos de rastreio;
  edição de produto usa `/admin/produtos/editar?slug=` para a rota ser pré-renderizada.

### DEC-016 — Publicação pública do protótipo

- **Status:** ACEITA (responsável humano).
- **Decisão:** O protótipo em `mkautoparts.jksoftware.com.br` é acessível ao público,
  sem Cloudflare Access, senha ou lista de identidades. O proxy da Cloudflare fornece
  DNS/CDN/TLS de borda, mas não autentica visitantes.
- **Admin demonstrativo:** `/admin` também é publicamente acessível por URL direta.
  Continua valendo `DEC-015`: qualquer login é aceito, nada persiste e nenhuma ação
  altera o catálogo público.
- **Consequência:** `noindex` permanece em todas as rotas para desencorajar indexação,
  mas não é apresentado como controle de acesso. A origem pode aceitar somente as
  faixas da Cloudflare para impedir acesso direto ao IP sem restringir o público.
- **Limite:** esta decisão vale apenas para o protótipo sem backend ou dados reais; o
  produto definitivo exigirá autenticação e autorização nas áreas administrativas.

### DEC-017 — Cliente do vendedor, rodízio e escolha de vendedor

- **Status:** ACEITA (responsável humano). Regra do produto definitivo; a versão
  seguinte do protótipo a demonstra de forma simulada (`DEC-010`). Os detalhes que
  restam do rodízio estão no fim desta decisão.
- **Contexto:** na MK, cada vendedor tem clientes próprios que só ele atende. Neste
  momento o cliente não tem conta: quem define o vendedor é o link que ele abriu.
- **Decisão:**
  - **Chegou por link de vendedor:** o atendimento fica travado nesse vendedor. O
    site não oferece a escolha de outro vendedor; "Solicitar orçamento" leva ao
    WhatsApp dele. Se o cliente abrir o link de outro vendedor, vale o link aberto
    por último.
  - **Chegou sem link de vendedor:** ao finalizar a lista, "Solicitar orçamento"
    distribui o atendimento por **rodízio**: uma fila circular de vendedores, um
    cliente para cada um na ordem de chegada, e a fila avança a cada pedido.
  - **Escolha manual (só sem link):** no fim da lista, perto do botão de orçar, uma
    seção com foto e nome dos vendedores permite ao cliente escolher um. A escolha
    redireciona ao WhatsApp do vendedor escolhido e **consome a vez** do rodízio.
  - **Fila:** lista ordenada; o primeiro é o da vez. Quem atende um cliente, por
    rodízio ou por escolha, vai para o **fim** da fila. Os demais mantêm a ordem.
    Exemplo: fila A B C D E F; o cliente escolhe D, e a fila vira A B C E F D; outro
    cliente escolhe F, e a fila vira A B C E D F.
- **Substitui:** o trecho de `DEC-011` em que o visitante sem link envia a lista ao
  contato central. O contato central e a IA continuam fora do plano atual.
- **Protótipo:** a fila fica no `localStorage` do navegador, portanto só demonstra a
  sequência; o rodízio real exige servidor para ser compartilhado entre todos os
  visitantes.
- **Fila única, sem prazo e sem cobrança de resposta:** há um só rodízio, com todos os
  vendedores ativos. A atribuição pelo link `?v=` não tem prazo de validade. Vendedor que
  não responde não é responsabilidade do sistema por ora; depois que a equipe se adaptar,
  entra a confirmação de atendimento no painel (`DEC-018`).

### DEC-018 — Painel do vendedor: orçamento, preços, link e documento

- **Status:** ACEITA (responsável humano). Direção do produto definitivo; a versão
  seguinte do protótipo demonstra o painel de forma simulada, sem backend, ampliando
  `DEC-015`.
- **Decisão:** o produto terá um painel **somente para os vendedores**, em rota
  separada da administração do catálogo (`DEC-021`). Nele o vendedor:
  - monta um orçamento (carrinho) com itens específicos para um cliente;
  - define o **preço** de cada item (ou envia sem preço, a critério dele) e pode
    aplicar **desconto**, em valor ou em porcentagem, em itens específicos ou no total.
    O cliente vê o preço antigo riscado, o novo logo abaixo e, ao lado dos dois, a
    porcentagem de desconto;
  - escolhe como encaminhar o orçamento: **link**, **PDF** ou **documento editável**
    (Word), um, dois ou os três;
  - o link abre o orçamento com os itens, os preços e o desconto, atribui a sessão ao
    vendedor e trava a escolha de outro (`DEC-017`). O cliente pode alterar o
    orçamento (quantidades, remover, adicionar produtos) e falar apenas com o vendedor
    dono do link, ou só pedir o orçamento. O PDF e o documento trazem os mesmos dados
    com a identidade da MK Autoparts.
- **Relação com `DEC-008`:** o catálogo público continua sem preço fora de promoção.
  Só o orçamento do vendedor tem preço, digitado por ele.
- **Protótipo:** o link carrega o orçamento na própria URL e os arquivos são gerados
  no navegador. Nada é salvo em servidor. PDF e Word exigem bibliotecas novas, com
  registro conforme `DEC-003`. Na URL o cliente consegue alterar os valores; por isso
  o orçamento só é confiável no produto definitivo, salvo no servidor.
- **Orçamentos ativos e avisos:** o painel lista os orçamentos ativos do vendedor. Quando
  o cliente altera um deles pelo link, o painel mostra o aviso e o que mudou, até o
  vendedor marcar como visto. Por enquanto o aviso é só dentro do painel; WhatsApp, e-mail
  ou som ficam para depois. A demonstração funciona no mesmo navegador (duas abas); entre
  aparelhos o aviso exige servidor.
- **Validade e exclusão do link:** o vendedor define a validade de cada orçamento e pode
  excluir o link a qualquer momento (contratante). Link expirado ou excluído não mostra o
  orçamento.
- **Formatos:** o responsável produz o modelo do PDF e do Word e o coloca no repositório.
  Com um padrão pronto, mostra-se à contratante e pergunta-se o que ela quer que seja
  editável, além do já definido (`PEND-035`). A forma de avisar mudanças é só no painel,
  por enquanto.
- **Depois do uso:** com o sistema adotado pela equipe, um mecanismo de confirmação de
  atendimento no painel do vendedor e o retorno do vendedor sobre a venda (o que foi
  vendido, ou por que não foi concluída). Não faz parte do protótipo nem do primeiro
  produto; também é o caminho para tratar vendedor que não responde, que por ora não é
  responsabilidade do sistema.
- **Fora:** login real, histórico completo, status comerciais e métricas do vendedor
  (produto definitivo, `DEC-031`).

### DEC-019 — Nenhuma quantidade de peças em local público

- **Status:** ACEITA (responsável humano).
- **Decisão:** nenhuma página pública mostra quantidade de peças: nem por marca de
  veículo, categoria ou produto, nem o total do catálogo, nem o contador de resultados
  da busca ou dos filtros, nem números no bloco "Sobre". No lugar dos números do
  "Sobre" entram fatos já confirmados: "Desde 2021", "Envio para todo o Brasil" e
  "Loja em Lages – SC". A faixa de marcas da landing mostra só os nomes. O catálogo mostra apenas os produtos na rolagem ou depois de
  filtrar por categoria.
- **Alcance:** áreas internas (`/admin`, `/painel`, painel do vendedor) podem mostrar
  contagens. A quantidade que o cliente coloca na própria lista não é afetada.

### DEC-020 — Logo principal: selo oficial

- **Status:** ACEITA (responsável humano). Substitui `DEC-014` e a seção "Marca e
  materiais" de `08-frontend-specification.md` no que diz respeito ao logo principal.
- **Decisão:** o logo principal do site, do painel do vendedor e dos documentos é o
  selo oficial pedido pelo contratante: `docs/design/selo-oficial/mk-04-selo-oficial-*.png`
  (512, 1080 e 1600 px), em tamanho adaptado a cada uso. Rodapé, favicons, monograma e
  demais partes continuam como estão, pelo sistema de logotipos v1.1, com a grafia
  "MK Autoparts".
- **Consequência:** o selo é imagem raster circular; o cabeçalho precisa de altura ou
  de uma composição que o acomode, e o monograma (`DEC-014`) deixa de ser o logo do
  cabeçalho no celular se o selo couber. A direção visual (`direcao-visual.md`)
  é ajustada junto com a implementação.

### DEC-021 — Contas: só a equipe da MK

- **Status:** ACEITA (responsável humano).
- **Decisão:** nesta fase o cliente final não tem conta. Só a equipe da MK faz login: o
  **administrador principal** controla quais contas acessam a área do vendedor
  (`/vendedor`) e a administração.
- **Protótipo:** login simulado nas duas áreas (`DEC-015`). O login real, os perfis e as
  permissões entram no produto definitivo (`RN-16`, `DEC-031`).

### DEC-022 — Vendedores reais da MK no protótipo

- **Status:** ACEITA (responsável humano). Substitui os vendedores fictícios de
  `DEC-010`.
- **Decisão:** o protótipo usa os oito vendedores da MK com nome e WhatsApp reais,
  autorizados pela contratante (`03-domain-model.md`). Cada vendedor tem o próprio
  link `?v=<código>`, entra no rodízio (`DEC-017`) e recebe o pedido no próprio
  WhatsApp. A foto fica em `frontend/public/img/vendedores/<codigo>.webp`; até chegar,
  aparecem as iniciais.
- **Número da empresa:** (49) 99110-0096 continua nos botões de contato geral (botão
  flutuante com a lista vazia, "Falar no WhatsApp", loja e rodapé), onde não há
  vendedor definido.
- **Consequência:** a base fictícia do painel de métricas (`demo-metricas.ts`) passa a
  usar esses vendedores. O repositório e o site são públicos, mas a contratante
  autorizou o uso dos nomes e números.
- **Nomes:** nome e sobrenome quando houver, só o nome quando for um só; Marcelo e
  Marcelos são pessoas diferentes (contratante).

### DEC-023 — Disponibilidade dos vendedores e horário comercial

- **Status:** ACEITA (contratante, resposta a `PEND-038`). **Substitui** a versão anterior,
  em que o vendedor fora do horário saía do rodízio e da escolha.
- **Decisão:** os vendedores ficam disponíveis de segunda a domingo, a qualquer hora. Não
  há horário por vendedor, ninguém é pulado no rodízio e ninguém some da escolha manual
  (`DEC-017`). O **horário comercial** é único, de segunda a sexta, das 8h às 18h
  (Brasília). Fora dele, o site mostra um aviso de que o tempo de resposta dos vendedores
  é indeterminado.
- **Consequências:** não existe caso de "todos indisponíveis"; o cliente que chegou pelo
  link de um vendedor segue com ele, com o mesmo aviso; folga e férias não são
  controladas pelo site.
- **Protótipo:** o horário comercial é uma constante de configuração, sem edição no admin.
  Feriados não foram citados e não são tratados.

### DEC-024 — Hero com mosaico de produtos

- **Status:** ACEITA (responsável humano). Altera a direção visual aprovada
  (`frontend/design/direcao-visual.md`) no hero.
- **Decisão:** a landing deixa de usar a foto do caminhão no hero. No lugar entra uma
  **imagem de fundo com um mosaico de peças para caminhão**, em toda a área do hero, por
  trás do texto, da busca e dos botões (referência: `docs/design/MosaicoSubstituicao.jpg`).
- **Imagem:** ilustrativa, gerada por IA a pedido do responsável
  (`docs/design/MosaicoProdutos.png`, 1672 × 941), reduzida a 68 % e ancorada à direita numa
  tela 2400 × 1350 com fundo desfocado e escurecido (`MosaicoProdutos-hero-2400.png`), para
  as peças não ficarem grandes demais. Mostra peças do mesmo contexto e das mesmas
  categorias do catálogo, não os produtos do estoque; por isso não é usada como foto de
  produto em nenhum outro lugar. Sem texto, preço, quantidade (`RN-14`) ou logos. A imagem
  não é clicável.
- **Composição:** no desktop, o mosaico fica ao fundo de todo o hero, com véu marinho à
  esquerda e sombra radial atrás do texto para o contraste. No celular, um recorte próprio do
  mosaico (peças inteiras) vira uma **vitrine nítida no topo** do hero, que desvanece para o
  marinho onde começa o título; o texto fica sobre fundo limpo e o hero tem a altura do
  conteúdo (revisão impeccable: em tela cheia o mosaico ficava ampliado e borrado atrás do
  texto). Versões em `frontend/public/img/hero/mosaico-{800,1280,1672,2400}.jpg` (desktop; fonte atual: `Mosaico_Neon_de_Iluminacao_Automotiva-v2.png`, reduzida a 68 % e ancorada à direita, com parallax na rolagem) e
  `vitrine-{640,960}.jpg` (celular), com preload por `media` no `index.html`.
- **Alcance:** vale só para o hero (confirmado pelo responsável). O topo do catálogo e os
  cartões de categoria seguem com a foto do caminhão.
- **Consequência:** Lighthouse no celular (`RNF-05`) conferido depois da troca.

### DEC-025 — Documento do orçamento no modelo novo da MK

- **Contexto:** a MK pediu campos novos no documento do orçamento, a partir de um orçamento de
  fornecedor que ela usa. O responsável entregou a especificação, o exemplo em PDF e Word, o
  contrato de dados e o cálculo de referência (`docs/pfd-regras/MKautoparts/`, fora do Git:
  traz um orçamento real com dados de terceiros).
- **Decisão:** o documento passa a ter código de venda, cliente PJ ou PF, entrega e pagamento,
  Nº compatível, unidade, IPI e ST por item, frete, impostos (dedução), cubagem e pesos, com o
  cálculo de `orcamento_modelo.py` (desconto no total rateado antes do IPI; total = produtos +
  IPI + ST + frete − impostos), em aritmética decimal.
- **Escolhas do responsável nesta implementação:** o **CNPJ da MK passa a sair no rodapé do
  documento** (só no documento; o rodapé do site segue sem CNPJ); o **cliente é obrigatório**
  (razão social ou nome); o **link não leva dados pessoais do cliente** (a URL fica no
  histórico do WhatsApp e nos logs do servidor), mas leva todos os valores, para os totais
  serem iguais aos do PDF.
- **Comportamento de demonstração (a confirmar com a MK, `PEND-035`):** desconto no total
  rateado antes do IPI (muda a base do IPI); ST somado depois do IPI; IPI, ST, peso e medidas
  digitados no orçamento (o catálogo não tem); código de venda digitado pelo vendedor;
  sem numeração de página; PDF pela impressão do navegador (sem servidor, `DEC-001`), com o
  rodapé nas caixas de margem da página (Chrome e Edge).

### DEC-026 — Melhorias da próxima reunião: busca por ano, compartilhar, QR e vigência

- **Status:** ACEITA (responsável humano). Escopo das melhorias M1 a M7 revisado: M1, M3, M4 e
  M5 aplicadas; M2 (lembrar o caminhão do cliente) fica para o futuro; M6 já existia
  (`/vendedor/documento`); M7 não é necessária (o vendedor já edita o orçamento).
- **M1 — Busca por veículo com ano:** o catálogo filtra por marca, modelo e **ano**
  (`?ano=`, só com a marca escolhida). Com ano, aparecem **primeiro** as peças cujo período
  cadastrado cobre o ano e, **depois**, as peças sem ano cadastrado, marcadas com um asterisco
  amarelo cuja dica diz "Ano não cadastrado no sistema" (e uma nota acima da grade). Peças cujo
  período cadastrado exclui o ano saem. A landing ganha o bloco "Buscar pelo veículo" (marca →
  modelo → ano → "Ver peças") na faixa de marcas.
- **M3 — Compartilhar com meu link:** com o vendedor logado em `/vendedor` (sessão da aba), o
  produto e o catálogo (com busca e filtros) mostram "Compartilhar com meu link", que gera a
  página com o `?v=` dele (`DEC-017`). No celular abre o compartilhamento do aparelho; no
  computador copia. O cliente comum nunca vê o botão. Os cartões de categoria da landing não
  têm o botão (são links; o catálogo filtrado pela categoria cobre o caso).
  **Simulação:** a "sessão" é a aba em que o vendedor escolheu o nome em `/vendedor`, sem
  senha. No produto definitivo, há login real só para a equipe da MK (`DEC-021`) e cada perfil
  logado vê funções próprias ao navegar pelo catálogo (o vendedor, "Compartilhar com meu
  link"); sem login, nenhuma dessas funções aparece.
- **M4 — QR Code:** a área do vendedor mostra "Meu link e QR Code": o link pessoal, compartilhar,
  copiar, o QR (marinho sobre branco), baixar a imagem (PNG com nome e "MK Autoparts") e
  imprimir. Biblioteca registrada em `DEC-003`.
- **M5 — Promoção com início e fim opcionais:** `promocao.inicio` e `promocao.fim`
  (AAAA-MM-DD, Brasília). Sem datas, vale sempre. Antes do início fica "Agendada", depois do fim
  "Encerrada" (o dia do fim ainda vale); fora do período o site mostra o produto sem preço e sem
  a arte. O admin de demonstração edita as datas e mostra a situação. Nenhuma data foi inventada
  nos dados; a regra final depende de `PEND-004`.

### DEC-027 — Pedidos da reunião de validação: enviar o PDF, exportar a foto e colar a foto

- **Status:** APROVADA pelo responsável (protótipo).
- **Contexto:** Na reunião de validação, a MK pediu: mandar o PDF do orçamento para quem quiser
  sem baixar e procurar o arquivo; exportar a foto do produto (os vendedores fazem muito isso);
  trocar a foto do produto copiando a imagem e colando (Ctrl+V).
- **Tela "Orçamento pronto":** a primeira ação é "PDF e Word"; as ações do link (enviar ao
  cliente, copiar e abrir) ficam em "Gerenciar link", fechado até o vendedor clicar.
- **PDF arrastável (REU-20):** ao abrir o documento, o PDF é gerado em segundo plano. Um selo
  amarelo diz que está preparando; pronto, fica verde e orienta usar "Enviar PDF" ou arrastar
  para uma pasta. "Enviar PDF" abre o compartilhamento do aparelho (celular e Windows, com o
  WhatsApp do computador; testado pelo responsável); sem ele, baixa o arquivo. A prévia e a ficha
  com o nome do arquivo podem ser arrastadas como arquivo só para a área de trabalho e pastas
  (Chrome e Edge): o navegador não entrega o arquivo a outros apps nem a outra aba. Por isso, no
  computador, o PDF pronto **baixa sozinho** (uma vez por versão do orçamento; o vendedor pode
  desligar em "Baixar o PDF automaticamente ao abrir", guardado no navegador) e o selo orienta a
  arrastar o arquivo do painel de downloads do navegador para a conversa: um arquivo baixado vai
  para qualquer app ou aba. No protótipo o arquivo é PDF; no PDF o texto é imagem (não
  selecionável). **Sistema definitivo:** o PDF sai do servidor e o perfil do usuário (vendedor ou
  admin) define se, ao abrir o documento, ele já baixa em PDF, em Word ou não baixa.
- **Exportar foto (REU-21):** no produto, "Exportar foto" abre uma janela com a imagem do produto
  (foto, nome, códigos, logo da MK, preço opcional e o contato: vendedor logado, senão o vendedor do
  link, senão o WhatsApp da MK). No protótipo aparece para todos; no sistema definitivo, só para
  quem estiver logado com conta da MK (admin, vendedor). Com o mesmo selo amarelo/verde, o vendedor arrasta a
  imagem para a conversa, compartilha (celular), copia (Ctrl+V no WhatsApp do computador) ou baixa.
  Gerada no navegador, sem biblioteca.
- **Atalho para o site:** a área do vendedor tem "Ver o site" no cabeçalho e "Voltar para o site"
  na escolha do vendedor, na mesma aba (a sessão do vendedor continua ao navegar pelo site).
- **Colar a foto (REU-22):** no admin de demonstração, clicar na foto do produto (na lista ou no
  cadastro) e colar (Ctrl+V) troca a foto; arrastar um arquivo para cima também. No celular segue
  "Trocar foto". Como o resto do admin, a troca vale só na sessão.

### DEC-028 — Protótipo em uso real: produtos no servidor e senha do admin

- **Status:** APROVADA pelo responsável. Publicada na VPS (release `2956e1c07621`).
- **Contexto:** A MK fechou o contrato e vai usar o protótipo enquanto o sistema definitivo
  é desenvolvido. Com os produtos só no navegador, o que o admin cadastra não aparece para
  ninguém e se perde.
- **Decisão:** Exceção a `DEC-001`: o protótipo ganha uma API mínima com SQLite na mesma
  publicação da VPS **só para os produtos** (cadastro, ativação, promoções e fotos) e uma
  **senha única do admin**, com troca obrigatória no primeiro acesso e senha inicial
  definida só no servidor. Orçamentos, login do vendedor, vendedores, rodízio e métricas
  continuam como estão, para deixar claro que o sistema definitivo é outro trabalho.
  Produtos exportáveis em JSON para o sistema definitivo.
- **Consequência:** Plano, API, segurança e etapas em `docs/planejamento-uso-real.md`
  (tarefas `USO-*`).

### DEC-029 — Teste antes do contrato: produtos salvos só no navegador

- **Status:** SUBSTITUÍDA por `DEC-028`, publicada na release `2956e1c07621`. O código desta
  versão fica na tag `prototipo-navegador` (`0cbbe49`).
- **Contexto:** A MK quis testar o cadastro de produtos antes de assinar o contrato, e a
  versão com produtos no servidor (`DEC-028`) só seria liberada depois da assinatura.
- **Decisão:** O admin de demonstração gravava os produtos (com promoções e fotos embutidas,
  até 800 px em WebP) no `localStorage` do navegador (`mk-produtos-locais-v1`). Nesse
  navegador, o produto aparecia no site, na lista de orçamento e na área do vendedor; em
  outro navegador ou aparelho, não.
- **Consequência:** Produtos cadastrados nesse teste continuam só no navegador em que foram
  salvos, na chave `mk-produtos-locais-v1`, e não são migrados para o servidor: valem só os
  cadastrados na versão com servidor (responsável).

### DEC-030 — Stack do sistema definitivo

- **Status:** ACEITA (responsável humano). Resolve `PEND-009`.
- **Decisão:** Backend em Java 21 + Spring Boot 4, a mesma base da KiProdutos. Frontend
  mantido em Vite + React 19 + TypeScript com pré-renderização (`DEC-003`), sem Next.js.
  O banco, a organização dos módulos, o uso de Lombok e o `spring-modulith` são decididos
  nas etapas 2 e 3 de `docs/PLANO-DE-SKILLS.md`.
- **Motivo:** É a base que a equipe já domina. O frontend do protótipo cumpre RF-01 a
  RF-60, e a pré-renderização atende SEO e desempenho; trocar de framework não traria
  ganho para a MK. A KiProdutos não é modelo de arquitetura (`AGENTS.md`).
- **Consequência:** `10-architecture.md` descreve a arquitetura na etapa 2. O frontend
  passa a ler e gravar pela API o que hoje vem do arquivo de dados ou do `localStorage`
  (tabela de `04-functional-requirements.md`). Dependência nova segue o registro de
  `DEC-003`.

### DEC-031 — Escopo e regras do sistema definitivo

- **Status:** ACEITA (responsável humano, etapa 1 de `docs/PLANO-DE-SKILLS.md`). Resolve
  `PEND-011`, `PEND-020`, `PEND-021`, `PEND-023` e `PEND-030`, e parte de `PEND-024`.
- **Decisão:**
  - A primeira versão é o protótipo funcionando de verdade: RF-01 a RF-60 com dados,
    contas e métricas reais, mais RF-61 a RF-64. Preço público, estoque, venda online,
    conta do cliente e resultado do orçamento ficam fora (`01-product-scope.md`).
  - O carrinho do visitante fica no servidor; o navegador guarda só o identificador
    anônimo, sem cópia da lista.
  - Carrinho com itens, sem envio e sem atividade há 24 horas passa a não finalizado;
    volta a ativo se o visitante mexer nele. Finalizar continua sendo o envio pelo
    WhatsApp ("Solicitar orçamento").
  - Dois papéis: Administrador (catálogo, promoções, vendedores, contas, métricas e
    consulta de todos os orçamentos) e Vendedor (os próprios orçamentos e as próprias
    métricas).
  - O orçamento mantém os estados ativo, encerrado e excluído, além da validade.
  - O painel de métricas filtra por período: "7 dias", "30 dias" (padrão), "Mês atual" e
    intervalo livre.
  - O visitante atendido pelo rodízio ou pela escolha fica com o vendedor que o atendeu,
    sem prazo, como se tivesse entrado pelo link dele.
  - Desativar o vendedor também bloqueia o acesso dele à área do vendedor; os orçamentos
    ficam guardados, e reativar devolve tudo.
- **Motivo:** A MK precisa trocar o PDF e as imagens pelo catálogo com dados reais sem
  esperar por funções novas. Guardar o carrinho só no servidor evita duas cópias da lista.
  O vendedor que atendeu continua dono do cliente, como em `DEC-017`.
- **Consequência:** Regras em `02-business-rules.md` (`RN-04`, `RN-07` a `RN-13`,
  `RN-16`), domínio em `03-domain-model.md`, requisitos em `04-functional-requirements.md`
  (RF-61 a RF-64) e aceite em `06-acceptance-criteria.md` (AC-17 a AC-21). O protótipo
  continua como está; as diferenças aparecem como "No protótipo".

### DEC-032 — Domínio em cinco contextos

- **Status:** ACEITA (responsável humano).
- **Alternativas consideradas:**
  - **Cinco contextos (escolhida):** Catálogo, Atendimento, Orçamento, Engajamento e
    Contas. Cada um muda por motivos próprios, e a fila do rodízio, ponto de disputa entre
    visitantes, fica isolada.
  - **Três contextos:** Catálogo, Vendas (atendimento, orçamento e carrinho) e Contas. Tem
    menos fronteiras, mas Vendas misturaria a fila, o cálculo decimal do orçamento e o
    carrinho anônimo e cresceria rápido.
  - **Modelo único:** descartado, porque junta regras que mudam por motivos diferentes
    (fila, cálculo do orçamento, carrinho) e deixa sem isolamento o ponto de disputa.
- **Decisão:** Cinco contextos, com referências entre eles só por identificador. A fila do
  rodízio é um agregado próprio, alterado um pedido de cada vez. O pedido de orçamento e a
  desativação do vendedor são as únicas gravações que alteram mais de um agregado.
- **Consequência:** `03-domain-model.md` descreve agregados, invariantes e eventos. A
  etapa 2 transforma os contextos em módulos (`10-architecture.md`) e decide como gravar
  juntas as duas operações compostas.

### DEC-033 — Backend em monólito modular com clean architecture

- **Status:** ACEITA (responsável humano, etapa 2 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas** (quanto separar a regra de negócio do banco):
  - **Domínio puro em todos os agregados:** regras testáveis sem nada, mas cerca de duas
    vezes mais classes, inclusive em Categoria, Montadora e Evento, que não têm regra.
  - **Agregado como entidade JPA:** menos código, mas a JPA dita o formato da classe
    (construtor vazio, campos mutáveis, carregamento preguiçoso) e a regra divide o arquivo
    com o banco, contra a regra da dependência.
  - **Domínio puro onde há regra, acesso direto onde não há (escolhida).**
- **Decisão:**
  - Um backend Spring Boot só, com seis módulos: os cinco contextos de `DEC-032` e o
    `nucleo` de objetos de valor. Dependências para dentro e sem ciclo; cada módulo expõe
    uma API pública na raiz do pacote e mantém o resto interno.
  - Domínio puro (sem Spring, JPA ou Jackson) em Produto, Vendedor, Fila do rodízio,
    Atribuição, Orçamento, Carrinho e Conta. Categoria, Montadora e Evento vão direto à
    persistência, e Métricas é consulta de leitura. Os casos de uso podem usar `@Service`
    e `@Transactional`, com assinaturas só de records e tipos do domínio.
  - O pedido de orçamento e a desativação do vendedor gravam numa transação única do
    banco. Os eventos de domínio são síncronos, dentro da transação de quem publica.
  - Abrir o link do orçamento chama o Atendimento direto (sem o evento
    `LinkDoOrcamentoAberto`), e o identificador do visitante fica no `nucleo`: os dois
    evitam ciclos entre módulos.
  - O carrinho não finalizado é calculado na leitura (última atividade + 24 horas), sem
    rotina agendada.
- **Motivo:** Com um banco só, a transação garante o "tudo ou nada" de `03-domain-model.md`
  sem retentativa nem idempotência. O domínio puro fica onde as regras mudam
  (`PEND-004`, `PEND-035`) e onde o teste sem banco vale; os cadastros sem regra não
  pagam a conversão.
- **Consequência:** Módulos, camadas, consistência e eventos em `10-architecture.md`;
  `03-domain-model.md` ajustado (eventos, carrinho, consistência).

### DEC-034 — Spring Modulith só para verificar os módulos

- **Status:** ACEITA (responsável humano).
- **Alternativas consideradas:**
  - **Com o registro de publicação de eventos (entrega garantida):** só vale com reações
    assíncronas, e o desenho de `DEC-033` não tem nenhuma.
  - **Fora do projeto:** as fronteiras ficariam só na revisão; com agentes de IA
    escrevendo o código, um ciclo ou um acesso a pacote interno entraria sem ninguém ver.
  - **Só a verificação (escolhida).**
- **Decisão:** Entram `spring-modulith-starter-core` e `spring-modulith-starter-test`
  (só nos testes), da linha 2.x que acompanha o Spring Boot 4 (versão exata na criação do
  projeto). Um teste com `ApplicationModules.of(...).verify()` roda no build. Sem
  registro de publicação, sem `@ApplicationModuleListener` e sem ouvinte assíncrono.
- **Consequência:** A skill `spring-modulith` fica instalada (`docs/PLANO-DE-SKILLS.md`).
  Se um dia uma reação precisar ser assíncrona, entram juntos o registro JDBC, a
  migração da tabela e ouvintes idempotentes.

### DEC-035 — Sem Lombok

- **Status:** ACEITA (responsável humano).
- **Alternativas consideradas:**
  - **Lombok só nas entidades JPA dos adaptadores** (`@Getter`, `@Setter`,
    `@NoArgsConstructor`; proibidos `@Data` e `@EqualsAndHashCode` em entidade): menos
    linhas, mas uma dependência e uma regra a vigiar na revisão.
  - **Lombok liberado:** descartado, porque `@Data` e `@Setter` no domínio furam as
    invariantes de `DEC-033`.
  - **Sem Lombok (escolhida).**
- **Decisão:** Nenhum Lombok. `record` para objetos de valor, DTOs, comandos e eventos;
  agregados com construtor explícito e métodos de regra, sem setters; entidades JPA
  escritas por extenso.
- **Consequência:** Sem processador de anotação no build. A skill `conventions`, que proíbe
  Lombok, deixa de conflitar (`docs/PLANO-DE-SKILLS.md`).

### DEC-036 — Catálogo e produto montados no navegador pela API

- **Status:** ACEITA (responsável humano).
- **Contexto:** No protótipo, o build pré-renderiza cada produto (`RNF-04`). No definitivo,
  o admin cadastra produtos a qualquer hora, e um produto novo ficaria sem página até um
  novo build.
- **Alternativas consideradas:**
  - **Regerar as páginas quando o catálogo muda:** um container Node com o
    `entry-server.js` regera as rotas depois de cada gravação. Mantém o HTML completo e a
    prévia do produto no WhatsApp, ao custo de um container e de uma rotina.
  - **Renderizar no servidor a cada acesso:** sempre atualizado, mas um servidor Node em
    todo pedido, cache e o fim do site estático (`DEC-003`).
  - **Casca pré-renderizada, dados pela API (escolhida).**
- **Decisão:** O build pré-renderiza a landing e as cascas do catálogo e do produto. Os dados
  vêm da API: o catálogo inteiro é baixado uma vez por visita, e o detalhe do produto
  preenche título, descrição, Open Graph e JSON-LD no navegador.
- **Motivo:** No dia a dia, os vendedores mandam o link pessoal, sem produto, e mandam
  peças com "Exportar foto" (`DEC-027`). Mandar o link de um produto é raro (responsável).
  Não vale um container e uma rotina para isso.
- **Consequência:** `RNF-04` e `RNF-11` mudam: o link de um produto mostra no WhatsApp a
  prévia geral do site, e o Google indexa os produtos só depois de rodar o JavaScript.
  Reabrir esta decisão se a MK quiser ser achada no Google pelo código da peça ou se o
  link de produto passar a ser usado com frequência (alternativa de regerar as páginas).

### DEC-037 — PDF do orçamento no servidor com Playwright; Word no navegador

- **Status:** ACEITA (responsável humano). Detalha o "PDF sai do servidor" de `DEC-027`.
- **Contexto:** A MK aprovou o visual e os dados do documento atual (`Documento.tsx` e
  `documento.css`, com grid e flex), hoje gerado no navegador com o texto como imagem.
- **Alternativas consideradas:**
  - **Gotenberg** (container pronto com Chromium, MIT): mesmo visual, mas um serviço HTTP a
    mais na rede, com muitas falhas publicadas em 2026 na camada própria dele (49 avisos no
    repositório; lote de 22/11/2026 com esgotamento de recursos sem autenticação e
    vazamento pelo DevTools na configuração padrão).
  - **PDF e Word em Java** (OpenHTMLtoPDF e Apache POI): a biblioteca não entende grid nem
    flex, então o layout seria refeito e mantido em dois lugares, e o cálculo existiria em
    Java e em TypeScript.
  - **Tudo no navegador, como no protótipo:** nada novo, mas o texto do PDF segue como
    imagem e contraria `DEC-027`.
  - **Playwright dentro do backend (escolhida).**
- **Decisão:**
  - O backend gera o PDF com o Chromium do Playwright (`com.microsoft.playwright`,
    Apache 2.0), abrindo a mesma página do documento do frontend. O visual é o mesmo, com
    texto selecionável.
  - O Chromium abre a cada PDF e fecha no fim. A aba é isolada, o acesso à vista é de uso
    único e dura poucos segundos, há no máximo 2 PDFs ao mesmo tempo, e o PDF não é
    guardado.
  - O Word continua no navegador (`docx`, `src/vendedor/word.ts`).
  - O cálculo do orçamento fica só no frontend (`decimal.ts`, `orcamento.ts`). O servidor
    guarda as entradas, valida as invariantes e nunca grava valores calculados. É uma regra
    de negócio fora do domínio Java, aceita porque os totais só são exibidos (tela, link,
    PDF pela mesma página, Word).
- **Motivo:** Mantém o documento que a MK aprovou e evita um serviço extra exposto na rede.
  O cálculo fica num lugar só.
- **Consequência:** A imagem do backend leva o Chromium, e a etapa 6 cuida da atualização
  dele. A etapa 5 define o acesso de uso único e o limite da rota pública do PDF do
  cliente. **A validar no teste real:** tempo de cada PDF e memória da VPS. Se ficar lento,
  o Chromium passa a ficar aberto enquanto há uso e fecha depois de alguns minutos parado,
  com a troca só no adaptador de PDF. Se o servidor um dia precisar de totais (relatórios,
  `PEND-024`), o cálculo vai para o domínio Java com o caso de R$ 4.936,74 como teste
  comum às duas linguagens.

### DEC-038 — Três endereços: site, painel e vendas

- **Status:** ACEITA (responsável humano).
- **Contexto:** No protótipo, o admin e a área do vendedor são rotas do site (`/admin`,
  `/vendedor`).
- **Decisão:**
  - `mkautoparts.com.br` é o site público (landing, catálogo, produto, lista de orçamento,
    link do orçamento, `?v=`). `painel.mkautoparts.com.br` é a área administrativa, e
    `vendas.mkautoparts.com.br` é a área do vendedor, ambas na raiz do endereço. `/admin` e
    `/vendedor` deixam de existir no site público.
  - Um projeto frontend com três entradas e código compartilhado; o nginx escolhe a
    entrada pelo endereço. Cada endereço encaminha `/api/` ao mesmo backend (mesma
    origem, sem CORS).
  - Um login vale nos três endereços (cookie de sessão do domínio e dos subdomínios),
    porque o site público precisa saber quem da equipe está conectado (RF-40, RF-44,
    `RN-08`) e o administrador ligado a um vendedor usa as duas áreas.
  - `painel` e `vendas` inteiros com `noindex`. O link e o QR do vendedor ficam no domínio
    principal. O endereço do protótipo redireciona para os novos.
- **Motivo:** Fica mais profissional e mais fácil para a equipe usar (responsável).
- **Consequência:** `10-architecture.md` (endereços), rotas em `08` e mapa em `04`, `RN-10`
  e `RN-13` em `02` e infraestrutura em `13`. A etapa 5 define os atributos do cookie e a
  proteção contra CSRF. O registro do domínio e o DNS ficam com o responsável.


### DEC-039 — Banco PostgreSQL

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas:**
  - **MariaDB ou MySQL:** também travam linha, mas o JSON e o tratamento de fuso são mais
    fracos; nenhum ganho sobre o PostgreSQL neste projeto.
  - **SQLite** (o da ponte de `DEC-028`): um arquivo só, mas sem trava de linha e com uma
    gravação por vez no banco inteiro, o que contraria a fila e os bloqueios de `DEC-033`.
  - **PostgreSQL (escolhida).**
- **Decisão:** O sistema definitivo usa PostgreSQL. Versão, container e backup ficam na
  etapa 6.
- **Motivo:** Trava de linha (`SELECT ... FOR UPDATE`) para a fila do rodízio, `jsonb`,
  `timestamptz` para as regras no fuso de Brasília, `uuid` nativo e suporte maduro no
  Flyway e no Hibernate.
- **Consequência:** `11-database.md` parte desta decisão. O SQLite de `DEC-028`, se for
  usado, é só a origem da importação.

### DEC-040 — Sem chave estrangeira entre módulos

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas:**
  - **Chave estrangeira também entre módulos:** o banco barra um identificador
    inexistente mesmo com erro no código, mas a migração de um módulo passa a depender da
    tabela de outro (a ordem do Flyway prende os módulos) e a entidade fica tentada a usar
    `@ManyToOne` entre módulos, contra `DEC-033`.
  - **Sem chave estrangeira entre módulos (escolhida).**
- **Decisão:** Dentro do módulo, chave estrangeira normal. Entre módulos, a tabela guarda
  só o identificador do agregado do outro módulo, numa coluna `uuid` simples, sem
  `@ManyToOne`. O caso de uso confere a existência pela API pública do outro módulo antes
  de gravar.
- **Motivo:** Produto e vendedor nunca são apagados, só desativados, então a referência
  não quebra. Mantém cada módulo dono das próprias tabelas e nenhum carregamento
  preguiçoso atravessa a fronteira dos módulos.
- **Consequência:** `11-database.md`. Fica livre a escolha de um schema por módulo e de
  migrações por módulo.

### DEC-041 — Importação pelo JSON nos tipos do protótipo

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas:**
  - **Ler o arquivo SQLite da ponte direto:** prende a importação ao esquema interno de
    `DEC-028`, exige o driver do SQLite no Java só para isso e não cobre os orçamentos, que
    estão no navegador.
  - **Formato de troca novo, no desenho do definitivo:** mexe no protótipo em uso e o
    formato poderia mudar até o fim da etapa 3.
  - **JSON nos tipos do protótipo (escolhida).**
- **Decisão:** Os produtos vêm de `GET /api/exportar` e os orçamentos de uma exportação no
  navegador de cada vendedor (`USO-10`), nos tipos `Produto` e `Orcamento` do protótipo. No
  definitivo, um adaptador de importação traduz esses tipos para o domínio.
- **Motivo:** É o caminho mais simples. O JSON é gerado e consumido por nós, então o
  formato se ajusta ao que a importação precisar; os detalhes ficam para quando a
  exportação for feita (responsável).
- **Consequência:** `11-database.md`. As tabelas do definitivo não herdam o formato do
  protótipo. As fotos enviadas pelo admin não vão no JSON (só o endereço): a importação as
  envia ao R2 com chaves novas (`DEC-042`), e como os arquivos de `dados/fotos/` chegam à
  importação é decidido com a exportação.

### DEC-042 — Fotos no Cloudflare R2, como na KiProdutos

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`). Exceção
  explícita a "a KiProdutos não é modelo" (`AGENTS.md`), só para o armazenamento de fotos.
- **Contexto:** No protótipo em uso real, as fotos ficam numa pasta da VPS (`DEC-028`). O
  responsável pediu, para o definitivo, o mesmo armazenamento da KiProdutos
  (`catalogo/.../media/`, consultado só para leitura).
- **Decisão:**
  - Foto do produto, arte da promoção e foto do vendedor ficam no Cloudflare R2, pela API
    compatível com S3: AWS SDK for Java v2, módulos `s3` e `url-connection-client`
    (Apache 2.0), sem o cliente HTTP do CRT.
  - Dois buckets: um privado de entrada e um público. O backend recebe o arquivo, confere o
    tipo pela assinatura (JPEG, PNG ou WebP) e o tamanho (até 10 MB), grava no privado e
    copia para o público.
  - Chave nova a cada envio, nunca reaproveitada: `produtos/<id>/fotos/<uuid>.<ext>`,
    `produtos/<id>/artes/<uuid>.<ext>` e `vendedores/<id>/fotos/<uuid>.<ext>`, servidas com
    `Cache-Control: public, max-age=604800, immutable`.
  - O banco guarda a URL pública. A foto anterior é apagada logo depois de a gravação
    confirmar; uma limpeza diária apaga as fotos sem referência com mais de 24 horas.
  - Sem vídeo, sem envio em partes e sem URL pré-assinada.
  - Módulo próprio `fotos` (`10-architecture.md`).
- **Motivo:** O desenho já funciona na KiProdutos. A saída do R2 é gratuita, e o uso da MK
  (107 produtos, 8 vendedores, poucos MB) fica bem abaixo do plano gratuito (10 GB por
  mês). O limite de 10 MB evita barrar uma imagem um pouco maior (responsável).
- **Consequência:** `10-architecture.md` (módulo e fluxo), `11-database.md` (colunas),
  `12-security.md` (validação e credenciais), `13-infrastructure.md` (buckets) e
  `AGENTS.md` (exceção). Conta da Cloudflare, domínio público do bucket e credenciais ficam
  para a etapa 6. **Antes do código:** configurar o MCP da Cloudflare e confirmar no
  boletim AWS 2026-043 que a versão do SDK escolhida está fora do CVE-2026-12043 (CRT).

### DEC-043 — Orçamento e carrinho em tabelas normalizadas

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Contexto:** A MK usou o protótipo, aprovou o orçamento como está e quer no definitivo
  tudo o que o protótipo faz. O orçamento tem muitos dados opcionais, e o responsável quer
  que o banco deixe claro o que é obrigatório.
- **Alternativas consideradas:**
  - **Corpo em `jsonb` com colunas só para o que é filtrado** (vendedor, estado, número,
    datas): menos tabelas e mapeamento simples, mas o banco não garante tipo nem
    obrigatoriedade, e as métricas por produto teriam de abrir o JSON.
  - **Híbrido** (raiz e itens normalizados, listas menores em `jsonb`): duas formas de
    gravar no mesmo agregado, sem ganho real.
  - **Tabelas normalizadas (escolhida).**
- **Decisão:** Objetos de valor de um para um viram colunas da tabela da raiz; listas viram
  tabelas filhas com posição; `NOT NULL` e `CHECK` repetem as invariantes que dependem só
  da linha; valores em `numeric`, sem totais gravados; versão só na raiz, que sobe a cada
  gravação; itens substituídos inteiros ao salvar; os itens do carrinho finalizado são a
  própria cópia da finalização. Detalhes em `11-database.md`.
- **Motivo:** O banco passa a dizer o que é obrigatório. As métricas por produto e por
  carrinho saem em SQL direto (`DEC-033`). Uma mudança de campo, como as decisões fiscais
  pendentes (`PEND-035`), vira uma migração do Flyway, de custo baixo.
- **Consequência:** `11-database.md`. As colunas exatas ficam no item de tabelas de
  `11-database.md`.

### DEC-044 — Identificadores UUID gerados na aplicação

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas:**
  - **UUID gerado pelo banco** (`default gen_random_uuid()`): o identificador só existe
    depois do `INSERT`, e o domínio teria um estado "sem identificador", o que enfraquece
    as invariantes e os eventos.
  - **Sequência numérica** (`bigint` `identity`, o padrão da skill `conventions`): menor e
    legível, mas contraria as colunas `uuid` de `DEC-040` e também só existe depois do
    `INSERT`.
  - **UUID gerado na aplicação (escolhida).**
- **Decisão:** Toda raiz de agregado e todo registro independente têm chave primária
  `uuid`, gerada pela aplicação com `UUID.randomUUID()` quando nascem, inclusive
  Categoria, Montadora e Evento. Tabela filha usa chave composta pela raiz. O identificador
  público e o número `ORC-` continuam separados.
- **Motivo:** O domínio puro cria o agregado já com o identificador, usado nos eventos e na
  chave da foto no R2 (`DEC-042`). Uma regra só, sem dependência nova; na escala da MK, o
  índice com valores aleatórios não pesa.
- **Consequência:** `11-database.md` (inclui o cuidado do Spring Data com identificador
  atribuído). Diverge da skill `conventions`, registrado em `docs/PLANO-DE-SKILLS.md`.

### DEC-045 — Um schema do PostgreSQL por módulo

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas:**
  - **Um schema só (`public`), com o módulo como prefixo da tabela:** padrão do Hibernate e
    do Flyway, sem configuração, mas o dono da tabela fica só na convenção do nome, e
    permissão, cópia ou limpeza de um módulo vira uma lista de tabelas.
  - **Um schema por módulo (escolhida).**
- **Decisão:** Schemas `catalogo`, `atendimento`, `orcamento`, `engajamento` e `contas`,
  criados pelo Flyway, com um histórico de migrações só. Entidades com
  `@Table(schema = "...")` e SQL sempre com o nome qualificado.
- **Motivo:** Permissão de leitura por módulo com um `GRANT` (ex.: uma ferramenta de
  relatório lendo só o `engajamento`, sem ver senhas nem CPF), cópia ou limpeza de um
  módulo só (`pg_dump -n`, refazer a importação) e o dono de cada tabela visível no banco,
  reforçando `DEC-040`. O backend usa um usuário só, então o schema mostra a fronteira,
  mas não impede um SQL entre módulos.
- **Consequência:** `11-database.md`. A organização das migrações por módulo fica no item
  do Flyway.

### DEC-046 — Tabelas do catálogo

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Decisão:** Tabelas `categoria`, `montadora`, `modelo`, `produto`, `produto_lado`,
  `codigo_mk` e `aplicacao` no schema `catalogo` (`11-database.md`), com estas escolhas:
  - o código MK fica numa tabela só, com chave na forma normalizada da busca (`AB-12` e
    `ab 12` são o mesmo código), para o banco garantir a unicidade entre produtos e lados;
  - a promoção são colunas do produto, a arte faz parte dela, e só produto ativo tem
    promoção: desativar o produto remove a promoção;
  - o produto tem versão (bloqueio otimista), para dois administradores não sobrescreverem
    a mesma edição; isso também dispensa o `Persistable` (`DEC-044`);
  - sem coluna de ordem (a lista do admin usa a data de criação) e códigos originais em
    `text[]`.
- **Motivo:** Unicidade e regras de linha garantidas no banco (`DEC-043`). No protótipo, a
  arte é um campo separado e a busca já trata os códigos normalizados como iguais.
- **Consequência:** `11-database.md`, `03-domain-model.md` (unicidade normalizada e
  desativação) e `10-architecture.md` (versão do produto).

### DEC-047 — Tabelas do atendimento

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas** (fila do rodízio):
  - **Lista inteira numa coluna `uuid[]` da linha da fila:** uma tabela só, mas o banco não
    barra vendedor repetido.
  - **Linha travada mais tabela de posições (escolhida).**
- **Decisão:** Tabelas `vendedor`, `fila`, `fila_vendedor` e `atribuicao` no schema
  `atendimento` (`11-database.md`). A fila é travada numa linha só, e a posição só cresce
  (consumir a vez = maior posição + 1), sem renumeração. A atribuição é uma linha por
  visitante, substituída a cada atribuição, sem histórico. O vendedor tem versão. O
  visitante fica em `text` até a etapa 5 definir o formato.
- **Motivo:** Garante no banco que ninguém aparece duas vezes na fila e mantém a trava de
  `DEC-033`. As métricas não precisam do histórico de atribuições, porque o carrinho e os
  eventos já gravam o vendedor e a forma.
- **Consequência:** `11-database.md`. A retenção das atribuições anônimas fica para a
  etapa 5 (`PEND-025`).

### DEC-048 — Tabelas do orçamento

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas** (número do orçamento):
  - **Contador numa linha travada, sem pulos:** cada orçamento novo espera o anterior
    terminar de gravar.
  - **Sequência do banco (escolhida):** pode pular um número se uma gravação falhar.
- **Decisão:** Tabelas `orcamento`, `item`, `item_cliente` e `aviso` no schema `orcamento`
  (`11-database.md`). Número inteiro da sequência, exibido como `ORC-0001`. A versão do
  cliente aponta para o item do vendedor de onde veio, nunca grava preço e é marcada por
  `versao_cliente_em`. Avisos guardados como ação, produto, lado e data, com o texto
  montado na tela; os do protótipo não são importados. Documento com 11 dígitos em PF e 14
  em PJ; cobrança igual à entrega exige endereço de cobrança vazio.
- **Motivo:** O orçamento não é documento fiscal, então um número pulado não tem efeito; a
  sequência não cria espera. O cliente nunca muda preço (`03-domain-model.md`), então o
  preço fica só no item do vendedor.
- **Consequência:** `11-database.md` e `03-domain-model.md` (número pode pular).

### DEC-049 — Tabelas do engajamento

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas** (dados do evento):
  - **Uma coluna para cada dado** (origem, termo, resultados, quantidade, lado, forma):
    muitas colunas vazias, porque cada tipo de evento usa poucas.
  - **Colunas fixas para o que as métricas filtram e `dados jsonb` para o resto
    (escolhida).**
- **Decisão:** Tabelas `carrinho`, `carrinho_item` e `evento` no schema `engajamento`
  (`11-database.md`). O carrinho guarda o vendedor da sessão e o que recebeu o pedido; a
  forma ganha o valor `empresa`, para o pedido sem vendedor ativo. Um item por produto e
  lado. O evento tem `dados jsonb`, o único do sistema, e só recebe `INSERT`. As métricas
  são consultas SQL diretas, com índices por data e vendedor, sem tabela de resumo.
- **Motivo:** Nenhuma métrica de `RN-10` filtra pelos dados variáveis do evento. No volume
  da MK (milhares de eventos por mês), a consulta direta responde rápido; um resumo pode
  entrar depois sem mudar as tabelas.
- **Consequência:** `11-database.md`, `02-business-rules.md` (`RN-09`) e
  `03-domain-model.md` (forma `empresa`). A retenção fica para a etapa 5 (`PEND-025`).

### DEC-050 — Tabela de contas

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Decisão:** Tabela `conta` no schema `contas` (`11-database.md`). Usuário único sem
  diferença de maiúsculas; papel vendedor exige vendedor, e um vendedor tem no máximo uma
  conta. Bloquear ou trocar o papel de um administrador trava antes as linhas dos
  administradores não bloqueados, para a regra "sempre existe ao menos um administrador"
  valer com duas ações ao mesmo tempo. Por enquanto, a credencial é só `senha_hash`.
- **Motivo:** A regra do último administrador cruza linhas; sem a trava, dois
  administradores bloqueando um ao outro ao mesmo tempo deixariam a MK sem nenhum.
- **Consequência:** `11-database.md` e `03-domain-model.md` (usuário sem diferença de
  maiúsculas). Hash, primeiro acesso, tentativas e sessões ficam para a etapa 5
  (`12-security.md`).

### DEC-051 — Migrações do Flyway por módulo

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas:**
  - **Uma pasta só, com o módulo no nome do arquivo:** padrão da skill `conventions`, sem
    configuração, mas o dono da migração aparece só no nome.
  - **Um Flyway por módulo, cada um com o próprio histórico:** cada módulo evolui sozinho,
    mas exige configurar vários Flyway no Spring e controlar a ordem entre eles, sem ganho
    num monólito com um banco só.
  - **Uma pasta por módulo, numeração única e um histórico só (escolhida).**
- **Decisão:** Migrações em `db/migration/<modulo>/`, com versão `V<n>` única entre as
  pastas e um histórico só, guardado no `public`. Categorias, montadoras e modelos entram
  por migração. O Hibernate só confere o schema (`ddl-auto: validate`).
- **Motivo:** O dono de cada migração fica visível, como nos schemas (`DEC-045`), sem a
  configuração de vários Flyway. Versão repetida é barrada na subida e no teste.
- **Consequência:** `11-database.md`. Uma montadora ou categoria nova é uma migração nova
  enquanto não houver tela no admin.

### DEC-052 — Importação por comando do backend

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Alternativas consideradas:**
  - **Script fora do backend gerando `INSERT`:** mais rápido de escrever, mas pula as regras
    do domínio; os `CHECK` pegam só parte, e o resto entra no banco sem aviso.
  - **Tela de importação no admin:** para um uso só, não paga a tela nem a segurança do
    envio de arquivo.
  - **Comando do próprio backend (escolhida).**
- **Decisão:** A importação é um comando do backend que passa pelos casos de uso e pelo
  domínio: valida tudo antes de gravar, envia as fotos ao R2, grava numa transação só e
  ajusta a sequência do `ORC-`. Tem modo de teste e só roda com as tabelas vazias. Entram
  produtos, vendedores (com a fila) e orçamentos; ficam de fora eventos, carrinhos, avisos,
  produtos do teste no navegador e contas (`11-database.md`).
- **Motivo:** As mesmas validações do sistema valem para o dado importado. O modo de teste
  acha problemas antes da virada.
- **Consequência:** `11-database.md`. As métricas começam do zero na virada; avisar a MK.
  Os vendedores vão num `vendedores.json` gerado do protótipo.

### DEC-053 — Número e link dos orçamentos do protótipo

- **Status:** ACEITA (responsável humano, etapa 3 de `docs/PLANO-DE-SKILLS.md`).
- **Contexto:** No protótipo, o número `ORC-` é sequencial em cada navegador, então dois
  vendedores podem ter o mesmo número, e o link enviado ao cliente leva o orçamento
  codificado. No definitivo, o número é único (`DEC-048`), e o link usa o identificador
  público.
- **Alternativas consideradas:**
  - **Renumerar sem guardar o número antigo:** o cliente que cita o número do PDF antigo
    não é encontrado.
  - **Link antigo pede um novo ao vendedor:** nada novo a construir, mas o cliente com
    orçamento válido perde o acesso.
  - **Renumerar guardando o antigo, e o link antigo redireciona ao importado
    (escolhida).**
- **Decisão:** A importação renumera os orçamentos pela data de emissão e guarda o número
  e o identificador do protótipo (`numero_prototipo`, `id_prototipo`). O painel mostra e
  busca pelos dois números. A página `/orcamento` reconhece o link antigo e redireciona
  para o link novo do orçamento importado; sem correspondente, mostra o link inválido
  (RF-59).
- **Motivo:** Os PDFs e links que os clientes já têm continuam valendo.
- **Consequência:** `11-database.md`, `04-functional-requirements.md` (RF-59) e
  `08-frontend-specification.md` (`/orcamento`). A etapa 4 inclui a consulta pelo
  `id_prototipo`. O suporte ao link antigo pode sair depois que todos os importados
  vencerem.
