# 01 — Escopo do produto

## Visão

A MK Autoparts (Mk Auto Parts LTDA, desde 2021) é uma loja de autopeças em Lages –
SC que importa, exporta e distribui peças e acessórios para caminhões, com envio
para todo o Brasil. Hoje os vendedores enviam aos clientes um PDF de produtos e as
promoções em imagens pelo WhatsApp.

O objetivo principal do produto é ser o **catálogo dos vendedores**, substituindo o
PDF e as imagens; a landing institucional é secundária e deve apresentar a empresa
de forma rápida. Cada vendedor tem link próprio, monta orçamentos com preço e a
empresa acompanha métricas por vendedor, produto e carrinho (`DEC-009`).

O cliente descobre as peças, filtra por montadora, modelo, ano, categoria e marca, monta
uma lista de orçamento e a envia pelo WhatsApp ao vendedor dele, ao vendedor da vez ou ao
que escolher. Só os produtos em promoção mostram preço (`DEC-008`); os demais recebem o
preço no atendimento ou no orçamento do vendedor.

## Fases

- **Protótipo de apresentação (`DEC-001`):** já entregue e em uso. A exceção é `DEC-028`,
  publicada: os produtos (com promoções e fotos) ficam num servidor mínimo e o admin tem
  senha; o resto continua no navegador. O teste anterior com produtos só no navegador
  (`DEC-029`) foi substituído por ela. Onde o protótipo se comporta diferente do sistema
  definitivo, `02`, `03` e `06` marcam a diferença como **No protótipo**.
- **Sistema definitivo (`DEC-031`):** o protótipo funcionando de verdade, com dados,
  contas e métricas reais. É o que este SDD especifica. Stack em `DEC-030`; contextos do
  domínio em `DEC-032` e `03-domain-model.md`.

## Sistema definitivo

### Objetivo

Cumprir todos os requisitos do protótipo (RF-01 a RF-60) com dados guardados no servidor
e válidos para todos os aparelhos, mais os acréscimos RF-61 a RF-64
(`04-functional-requirements.md`). O protótipo mostra o comportamento; o definitivo o
torna real.

O sistema cumpre o objetivo quando:

- a MK troca o PDF e as imagens de promoção pelo catálogo e pelo link de cada vendedor;
- os vendedores montam, enviam e acompanham os orçamentos de qualquer aparelho;
- a MK vê, com dados reais, as métricas por vendedor, produto e carrinho.

### Atores

- **Visitante (cliente final):** anônimo e sem conta (`DEC-021`). Consulta a landing, o
  catálogo e os produtos, monta a lista de orçamento e segue para o WhatsApp. Pode chegar
  pelo link de um vendedor, pelo link de um orçamento ou direto.
- **Vendedor:** pessoa da equipe com conta de papel Vendedor, ligada ao cadastro de
  vendedor (`DEC-022`). Recebe os pedidos no próprio WhatsApp e usa a área do vendedor
  (`/vendedor`).
- **Administrador:** pessoa da equipe com conta de papel Administrador. Cuida do
  catálogo, das promoções, dos vendedores, das contas e das métricas e consulta todos os
  orçamentos. Pode estar ligado a um vendedor para também usar a área do vendedor.
- **Sistema:** rotinas sem ação humana, como a passagem do carrinho a "não finalizado"
  depois de 24 horas sem atividade (`RN-09`) e a vigência das promoções (`RN-02A`).

### Contextos do domínio (`DEC-032`)

| Contexto | Responsável por |
| --- | --- |
| Catálogo | Produtos, lados, aplicações, promoções, categorias e montadoras |
| Atendimento | Vendedores, fila do rodízio e atribuição do visitante ao vendedor |
| Orçamento | Orçamento do vendedor, cálculo, link do cliente e documento PDF e Word |
| Engajamento | Carrinho do visitante, eventos e métricas |
| Contas | Login e papéis da equipe da MK |

Agregados, invariantes e eventos: `03-domain-model.md`.

### Incluído

- Landing, catálogo, detalhe de produto e lista de orçamento como no protótipo (RF-01 a
  RF-21, RF-38, RF-39, RF-46, RF-47).
- Lista de orçamento guardada no servidor como carrinho do visitante; o navegador guarda
  só o identificador anônimo (`RN-04`, `RN-09`).
- Link de vendedor, atendimento travado, rodízio único para todos os visitantes e escolha
  manual; quem é atendido pelo rodízio ou pela escolha fica com aquele vendedor (`RN-07`,
  `RN-11`, `RN-12`).
- Área do vendedor com orçamentos salvos no servidor, link por identificador, alterações
  do cliente entre aparelhos, documento PDF e Word, link pessoal e QR (`RN-13`).
- Administração de produtos, promoções, fotos e vendedores (RF-48 a RF-53), consulta de
  todos os orçamentos (RF-63) e contas com papéis (RF-64, `RN-16`).
- Eventos e carrinhos reais e painel de métricas com filtro por vendedor e por período;
  cada vendedor vê os próprios números (`RN-08` a `RN-10`, RF-61, RF-62).
- Privacidade e LGPD do identificador anônimo, dos eventos e dos dados do cliente no
  orçamento (`12-security.md`, `PEND-025`).

### Fora do escopo desta versão

- Preço público em todos os produtos (`PEND-001`).
- Estoque e disponibilidade (`PEND-013`) e integração com o sistema de estoque da MK
  (`PEND-010`).
