# 03 — Modelo de domínio

Domínio do sistema definitivo, dividido em cinco contextos (`DEC-032`). Este documento
define os termos, os agregados, as invariantes, os eventos e a consistência entre
contextos. As regras de negócio completas estão em `02-business-rules.md`; tabelas,
colunas e migrações ficam em `11-database.md`. Os tipos aqui são conceituais. Os dados do
protótipo estão em [No protótipo](#no-protótipo).

## Linguagem do domínio

| Termo | Significado |
| --- | --- |
| Visitante | Pessoa no site público, sem conta, reconhecida só pelo identificador anônimo do navegador |
| Vendedor | Pessoa da MK que atende clientes; tem código de link e WhatsApp |
| Atribuição | Vínculo do visitante com um vendedor: o "cliente do vendedor" (`RN-07`) |
| Fila do rodízio | Ordem dos vendedores ativos; o primeiro é o **da vez** (`RN-11`) |
| Lista de orçamento | Os itens que o visitante separa; é o **carrinho** dele (`RN-04`, `RN-09`) |
| Pedido de orçamento | Clique em "Solicitar orçamento" ou "Enviar pelo WhatsApp": finaliza o carrinho e abre o WhatsApp |
| Orçamento | Documento de preços montado pelo vendedor para um cliente (`RN-13`) |
| Link do orçamento | Endereço público do orçamento, aberto pelo cliente |
| Versão do cliente | Os itens do orçamento como o cliente os alterou pelo link |
| Aviso de alteração | Registro do que o cliente mudou, mostrado ao vendedor até ele marcar como visto |
| Documento | O orçamento em PDF ou Word, no modelo da MK (`DEC-025`) |
| Lado | LD (direito) ou LE (esquerdo) de uma peça com lados (`DEC-012`) |
| Aplicação | Veículo em que a peça serve: marca do veículo, modelo e anos |
| Marca do veículo | Montadora ou fabricante de implemento (ex.: Scania, Randon) |
| Marca da peça | Fabricante da peça |
| Promoção | Preço especial de um produto, com vigência opcional (`RN-02A`) |
| Conta | Acesso de uma pessoa da MK, com um papel: Administrador ou Vendedor (`RN-16`) |

## Mapa de contextos

| Contexto | Agregados | Usa de outros contextos (só por identificador) |
| --- | --- | --- |
| Catálogo | Produto, Categoria, Montadora | — |
| Atendimento | Vendedor, Fila do rodízio, Atribuição | Visitante (Engajamento) |
| Orçamento | Orçamento | Produto (Catálogo), Vendedor (Atendimento) |
| Engajamento | Carrinho, Evento; Métricas (só leitura) | Produto (Catálogo), Vendedor (Atendimento) |
| Contas | Conta | Vendedor (Atendimento) |

- Um contexto guarda só o identificador do agregado de outro contexto e lê os dados dele
  por consulta, na hora em que precisa. Nunca altera um agregado de outro contexto
  diretamente.
- O Catálogo é a fonte de nome, código, imagem e situação dos produtos. Listas, orçamentos
  e documentos sempre mostram os dados atuais dele.
- O Catálogo não altera listas nem orçamentos: quem lê retira os itens de produto inativo
  ou inexistente, com aviso (`RN-04`, RF-58).

## Objetos de valor

Imutáveis, sem identidade, iguais quando os valores são iguais.

| Objeto | Regra |
| --- | --- |
| Dinheiro | Reais com 2 casas; aritmética decimal com arredondamento metade para cima (`RN-13`); preço nunca negativo |
| Percentual | Maior ou igual a zero; desconto em porcentagem vai de 0 a 100 |
| Quantidade | Inteiro de 1 a 999 |
| Lado | `LD` ou `LE` |
| Slug | Minúsculas, números e hífens |
| Código MK | Texto; a busca compara sem maiúsculas, acentos, espaços, hífens e pontos (RF-06) |
| Código do vendedor | Minúsculas, usado em `?v=` |
| WhatsApp | `55` + DDD + número (10 ou 11 dígitos depois do `55`), só dígitos |
| CPF ou CNPJ | 11 ou 14 dígitos com os dígitos verificadores válidos |
| Período | Início e fim opcionais, fim não antes do início, no fuso de Brasília, fim incluído |
| Número do orçamento | `ORC-` seguido de uma sequência de pelo menos 4 dígitos |
| Identificador público | Aleatório, sem dado pessoal e não sequencial: usado no link do orçamento e no visitante |

Todas as regras de data usam o fuso de Brasília (`America/Sao_Paulo`).

## Catálogo

### Produto (raiz)

| Campo | Regra |
| --- | --- |
| identificador | Interno; é o que os outros contextos guardam |
| slug | Único; usado na URL `/produto/<slug>` |
| nome | Obrigatório |
| descrição | Opcional |
| categoria | Obrigatória; deve existir |
| marca da peça | Texto opcional; o filtro de marca usa os valores existentes |
| código MK | Código da peça sem lado; ausente em peça com lados ou quando a fonte não informa |
| códigos originais | Códigos OEM ou de referência sem lado; opcional |
| lados | Opcional: `LD` e/ou `LE`, cada um com o próprio código MK e códigos originais |
| aplicações | Lista de `{ marca do veículo, modelo?, ano inicial?, ano final? }` |
| promoção | Opcional: `{ preço, preço original?, início?, fim?, arte? }` |
| foto | Opcional; sem ela, a interface usa a imagem padrão |
| destaque | Aparece em "Destaques" na landing |
| ativo | Publicado no catálogo (`RN-01`) |

Invariantes:

- O código MK é único entre todos os produtos e todos os lados, comparado na forma da
  busca (sem maiúsculas, acentos, espaços, hífens e pontos): `AB-12` e `ab 12` são o mesmo
  código.
- Um lado aparece no máximo uma vez; peça com lados não tem código sem lado.
- Cada aplicação cita uma marca do veículo existente e, se tiver modelo, um modelo dela;
  ano inicial não passa do final. Sem aplicação, a peça aparece como "Aplicação universal:
  consultar" e não entra nos filtros por veículo (`RN-03`).
- Promoção: preço maior que zero; preço original, se houver, maior que o preço; fim não
  antes do início; só em produto ativo; no máximo uma por produto. A situação (Agendada,
  Ativa, Encerrada) é calculada pelas datas, não gravada (`RN-02A`).
- O produto não é apagado; sai do catálogo ao ser desativado. Desativar o produto remove a
  promoção dele (com a arte).

### Categoria (raiz)

`{ slug único, nome, ordem de exibição, imagem }`.

### Montadora (raiz)

`{ slug único, nome, modelos }`. Cada modelo tem `{ slug único dentro da montadora, nome }`.
Inclui fabricantes de implemento (ex.: Randon, Guerra); na interface, "Marca do veículo".

Nesta versão, categorias, montadoras e modelos não têm tela no admin. Quem os mantém fica
para a etapa de administração (`01-product-scope.md`).

## Atendimento

### Vendedor (raiz)

| Campo | Regra |
| --- | --- |
| identificador | Interno |
| código | Único; usado em `?v=`; não muda depois do cadastro, porque os links e QRs circulam |
| nome | Como enviado pela MK |
| WhatsApp | Objeto de valor WhatsApp |
| foto | Opcional; sem ela, a interface usa as iniciais |
| ativo | Inativo não atribui, sai da fila e perde o acesso à área do vendedor (`RN-16`) |

Operações: cadastrar, desativar e reativar. Publica `VendedorCadastrado`,
`VendedorDesativado` e `VendedorReativado`.

### Fila do rodízio (raiz única)

- Uma só para toda a MK: a lista ordenada dos vendedores ativos, sem repetição.
- **Da vez:** o primeiro da lista.
- **Consumir a vez de um vendedor:** ele vai para o fim, e os demais mantêm a ordem. Serve
  ao rodízio (consome o da vez) e à escolha manual (consome o escolhido) (`RN-11`,
  `RN-12`).
- Reage a `VendedorCadastrado` e `VendedorReativado` (entra no fim) e a
  `VendedorDesativado` (sai).
- **Disputa:** todo pedido sem vendedor altera a fila, então as alterações passam uma de
  cada vez. Dois pedidos simultâneos nunca recebem o mesmo vendedor da vez.

### Atribuição (raiz, uma por visitante)

`{ visitante, vendedor, desde, origem: link | orçamento | rodízio | escolha }`.

- Atribuir substitui a anterior: vale a última (`RN-07`).
- Só um vendedor ativo é atribuído. Código inválido ou vendedor inativo não muda a
  atribuição existente.
- **Vendedor da sessão:** o da atribuição, se ele estiver ativo; senão, nenhum.

### Pedido de orçamento (caso de uso)

1. Com vendedor da sessão, ele recebe o pedido, a fila não muda e a forma é "vendedor da
   sessão".
2. Sem vendedor da sessão e com vendedor escolhido, o escolhido recebe, a vez dele é
   consumida, e o visitante passa a ser dele (origem "escolha").
3. Sem vendedor da sessão e sem escolha, o da vez recebe, a vez é consumida, e o visitante
   passa a ser dele (origem "rodízio").
4. Sem nenhum vendedor ativo, o pedido vai ao WhatsApp da empresa (`RN-05`), sem atribuir;
   a forma é "empresa", sem vendedor que recebeu.
5. O Engajamento finaliza o carrinho com o vendedor que recebeu e a forma, e registra
   `carrinho_finalizado`.
6. O resultado é o WhatsApp do vendedor e a mensagem de `RN-05`.

Os passos 1 a 5 são gravados juntos: ou tudo, ou nada (ver
[Consistência](#consistência-entre-contextos)). No código, o caso de uso fica no módulo
`engajamento` e pede o vendedor ao `atendimento` (`10-architecture.md`).

## Orçamento

### Orçamento (raiz)

| Campo | Regra |
| --- | --- |
| identificador público | Objeto de valor Identificador público; usado no link e no painel |
| número | `ORC-0001`; sequencial e único em toda a MK; dado no primeiro salvamento; não muda; pode pular um número se uma gravação falhar (não é documento fiscal) |
| vendedor | Dono; não muda (nome e WhatsApp vêm do cadastro) |
| código de venda | Texto até 20, opcional; gerado pela MK; vazio mostra "—" |
| cliente | `{ tipo: PJ \| PF, razão social?, nome?, CPF ou CNPJ?, inscrição estadual?, e-mail?, telefone? }` |
| entrega | `{ endereço de entrega?, endereço de cobrança?, cobrança igual à entrega?, transportadora?, prazo de pagamento? }`, texto livre |
| itens | Lista de itens do orçamento (abaixo) |
| desconto no total | `{ tipo: valor \| percentual, valor }` opcional; rateado nos itens com preço, antes do IPI |
| frete, impostos (dedução) | Dinheiro opcional; somado / deduzido do total; padrão 0 |
| logística | `{ cubagem m³?, volumes?, peso líquido kg?, peso bruto kg? }`; cubagem com 6 casas, pesos com 4 |
| observação | Texto até 500 (`RN-04`) |
| emissão | Data e hora em que o orçamento foi criado |
| validade | Data opcional; passada, o link mostra que expirou |
| estado | `ativo`, `encerrado` ou `excluído` |
| versão do cliente | Itens como o cliente os deixou pelo link; vazia até a primeira alteração |
| avisos de alteração | `{ item, ação, data }` de cada mudança do cliente |

**Item do orçamento:** `{ produto, lado?, quantidade, preço?, desconto?, descrição?, Nº
compatível?, unidade?, IPI %?, ST? }`. Descrição, Nº compatível e unidade vazios usam os do
catálogo. Desconto é `{ tipo: valor | percentual, valor }`.

Invariantes:

- PJ exige razão social (o nome é o comprador); PF exige nome; CPF ou CNPJ, se informado,
  é válido; inscrição estadual só em PJ.
- Item: quantidade de 1 a 999; produto com lados exige o lado; desconto só em item com
  preço; o desconto nunca deixa o preço negativo.
- Ao salvar, a validade não pode ser anterior a hoje.
- Só o vendedor dono altera o orçamento; o administrador só consulta.
- **Estados:** ativo → encerrado; ativo ou encerrado → excluído. Excluído é final e o link
  não abre mais. Encerrado não volta a ativo e o link continua abrindo como antes.
- **Valores calculados nunca são gravados.** Líquido, IPI, unitário, totais e porcentagens
  saem de um cálculo puro em aritmética decimal (`RN-13`), com o caso de teste do exemplo
  `orcamento-exemplo.json` (R$ 4.936,74). Item sem preço fica "sob consulta" e fora de todas
  as somas.
- **Versão do cliente:** o cliente só altera quantidades, remove itens, adiciona itens sem
  preço e troca o lado das peças sem preço do vendedor; nunca muda preço nem desconto. Cada
  mudança gera um aviso de alteração. "Marcar como visto" limpa os avisos. Quando o
  vendedor salva o orçamento, a versão do cliente é descartada e o link volta a mostrar a
  versão do vendedor.
- Uma alteração do cliente vale sobre a versão atual: se o vendedor salvou enquanto o
  cliente mexia, o cliente recebe a versão nova antes de continuar.
- Vendedor dono desativado: o orçamento fica guardado e o link abre como link inválido
  (RF-59).

Operações: salvar (cria ou atualiza; dá o número no primeiro salvamento), encerrar,
excluir o link, marcar como visto e registrar a alteração do cliente.

Abrir o link atribui o visitante ao dono, origem "orçamento", por uma chamada ao
Atendimento na mesma gravação (`DEC-033`). Evento: `AlteracaoDoClienteRegistrada` (o aviso
no painel do vendedor).

### Vistas do orçamento

- **Vista do link (pública):** para quem tem o link. Itens, valores e totais iguais aos do
  documento, e do cliente só o nome (ou a razão social) em destaque. CPF/CNPJ, inscrição,
  e-mail, telefone, endereços, transportadora e prazo não saem nesta vista (`DEC-025`). O
  PDF que o cliente baixa pelo link usa esta vista.
- **Vista completa:** para o vendedor dono e o administrador. É a base do PDF e do Word do
  vendedor (`RN-13`).

No contrato JSON, os valores em dinheiro e as alíquotas viajam como texto com ponto
decimal (`"489.00"`, `"3.25"`), como em `orcamento-exemplo.json` (`07-api-contract.md`).

## Engajamento

### Visitante

Não é um agregado com dados: é o identificador público gerado pelo servidor na primeira
visita e guardado pelo navegador. Não carrega dado pessoal (`12-security.md`,
`PEND-025`). A sessão do navegador (uma por aba aberta) marca a `visita_iniciada`.

### Carrinho (raiz)

| Campo | Regra |
| --- | --- |
| identificador | Interno |
| visitante | Identificador do visitante |
| vendedor da sessão | Atualizado a cada mudança; nenhum = "Direto" nas métricas |
| estado | `ativo`, `não finalizado`, `finalizado` ou `esvaziado` |
| itens | `{ produto, lado?, quantidade }` |
| observação | Texto até 500 |
| criação, última atividade | Data e hora |
| finalização | Data e hora, vendedor que recebeu (nenhum na forma empresa) e forma (vendedor da sessão, rodízio, escolha ou empresa, quando não há vendedor ativo); os itens não mudam mais e são a cópia do que foi enviado |
| passagem a não finalizado | Última atividade + 24 horas; calculada na leitura, não gravada (`DEC-033`) |

- **Lista atual do visitante:** o carrinho mais recente dele. Mexer num carrinho
  finalizado cria um novo carrinho com os mesmos itens e a observação.
- Mesmo produto e lado somam a quantidade até 999; produto com lados exige o lado.
- **Estados:** ativo → finalizado (pedido de orçamento), não finalizado (24 horas sem
  atividade) ou esvaziado (lista limpa sem envio). Não finalizado → ativo (o visitante
  mexeu) ou finalizado (o visitante enviou). Finalizado e esvaziado não mudam mais.
- **Não finalizado** não é gravado: é o carrinho ativo com a última atividade há mais de 24
  horas, calculado na leitura, como a situação da promoção. O estado gravado é ativo,
  finalizado ou esvaziado (`DEC-033`).

### Evento

Registro imutável, só acrescentado: `{ identificador, data e hora, visitante, sessão,
vendedor da sessão?, tipo, produto?, carrinho?, dados? }`, com os tipos de `RN-08`. A
navegação de uma conta da MK conectada não gera eventos nem carrinhos.

### Métricas (modelo de leitura)

Calculadas a partir dos eventos e dos carrinhos, com os filtros vendedor e período
(`RN-10`). Não são fonte de verdade: podem ser recalculadas a qualquer momento. A vista do
vendedor é a mesma, com o filtro fixo nele.

## Contas

### Conta (raiz)

| Campo | Regra |
| --- | --- |
| identificador | Interno |
| usuário | Único, sem diferença de maiúsculas (`Admin` e `admin` são a mesma conta) |
| papel | `Administrador` ou `Vendedor` |
| vendedor | Obrigatório para Vendedor; opcional para Administrador; um vendedor tem no máximo uma conta |
| bloqueada | Sem acesso a nenhuma área |
| credencial | `12-security.md` |

- **Acesso ao admin:** papel Administrador e conta não bloqueada.
- **Acesso à área do vendedor:** conta não bloqueada, ligada a um vendedor ativo.
- Sempre existe ao menos um Administrador não bloqueado; bloquear ou mudar o papel do
  último é recusado.
- Reage a `VendedorDesativado`: encerra na hora as sessões da área do vendedor das contas
  ligadas. Ao `VendedorReativado`, o acesso volta sem ação na conta.

## Consistência entre contextos

- Cada gravação altera um agregado, com duas exceções que gravam juntas (tudo ou nada):
  o **pedido de orçamento** (fila, atribuição, carrinho e evento) e a **desativação do
  vendedor** (vendedor, fila e sessões). As duas são uma transação única do banco no
  monólito (`DEC-033`, `10-architecture.md`).
- Pontos de disputa: a fila do rodízio (todos os pedidos sem vendedor), o carrinho e a
  atribuição (abas do mesmo visitante) e o orçamento (vendedor e cliente ao mesmo tempo).
- Unicidade garantida no servidor: slug e código MK dos produtos, código do vendedor,
  usuário da conta e número do orçamento (`11-database.md`).

### Eventos de domínio

| Evento | Publicado por | Reação |
| --- | --- | --- |
| `VendedorCadastrado` | Atendimento | Fila: entra no fim |
| `VendedorDesativado` | Atendimento | Fila: sai. Contas: encerra as sessões da área do vendedor |
| `VendedorReativado` | Atendimento | Fila: entra no fim. Contas: o acesso volta |
| `AlteracaoDoClienteRegistrada` | Orçamento | Orçamento: aviso no painel do vendedor |

## Dados iniciais

### Vendedores (`DEC-022`)

Vendedores recebidos da MK, na ordem inicial da fila (Daniel é o primeiro, a pedido do
responsável). Sete números foram enviados com 8 dígitos depois do DDD 49; o responsável
mandou acrescentar o `9` logo depois do `49`. O número de Daniel já veio completo e é o
mesmo WhatsApp da empresa.

| `codigo` | `nome` | `whatsapp` |
| --- | --- | --- |
| `daniel` | Daniel Avila | `5549991100096` |
| `luiz` | Luiz Guide | `5549999234046` |
| `marcelo` | Marcelo | `5549985040318` |
| `marcelos` | Marcelos | `5549999468221` |
| `mauricio` | Mauricio | `5549984282320` |
| `silvio` | Silvio | `5549999019555` |
| `taine` | Taine Ribeiro | `5549991063669` |
| `vitor` | Vitor Mota | `5549999065664` |

`Marcelo` e `Marcelos` são duas pessoas. Regra dos nomes: nome e sobrenome quando houver,
só o nome quando for um só (confirmado pela contratante). O nome de Luiz fica só "Luiz
Guide", a pedido do responsável. Não se cria foto: o vínculo é pelo código.

### Catálogo

- Categorias, montadoras e modelos: os de `frontend/src/content/` (`categorias.ts`,
  `montadoras.ts`).
- Produtos, promoções e fotos: os do protótipo e os cadastrados na ponte de `DEC-028`,
  importados conforme `11-database.md`.

### Dados atuais

Transcritos em `frontend/src/content/` a partir do PDF de 2025, das artes de promoção e da
planilha "LISTA IMPORTAÇÃO MK AUTOPARTS 2026" (só nome, códigos e foto; os custos, preços e
quantidades da planilha nunca entram no site nem no repositório): 107 produtos, 8
categorias (nova: "Cabine e acabamentos") e as marcas de veículo e de implementos (nova:
Guerra). Correções, dúvidas e a classificação adotada estão em
`frontend/design/catalogo-revisao.md` (`PEND-029`).

### Extração do PDF

- Fonte: `docs/produtos/CATALOGO MK AUTOPARTS 2025.pdf`. Os preços de promoção vêm das
  imagens recebidas em `docs/produtos/` (`PEND-016`).
- Fotos de produto extraídas ou fornecidas são otimizadas para WebP em
  `frontend/public/img/produtos/`; os materiais recebidos ficam em `docs/produtos/`.
- Dados ilegíveis ou ambíguos no PDF não são completados por inferência: viram pergunta ao
  responsável humano.
- Campos adicionais encontrados no PDF (ex.: unidade, NCM, peso, posição) só entram depois
  de confirmados com o responsável humano.

## No protótipo

No protótipo não há banco. Os dados ficam em arquivos TypeScript tipados em
`frontend/src/content/` (`DEC-005`, tipos em `tipos.ts`), e o restante no navegador.

### Campos do catálogo

Seguem os agregados acima, com estes nomes e diferenças:

- Categoria `{ slug, nome, ordem }`; Montadora `{ slug, nome, modelos: { slug, nome }[] }`.
- Produto: `slug`, `codigo`, `codigosOriginais`, `variantes` (`{ lado: 'LD' | 'LE',
  codigo?, codigosOriginais? }`), `artePromocao` (arte do carrossel, `DEC-013`), `nome`,
  `descricao`, `categoria`, `marca`, `aplicacoes` (`{ montadora, modelo?, anoInicio?,
  anoFim? }`), `promocao` (`{ preco, precoOriginal?, inicio?, fim? }`), `imagem` (caminho
  em `/img/produtos/`), `destaque`, `ativo` e `exemplo` (`true` só para dado fictício;
  exibe o selo `[EXEMPLO]`). O slug é o identificador; não há identificador interno.

### Item da lista de orçamento

`{ slug, lado?, quantidade }` (lado obrigatório quando o produto tem variantes), guardado
em `localStorage` sob a chave `mk-orcamento-v1`, junto com a observação opcional
(`RN-04`). Nome, código e imagem nunca são salvos; vêm dos dados atuais.

### Vendedor

`{ codigo, nome, whatsapp, foto?, ativo }` em `src/content/vendedores.ts`; o código é o
identificador. Foto em `/img/vendedores/<codigo>.webp`.

### Orçamento do vendedor

Os campos seguem o agregado Orçamento, com `id`, `numero`, `vendedor` (código),
`codigoVenda`, `cliente`, `entrega`, `itens` (`{ slug, lado?, quantidade, preco?,
desconto?, descricao?, codigoOriginal?, unidade?, ipiPct?, st? }`), `descontoTotal`,
`frete`, `impostosDeducao`, `logistica`, `observacao`, `criadoEm`, `validade`, `estado` e
`alteracoes`. Valores em dinheiro e alíquotas são texto com ponto decimal, como no
contrato `orcamento-exemplo.json`. O cálculo está em `src/vendedor/decimal.ts` (reproduz o
`decimal` do Python de `orcamento_modelo.py`) e `orcamento.ts`. Orçamentos gravados no
formato anterior (cliente em texto, valores em número) são lidos e convertidos. A versão do
cliente fica no navegador dele, por orçamento.

### Fila do rodízio

Lista ordenada de códigos de vendedores ativos em `localStorage` (`mk-fila-v1`). Quem
atende vai para o fim.

### Dados da simulação (navegador)

| Chave `localStorage` | Conteúdo |
| --- | --- |
| `mk-orcamento-v1` | itens `{ slug, lado?, quantidade }` e observação |
| `mk-vendedor-v1` | `{ codigo, desde }` do vendedor atribuído |
| `mk-visitante-v1` | `visitanteId` anônimo |
| `mk-eventos-v1` | lista de eventos (`RN-08`) |
| `mk-carrinhos-v1` | carrinhos `{ id, vendedor, estado: ativo \| finalizado \| vazio, criadoEm, ultimaAtividade, finalizadoEm?, itens }` |
| `mk-orcamentos-v1` | orçamentos do vendedor |
| `mk-fila-v1` | fila do rodízio |
| `mk-produtos-locais-v1` | produtos do teste de `DEC-029` (substituída); não é mais lida, pode restar no navegador que testou |

`sessaoId` fica em `sessionStorage`. Tudo é validado ao ler e descartado se inválido.

### Base fictícia do painel

`src/content/demo-metricas.ts` guarda contagens fixas por produto e vendedor (visitas,
cliques, adições, remoções, carrinhos finalizados e não finalizados), geradas para os
produtos reais do catálogo e os vendedores de `DEC-022`. É gerada uma vez, versionada no
código e marcada como fictícia.

### Validação dos dados

Uma verificação executada no build (ou teste unitário chamado pelo build) falha se:

- houver `slug` ou `codigo` duplicado, inclusive entre códigos de variantes;
- um produto tiver variantes repetidas para o mesmo lado;
- uma categoria, montadora ou modelo referenciado não existir;
- houver código de vendedor duplicado, ou a base do painel citar produto ou vendedor
  inexistente;
- `promocao.preco` não for maior que zero, ou `promocao.precoOriginal` existir e não for
  maior que `promocao.preco`;
- um arquivo de imagem referenciado não existir em `public/`.
