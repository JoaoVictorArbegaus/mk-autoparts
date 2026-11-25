# 04 — Requisitos funcionais

## Linha de base do sistema definitivo

Todos os requisitos deste arquivo (RF-01 a RF-60) são **obrigatórios no sistema
definitivo**. O protótipo mostra o comportamento esperado; o definitivo cumpre o mesmo
comportamento com dados e acessos reais. O inventário foi conferido contra o código de
`frontend/src/` (rotas em `router/index.tsx`). RF-61 a RF-64 são acréscimos do sistema
definitivo (`DEC-031`).

O que o protótipo simula e o definitivo precisa fazer de verdade (regras em
`02-business-rules.md`; o "como" técnico fica nas etapas seguintes do SDD):

| Área | No protótipo | No definitivo |
| --- | --- | --- |
| Produtos, promoções e fotos | Servidor mínimo com senha do admin (`DEC-028`), que começou com o arquivo de dados | No servidor do definitivo; os da ponte são importados (`11-database.md`) |
| Vendedores e fila do rodízio | Código (`DEC-022`) e `localStorage` (`mk-fila-v1`) | Cadastro e fila únicos para todos |
| Visitante atendido pelo rodízio ou pela escolha | Volta ao rodízio no pedido seguinte | Fica com o vendedor que o atendeu (`RN-07`) |
| Orçamentos do vendedor | `localStorage` do navegador; link com o orçamento codificado na URL | Salvos por vendedor, visíveis em qualquer aparelho; link por identificador público (`RN-13`) |
| "Alterado pelo cliente", versão do cliente, validade e exclusão do link | Só no mesmo navegador | Entre aparelhos; o vendedor, ao salvar, substitui a versão do cliente (`RN-13`) |
| Endereço do admin e da área do vendedor | Rotas do site: `/admin/*` e `/vendedor/*` | `painel.mkautoparts.com.br` e `vendas.mkautoparts.com.br`, na raiz; as rotas deixam de existir no site público (`DEC-038`) |
| Login do admin e do vendedor | Simulado (`DEC-015`, `DEC-021`) | Contas reais com papéis Administrador e Vendedor, com um login que vale nos três endereços (`RN-16`, `DEC-038`) |
| Vendedor desativado | Sai do link, do rodízio e da escolha | Também perde o acesso à área do vendedor (`RN-16`) |
| Eventos, carrinhos e métricas | `localStorage` + base fictícia (`DEC-010`) | Registro real; carrinho não finalizado após 24 horas sem atividade; painel com período (`RN-08` a `RN-10`) |
| Lista de orçamento do visitante | `localStorage` | No servidor, como carrinho; o navegador guarda só o identificador anônimo (`RN-04`, `RN-09`) |
| Selos e avisos de demonstração ("Teste", "Demonstração"), base fictícia, links de teste e "Zerar dados" | Em admin, vendedor e métricas | Não existem; os links dos vendedores ficam em Vendedores (RF-53) |
| Documento PDF e Word | Gerado no navegador | Mesmo conteúdo e cálculo (`RN-13`, `DEC-025`); PDF gerado no servidor pela mesma página do documento, Word no navegador (`DEC-037`) |

## Landing

- **RF-01** A landing apresenta a MK Autoparts e leva ao catálogo e ao WhatsApp,
  com as seções de `08-frontend-specification.md`.
- **RF-02** A seção de categorias leva ao catálogo já filtrado pela categoria.
- **RF-03** A seção de montadoras leva ao catálogo filtrado pela montadora.
- **RF-04** A seção de promoções mostra as artes de promoção, cada uma levando ao
  detalhe do produto.

## Catálogo

- **RF-05** Lista os produtos ativos em grade de cards (imagem, nome inteiro, código,
  aplicação resumida, marca e botão "Adicionar ao orçamento"); só produtos em promoção mostram
  selo e preço (`RN-02`, `RN-02A`).
- **RF-06** Busca por texto em nome, código interno, códigos originais e marca,
  sem diferenciar maiúsculas, acentos, espaços, hífens e pontos (ex.: `ab-12.3`
  encontra `AB123`).