- Venda online: checkout, pagamento, frete e nota fiscal (`PEND-012`).
- Conta ou identificação do cliente final, inclusive para retomar os carrinhos
  abandonados (`PEND-022`).
- Resultado do orçamento (vendido ou perdido), motivos de perda e taxa de conversão
  (`PEND-024`).
- Contato central, IA de atendimento e WhatsApp Business API (`DEC-011`, `PEND-027`); o
  sistema só abre o WhatsApp com a mensagem pronta.
- Ferramentas de analytics de terceiros (`PEND-026`) e PDF do catálogo (`PEND-031`).
- Kits, Reels do Instagram e outros recursos da KiProdutos não escolhidos.

### Restrições

- Stack de `DEC-030`; dependência nova só com necessidade concreta e registro.
- Nenhuma quantidade de peças em área pública (`RN-14`) e nenhum dado da MK inventado
  (`RN-06`).
- Os produtos, as promoções e as fotos do servidor de `DEC-028` e os orçamentos guardados
  nos navegadores dos vendedores são importados no definitivo (`11-database.md`).

### Para as próximas etapas

Este escopo deixa para as etapas seguintes de `docs/PLANO-DE-SKILLS.md`:

A arquitetura (etapa 2) está em `10-architecture.md` (`DEC-033` a `DEC-037`).

- **Banco (`11`):** tabelas, migrações, importação de `DEC-028` e continuidade da
  numeração `ORC-`; trava da fila do rodízio e versões do carrinho e do orçamento.
- **API (`07`):** contrato das operações de cada contexto.
- **Segurança (`12`):** login, senha e sessões, com o corte de acesso na desativação do
  vendedor; identificador anônimo e consentimento; retenção de eventos e carrinhos;
  identificador do link do orçamento impossível de adivinhar; acesso de uso único do PDF
  e limite da rota pública do PDF.
- **Administração e infraestrutura (`09`, `13`):** telas de contas e de consulta de
  orçamentos; edição do vendedor (o protótipo só cadastra, ativa e desativa); quem mantém
  categorias, montadoras, modelos e os destaques da landing (no protótipo, só pelo código);
  imagem do backend com o Chromium do PDF e a atualização dele (`DEC-037`).

## Protótipo de apresentação (`DEC-001`)

O objetivo do protótipo é **apresentar a proposta à MK Autoparts** e coletar as
especificações do produto definitivo. Ele parece e se comporta como o produto real para o
visitante, mas não tem backend.

### Objetivos do protótipo

- Landing institucional fluida, animada e responsiva.
- Catálogo navegável, pesquisável e filtrável, com os produtos reais do PDF atual.
- Página de detalhe de produto com código, marca, compatibilidade e, se em promoção, o
  preço promocional.
- Lista de orçamento no navegador, enviada pelo WhatsApp com mensagem pronta.
- Demonstrar o link de vendedor e o painel de métricas, simulados (`DEC-010`).
- Demonstrar o admin de produtos, promoções e vendedores (`DEC-015`); os produtos, as
  promoções e as fotos ficam salvos no servidor para todos (`DEC-028`).
- Servir de base visual e de comportamento para o sistema definitivo.

### Atores do protótipo

- **Visitante** e **vendedor** como no definitivo, sem contas reais: os oito vendedores da
  MK (`DEC-022`) com login simulado.
- **Cliente MK na apresentação:** vê as métricas simuladas em Métricas, no admin
  (`/admin/metricas`).
- **Apresentador (equipe de desenvolvimento):** demonstra o site, o painel e o admin
  visual ao cliente.

### Incluído no protótipo

- Landing com as seções definidas em `08-frontend-specification.md`.
- Catálogo com busca por nome/código, filtros por categoria, montadora, modelo e marca da
  peça, refletidos na URL.
- Detalhe de produto.
- Preço só nas promoções (`DEC-008`); os demais itens são organizados na lista e orçados
  pelo WhatsApp.
- Lista de orçamento persistida em `localStorage`, com envio pelo WhatsApp.
- Produtos pré-cadastrados em arquivo estático (`03-domain-model.md`).
- Simulação (`DEC-010`): vendedores da MK com link `?v=<código>` e aviso "Atendimento:
  <nome>"; registro das ações do visitante e dos carrinhos no `localStorage`; painel de
  métricas na tela Métricas do admin (`/admin/metricas`), com números fictícios fixos
  somados às ações da demonstração.
- Admin de demonstração em `/admin`: login simulado e telas de produtos, promoções,
  vendedores e métricas. As alterações ficam só na memória da página, não alteram o site
  público e somem ao recarregar (`DEC-015`), exceto os produtos, as promoções e as fotos,
  salvos no servidor (`DEC-028`).

### Fora do escopo do protótipo

- Backend, API, banco de dados e autenticação, salvo a camada mínima de `DEC-028`
  (produtos e senha do admin).
- Painel administrativo real, cadastro persistente e gestão de usuários.
- Rodízio compartilhado entre visitantes, carrinho no servidor, login real, LGPD e
  integrações (`DEC-010`, `DEC-017`, `DEC-021`).
- Preço de produtos fora de promoção e total da lista (`DEC-008`).
- Checkout, pagamento, frete, estoque e nota fiscal.
- Domínio, hospedagem de produção e deploy (o protótipo pode ser exibido localmente ou
  num endereço temporário, mediante pedido).

## Limites do produto

- A confirmação de preço, disponibilidade e conclusão da venda ocorre no atendimento pelo
  WhatsApp.
- O sistema não promete prazo de entrega, frete, garantia ou estoque.