- **RF-07** Filtros combináveis: categoria (várias), montadora (uma), modelo (um,
  dependente da montadora), marca (várias) e "Somente promoções". Na interface,
  "montadora" se chama "Marca do veículo" (inclui Randon). O filtro de marca da
  peça só aparece com ao menos duas marcas nos dados.
- **RF-08** Ordenação: relevância (com busca) ou nome (padrão), e código. Produtos
  em promoção vêm primeiro; com busca, a promoção só desempata a relevância.
- **RF-09** Busca, filtros e ordenação ficam na URL (query string) e podem ser
  compartilhados; voltar no navegador restaura o estado anterior.
- **RF-10** Botão "Limpar filtros" e estado vazio com sugestão de falar no WhatsApp.
  Sem contador de resultados (`RN-14`).
- **RF-11** Com muitos produtos, carregamento incremental ao rolar (lotes de 24),
  sem paginação numérica.
- **RF-12** No celular, os filtros ficam num painel que abre e fecha por um botão
  com ícone explícito.

## Detalhe de produto

- **RF-13** Página `/produto/<slug>` com imagem, nome, código, códigos originais,
  marca, categoria, descrição, preço promocional (se houver), tabela de aplicações, seletor de quantidade,
  "Adicionar ao orçamento" e "Solicitar orçamento pelo WhatsApp".
- **RF-14** Produtos relacionados da mesma categoria (até 4).
- **RF-15** Slug inexistente ou inativo mostra página de "produto não encontrado"
  com link para o catálogo.

## Lista de orçamento

- **RF-16** Ícone da lista no cabeçalho com a quantidade de itens.
- **RF-17** Painel ou página da lista com itens, alteração de quantidade, remoção,
  contagem de itens, observação opcional, "Limpar lista" e "Enviar pelo WhatsApp"
  (`RN-04`, `RN-05`).
- **RF-18** Feedback visível ao adicionar um item, sem tirar o visitante da página.
- **RF-46** Em peça com lado, adicionar exige escolher LD, LE ou "Par (LD + LE)" no
  card e no detalhe; cada lado vira um item da lista, com o lado e o próprio código, e o mesmo
  produto e lado soma a quantidade até 999 (`RN-04`, `DEC-012`). Itens de produto
  removido ou inativo saem da lista com aviso.

## Contato

- **RF-19** Botão flutuante em todas as páginas públicas: WhatsApp quando a lista está
  vazia; "Lista (n) · Enviar" (abre a lista) quando tem itens. A lista mostra a prévia da
  mensagem antes do envio. Com a lista vazia, o botão fica escondido enquanto o hero da
  landing está na tela, porque o hero já tem o botão "Falar no WhatsApp".
- **RF-20** Link para o Instagram `@mk.autoparts__`.
- **RF-21** Seção da loja física com endereço, horário e link "Como chegar" para o
  Google Maps.

## Geral

- **RF-47** Qualquer rota inexistente mostra a página "Página não encontrada" com links
  para o início e o catálogo; a área do admin, a do vendedor e `/orcamento` ficam fora
  da navegação pública e com `noindex`.

## Simulação de vendedores e métricas (`DEC-010`)

- **RF-22** Link de vendedor `?v=<código>` em qualquer rota, com atribuição e aviso
  "Atendimento: `<nome>`" (`RN-07`).
- **RF-23** Registro dos eventos de `RN-08` em todas as rotas públicas (o painel não
  gera eventos).
- **RF-24** Registro dos carrinhos finalizados e não finalizados (`RN-09`).
- **RF-25** Painel de métricas na tela Métricas do admin (`/admin/metricas`) com os
  indicadores, filtro por vendedor, links de teste e "Zerar dados da demonstração"
  (`RN-10`); `/painel` redireciona para lá.

## Atendimento por vendedor, painel do vendedor e privacidade (`DEC-017` a `DEC-019`)

- **RF-26** Com vendedor atribuído, nenhuma tela oferece a escolha de outro vendedor
  (`RN-07`).
- **RF-27** Sem vendedor, a lista tem "Solicitar orçamento", que usa o rodízio e abre
  o WhatsApp do vendedor da vez (`RN-11`).
- **RF-28** Sem vendedor, a lista tem, acima do botão de orçar, a seção "Escolha um
  vendedor (opcional)" com foto e nome; o vendedor marcado recebe o pedido pelo botão
  "Solicitar orçamento" (`RN-12`).
- **RF-29** O admin de demonstração mostra a fila do rodízio e o próximo da vez
  (`RN-11`).
- **RF-30** Painel do vendedor (`/vendedor`) com login simulado: montar orçamento com
  cliente, itens, lado, quantidade e observação (`RN-13`).
- **RF-31** Definir preço por item (ou deixar sem preço) e desconto em valor ou
  porcentagem, por item ou no total, mostrando preço antigo riscado, novo preço e a
  porcentagem (`RN-13`).
- **RF-32** Encaminhar o orçamento por link, PDF ou documento editável, à escolha do
  vendedor (`RN-13`).
- **RF-33** Abrir um link de orçamento mostra itens, preços e desconto, atribui a
  sessão ao vendedor que o gerou e deixa o cliente alterar, adicionar itens, solicitar
  o orçamento ou falar só com esse vendedor (`RN-13`).
- **RF-34** Faixa de marcas, cartões de categoria, bloco "Sobre", contador de
  resultados e demais áreas públicas sem quantidade de peças (`RN-14`).
- **RF-35** Acesso ao painel do vendedor e à administração por conta controlada pelo
  administrador principal; o cliente final não tem conta (`DEC-021`). Na demonstração,
  o login é simulado.
- **RF-36** Fora do horário comercial (segunda a sexta, 8h às 18h), o site avisa que o
  tempo de resposta dos vendedores é indeterminado; os vendedores seguem disponíveis no
  rodízio e na escolha (`RN-15`).
- **RF-37** O painel do vendedor lista os orçamentos ativos e avisa quando o cliente alterou
  um deles, com o que mudou; o vendedor marca como visto ou encerra (`RN-13`).
- **RF-38** O hero da landing usa como fundo uma imagem com mosaico de peças para caminhão,
  por trás do texto, no lugar da foto do caminhão (`DEC-024`).
- **RF-39** Filtro por ano do veículo no catálogo e bloco "Buscar pelo veículo" na landing
  (`DEC-026`, `RN-03`).
- **RF-40** "Compartilhar com meu link" no produto e no catálogo para o vendedor logado
  (`DEC-026`).
- **RF-41** Link pessoal e QR Code do vendedor na área do vendedor, com baixar e imprimir
  (`DEC-026`).
- **RF-42** Promoção com início e fim opcionais, editáveis no admin de demonstração
  (`DEC-026`, `RN-02A`).
- **RF-43** O documento do orçamento gera o PDF ao abrir, com selo de estado (preparando em
  amarelo, pronto em verde), e o vendedor arrasta o arquivo para a conversa ou usa "Enviar PDF";
  na tela "Orçamento pronto", "PDF e Word" vem primeiro e o link fica em "Gerenciar link"
  (`DEC-027`).
- **RF-44** "Exportar foto" no produto (no protótipo, para todos; no definitivo, só com conta da
  MK): imagem com foto, nome, códigos, logo, preço opcional e contato, para compartilhar, copiar,
  baixar ou arrastar (`DEC-027`).
- **RF-45** No admin, a foto do produto troca colando uma imagem (Ctrl+V) ou arrastando um
  arquivo, na lista e no cadastro (`DEC-027`).

## Administração (`DEC-015`, `DEC-028`, `09-admin-specification.md`)

- **RF-48** Acesso ao admin por usuário e senha (simulado no protótipo), com menu
  Produtos, Promoções, Vendedores e Métricas, "Ver o site" e "Sair".
- **RF-49** Lista de produtos com busca por nome ou código, filtro por categoria e por
  situação (Todos, Ativos, Inativos, Em promoção), contagem "n de total" (só no admin),
  ativar/desativar na própria linha e acesso à edição.
- **RF-50** Cadastro e edição de produto: nome e categoria (obrigatórios), marca da
  peça, descrição; peça com ou sem lados (LD/LE), com código MK e códigos originais por
  lado; aplicações (marca do veículo, modelo ou todos, ano inicial e final; sem aplicação,
  a peça é universal); foto; publicado ou não no catálogo.
- **RF-51** O produto salvo no admin aparece no site, na lista de orçamento e na área do
  vendedor, para todos (no protótipo, pelo servidor mínimo de `DEC-028`).
- **RF-52** Promoções: adicionar a um produto ativo sem promoção, editar o preço (maior
  que zero) e o preço "de" (opcional, maior que o preço), início e fim opcionais (fim não
  antes do início), situação Agendada, Ativa ou Encerrada, indicação de arte no carrossel
  e remoção (`RN-02A`).
- **RF-53** Vendedores: cadastro com nome, código do link (único) e WhatsApp com DDD
  (10 ou 11 dígitos; o 55 é acrescentado); ativar/desativar; copiar o link `?v=`; foto
  ou iniciais; desativado sai do rodízio (`RN-11`, `DEC-022`).

## Área do vendedor: complementos (`RN-13`, `DEC-025`, `DEC-027`)

- **RF-54** O orçamento recebe número sequencial único (`ORC-0001`) ao salvar e pode ser
  reaberto e editado; o editor tem cliente PJ ou PF (com CPF/CNPJ validados), entrega e
  pagamento, frete, impostos, logística, código de venda, validade e, por item, descrição,
  Nº compatível, unidade, IPI e ST editáveis sem alterar o catálogo (`RN-13`).
- **RF-55** Ao salvar com erro, o editor mostra o total de campos com erro, vai até o
  primeiro e mostra a mensagem embaixo dele; atalhos levam às seções Peças, Cliente,
  Entrega, Valores e Documento.
- **RF-56** A lista de orçamentos ativos mostra cliente, data, número de itens, total (ou
  "Sob consulta"), validade ou "Expirado", e oferece editar, enviar ao cliente, copiar e
  abrir o link, "PDF e Word", encerrar (o link continua abrindo) e excluir o link (o
  cliente não abre mais), com confirmação nas duas últimas.
- **RF-57** Tela do documento: prévia A4 ampliável no celular, "Enviar PDF" pelo
  compartilhamento do aparelho (sem ele, o PDF é salvo), "Salvar PDF", "Baixar Word" e a
  preferência "Baixar o PDF automaticamente ao abrir" (`DEC-027`).
- **RF-58** Peças que saíram do catálogo são retiradas do orçamento e do documento com
  aviso.

## Orçamento aberto pelo cliente (`/orcamento`, `RN-13`)

- **RF-59** Link inválido, expirado ou excluído não mostra o orçamento: mostra a
  mensagem do caso e leva ao vendedor dono ("Falar com `<nome>`") ou ao catálogo. No
  definitivo, o link do protótipo redireciona para o link novo do orçamento importado e,
  sem correspondente, é tratado como inválido (`DEC-053`).
- **RF-60** O cliente pode trocar o lado das peças sem preço do vendedor e baixar o
  orçamento em PDF, sem os dados pessoais que não vão no link; cada alteração vira um
  aviso para o vendedor com o que mudou.

## Acréscimos do sistema definitivo (`DEC-031`)

- **RF-61** O painel de métricas filtra por período, com os atalhos "7 dias", "30 dias" e
  "Mês atual" e um intervalo livre; o padrão é "30 dias", no fuso de Brasília (`RN-10`).
- **RF-62** Na área do vendedor, o vendedor vê o painel de métricas só com os próprios
  números (`RN-10`, `RN-16`).
- **RF-63** No admin, o administrador consulta os orçamentos de todos os vendedores, em
  qualquer estado, sem alterá-los (`RN-16`).
- **RF-64** O administrador cria contas com papel Administrador ou Vendedor (ligada a um
  vendedor) e bloqueia ou desbloqueia o acesso; o último administrador ativo não pode ser
  bloqueado nem passar a Vendedor (`RN-16`). As telas são definidas em
  `09-admin-specification.md`.
