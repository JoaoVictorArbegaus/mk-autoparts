# 10 — Arquitetura

## Protótipo

Aplicação estática: Vite + React + TypeScript, pré-renderizada no build, sem
servidor de aplicação. Saída em `frontend/dist/`, servível por qualquer hospedagem
estática.

```text
src/content/*.ts  ──►  src/content/catalogo.ts (acesso, busca, filtro — funções puras)
                                │
                                ▼
            src/pages/*  ◄──  src/router/ (History API)
                                │
                                ▼
                 src/orcamento/ (contexto + localStorage)
```

## Limites

- Componentes nunca importam os arrays de dados diretamente: usam as funções de
  `catalogo.ts`. É o ponto de troca pela API no produto definitivo.
- Busca, filtros e ordenação são funções puras, testáveis sem DOM.
- A lista de orçamento conhece só `{ slug, quantidade }` e consulta o catálogo para
  nome, código e imagem.
- O número de destino do WhatsApp vem de uma única função em `site.ts`; as ações do
  visitante (abrir produto, buscar, adicionar, remover, enviar a lista) passam por
  funções do contexto de orçamento e do catálogo. São os pontos onde o produto
  definitivo vai ligar o vendedor da sessão e o registro de eventos (`DEC-009`).
- No protótipo, `src/rastreio/` (vendedor da sessão, eventos, carrinhos) grava no
  `localStorage` (`DEC-010`). No produto definitivo, a mesma interface passa a
  enviar para a API; o painel lê por funções de `src/rastreio/metricas.ts`, que
  somam a base fictícia aos eventos locais e depois serão trocadas pela API.
- O admin de demonstração em `src/admin/` mantém cópias dos produtos e vendedores
  somente na memória do React. O login usa `sessionStorage` apenas para sustentar a
  navegação da demonstração; nenhuma edição chega ao catálogo público (`DEC-015`).
- Nada de `window`, `document` ou `localStorage` durante o render (pré-renderização).

## Produto definitivo

Decidida na etapa 2 de `docs/PLANO-DE-SKILLS.md` com as skills `clean-architecture` e
`spring-modulith`; nenhum outro projeto serve de modelo. Stack em `DEC-030`, contextos em
`DEC-032` (`03-domain-model.md`), decisões desta seção em `DEC-033` a `DEC-038`.

### Visão geral

```text
navegador ── site estático (Vite + React, pré-renderizado) ──┐
                                                             │ /api/*
                                   nginx ◄───────────────────┘
                                     │
                                     ▼
                  backend Spring Boot (um só, monólito modular)
                     │                         │
                     ▼                         ▼
               banco (etapa 3)     Chromium do Playwright (só durante um PDF)
```

- Um único backend Spring Boot, em módulos (`DEC-033`). Nada de serviços separados: um
  banco, uma transação, uma implantação.
- O nginx serve o frontend estático e encaminha `/api/` ao backend. Só ele recebe acesso
  de fora; containers, imagem e backup ficam na etapa 6.

### Endereços (`DEC-038`)

| Endereço | Entrada do frontend | Conteúdo |
| --- | --- | --- |
| `mkautoparts.com.br` | site | Landing, catálogo, produto, lista de orçamento, link do orçamento (`/orcamento`), `?v=` |
| `painel.mkautoparts.com.br` | painel | Admin na raiz: produtos, promoções, vendedores, contas, orçamentos, métricas |
| `vendas.mkautoparts.com.br` | vendas | Área do vendedor na raiz: orçamentos, documento, meu link e QR |

- **Um projeto frontend, três entradas.** O mesmo repositório e o mesmo build geram as
  três; catálogo, documento, cálculo e componentes são compartilhados. O nginx escolhe a
  entrada pelo endereço. `/admin` e `/vendedor` não existem no site público.
- **Uma API, mesma origem.** Cada endereço encaminha `/api/` ao mesmo backend, então o
  navegador não faz chamada entre origens (sem CORS).
- **Um login para os três.** O cookie de sessão vale para `mkautoparts.com.br` e os
  subdomínios. O site público precisa saber quem da equipe está conectado ("Compartilhar
  com meu link" e "Exportar foto", RF-40 e RF-44; sem eventos de conta da MK, `RN-08`), e
  o administrador ligado a um vendedor usa o painel e a área de vendas. Atributos do
  cookie e proteção contra CSRF: etapa 5.
- `painel` e `vendas` respondem inteiros com `noindex` (cabeçalho `X-Robots-Tag`).
- O link e o QR do vendedor ficam no domínio principal (`mkautoparts.com.br/?v=<código>`)
  e não mudam.
- O endereço do protótipo redireciona para os novos (`13-infrastructure.md`).

### Módulos (`DEC-033`)

Cada contexto de `DEC-032` é um módulo, isto é, um subpacote direto do pacote raiz da
aplicação (nome definido na criação do projeto). Um sexto módulo, `nucleo`, guarda os
objetos de valor comuns, e um sétimo, `fotos`, o armazenamento das fotos (`DEC-042`).

| Módulo | Contém | Depende de |
| --- | --- | --- |
| `nucleo` | Objetos de valor de `03-domain-model.md` usados por mais de um contexto: Dinheiro, Percentual, Quantidade, Lado, Slug, Código MK, WhatsApp, Período, Identificador público. Sem Spring, sem estado, sem serviços | — |
| `fotos` | Armazenamento das fotos no R2 (`DEC-042`): porta, adaptador, validação do arquivo e limpeza diária | `nucleo` |
| `catalogo` | Produto, Categoria, Montadora, promoções, endereço das fotos e artes | `nucleo`, `fotos` |
| `atendimento` | Vendedor (com o endereço da foto), Fila do rodízio, Atribuição | `nucleo`, `fotos` |
| `contas` | Conta, login, papéis, configuração do Spring Security, usuário conectado | `nucleo`, `atendimento` |
| `orcamento` | Orçamento, link, versão do cliente, avisos, geração do PDF | `nucleo`, `catalogo`, `atendimento`, `contas` |
| `engajamento` | Visitante, Carrinho, Evento, Métricas, caso de uso do pedido de orçamento | `nucleo`, `catalogo`, `atendimento`, `contas` |

```text
orcamento    ──► catalogo, atendimento, contas
engajamento  ──► catalogo, atendimento, contas
contas       ──► atendimento
catalogo     ──► fotos
atendimento  ──► fotos
fotos        ──► (só nucleo)
todos        ──► nucleo
```

- Dependências só nessa direção e sem ciclo. Dois ciclos possíveis do mapa de `03` foram
  evitados:
  - o identificador do visitante é o `Identificador público` do `nucleo`, então o
    Atendimento guarda a atribuição sem depender do Engajamento;
  - abrir o link do orçamento chama `atendimento` direto (atribuir o visitante ao dono,
    origem "orçamento") em vez de publicar um evento que o Atendimento ouviria.
- O `nucleo` não vira depósito: só objetos de valor imutáveis, sem regra de um contexto
  só. Um objeto usado por um contexto só fica nele.
- Outro módulo só usa a **API pública** do módulo (os tipos da raiz do pacote): uma
  interface de serviço, os records de entrada e saída e os eventos. Os subpacotes são
  internos. O teste do Spring Modulith barra ciclo e acesso a pacote interno
  (`DEC-034`).
- Os outros contextos guardam só o identificador do agregado e consultam a API pública
  na hora (`03-domain-model.md`).

### Camadas dentro do módulo (`DEC-033`)

```text
<modulo>/                     API pública (interface de serviço, records, eventos)
  dominio/                    agregados e regras, Java puro
  aplicacao/                  casos de uso e portas (repositórios, gerador de PDF, relógio)
  adaptador/web/              controllers REST: HTTP ↔ caso de uso
  adaptador/persistencia/     entidades JPA, repositórios Spring Data, conversão
  adaptador/<outro>/          ex.: adaptador/pdf/ (Playwright)
```

- **Regra da dependência:** `adaptador` → `aplicacao` → `dominio`. O domínio não importa
  Spring, JPA, Jackson nem tipos de HTTP; usa os objetos de valor do `nucleo`.
- **Aplicação e Spring:** os casos de uso podem usar `@Service` e `@Transactional` (a
  transação nasce no caso de uso), mas as assinaturas só usam records e tipos do domínio.
  É a adaptação da skill à stack: o Spring entra na aplicação só como injeção e
  transação.
- **Portas:** a aplicação define as interfaces (ex.: repositório do Orçamento, gerador de
  PDF); os adaptadores as implementam. Entidade JPA nunca sai de `adaptador/persistencia`.
- **Controllers** só traduzem HTTP para o caso de uso e a resposta para JSON; regra de
  negócio não fica neles.
- **Relógio:** a data e a hora vêm de um `java.time.Clock` injetado, no fuso
  `America/Sao_Paulo`, para as regras de data serem testáveis.
- Sem Lombok (`DEC-035`): `record` para objetos de valor, DTOs, comandos e eventos;
  agregados com construtor explícito e métodos de regra, sem setters.

Separação entre regra e banco, por agregado (opção C de `DEC-033`):

| Agregado | Tratamento |
| --- | --- |
| Produto | Domínio puro |
| Categoria, Montadora | Direto: entidade JPA e caso de uso fino, sem classe de domínio (não têm regra além da unicidade, garantida no banco) |
| Vendedor, Fila do rodízio, Atribuição | Domínio puro |
| Orçamento | Domínio puro |
| Carrinho | Domínio puro |
| Evento | Direto: registro só acrescentado |
| Métricas | Consulta SQL de leitura, por porta própria; sem agregado |
| Conta | Domínio puro |
| Fotos | Sem agregado: porta, adaptador R2 e limpeza diária (`DEC-042`) |

Um agregado novo segue a mesma pergunta: tem invariante além de unicidade? Domínio puro.
Não tem? Direto.

### Consistência e eventos (`DEC-033`)

- **Transação única.** As duas gravações que alteram mais de um agregado
  (`03-domain-model.md`) rodam numa transação só do banco, aberta no caso de uso: ou
  tudo, ou nada.
- **Pedido de orçamento** (caso de uso do `engajamento`):
  1. trava a fila do rodízio (`SELECT ... FOR UPDATE` na linha da fila, `11-database.md`);
  2. pede ao `atendimento` o vendedor do pedido: vendedor da sessão, escolhido ou da vez,
     consumindo a vez e atribuindo o visitante quando é o caso (`03-domain-model.md`,
     passos 1 a 4);
  3. finaliza o carrinho com o vendedor e a forma e grava `carrinho_finalizado`;
  4. confirma a transação e devolve o WhatsApp e a mensagem de `RN-05`.
  A trava faz os pedidos passarem pela fila um de cada vez (`RN-11`).
- **Desativação do vendedor** (caso de uso do `atendimento`): desativa o vendedor, tira-o
  da fila e publica `VendedorDesativado`. O `contas` reage na mesma transação e corta o
  acesso da área do vendedor. Como as sessões ficam guardadas decide a etapa 5; a
  exigência é que a desativação valha na hora, inclusive nas sessões abertas.
- **Eventos de domínio** são publicados pelo `ApplicationEventPublisher` do Spring e
  ouvidos por `@EventListener` síncrono, dentro da transação de quem publicou. Não há
  ouvinte assíncrono nem registro de publicação (`DEC-034`). Dentro de um módulo, o caso
  de uso altera os próprios agregados direto (ex.: vendedor e fila); o evento é para os
  outros módulos.

| Evento | Publicado por | Quem reage, na mesma transação |
| --- | --- | --- |
| `VendedorCadastrado`, `VendedorReativado` | `atendimento` | Nenhum módulo hoje: a fila é atualizada pelo próprio caso de uso, e o acesso da conta volta sem ação (`03-domain-model.md`) |
| `VendedorDesativado` | `atendimento` | `contas` (corta o acesso) |
| `AlteracaoDoClienteRegistrada` | `orcamento` | O próprio `orcamento` (aviso no painel do vendedor) |

- **Disputa nos demais pontos** (`03-domain-model.md`): carrinho, orçamento e produto
  (dois administradores, `DEC-046`) têm versão
  (bloqueio otimista). No carrinho, o servidor repete a gravação quando duas abas mexem
  juntas. No orçamento, o conflito devolve a versão atual, e o cliente a recebe antes de
  continuar. A atribuição não precisa de versão: vale a última (`RN-07`).
- **Valores derivados não são gravados:** a situação da promoção (`RN-02A`) e o carrinho
  **não finalizado** são calculados na leitura. Carrinho ativo com a última atividade há
  mais de 24 horas é não finalizado, e a data do desfecho é a última atividade + 24 horas.
  Não há rotina agendada nem disputa com o visitante que mexe no limite.
- **Conta conectada não gera eventos nem carrinhos** (`RN-08`): o adaptador web do
  `engajamento` consulta o usuário conectado (`contas`) e não grava nada quando há conta.

### Frontend no definitivo (`DEC-036`)

- **Pré-renderização no build:** no site, landing, casca de `/catalogo`, uma casca única
  de `/produto/<slug>`, `/orcamento` e `404.html`; no painel e em vendas, as cascas das
  telas (`DEC-038`). O nginx entrega a
  casca de produto para qualquer `/produto/*`; o produto vem da API, e o inexistente ou
  inativo mostra "produto não encontrado" (`RN-01`).
- **Dados do catálogo:** o catálogo público inteiro (produtos ativos, categorias,
  montadoras) é baixado uma vez por visita, com cache HTTP. A busca e os filtros rodam em
  memória (`RNF-03`). Na landing, Destaques, Promoções e categorias são preenchidos depois
  da carga, com o espaço reservado (`RNF-05`, CLS).
- **Pontos de troca já existentes** (`Limites`, acima): as funções de
  `src/content/catalogo.ts` mantêm as assinaturas e passam a ler o catálogo baixado;
  `src/rastreio/` envia os eventos à API em lote, fora do render, e falha de rede não
  quebra a página (`RNF-14`); `src/orcamento/` grava o carrinho no servidor e guarda no
  navegador só o identificador do visitante (`RN-04`); `src/vendedor/` lê e grava os
  orçamentos pela API.
- **Cálculo do orçamento:** só no frontend, em `src/vendedor/decimal.ts` e
  `orcamento.ts`, com o caso de R$ 4.936,74 nos testes (`DEC-037`). Tela, link, PDF e
  Word usam esse cálculo.
- Selos de demonstração, base fictícia, links de teste e "Zerar dados" saem (tabela de
  `04-functional-requirements.md`).

### Pedido de orçamento e WhatsApp

O navegador barra janela aberta depois de uma espera de rede. Por isso:

1. No clique em "Solicitar orçamento", o site abre na hora uma janela vazia, permitida
   por nascer do clique.
2. Chama a API do pedido de orçamento.
3. Com a resposta, manda essa janela para o endereço `wa.me` com a mensagem.
4. Se a API falha, fecha a janela e mostra o erro na lista; o carrinho não é finalizado
   (a transação não foi confirmada).
5. Se o navegador não abriu a janela, o site navega na mesma aba para o `wa.me`.

### Documento PDF e Word (`DEC-037`)

- **PDF no servidor, com o Chromium do Playwright** (adaptador `orcamento/adaptador/pdf/`,
  atrás da porta "gerador de PDF"):
  1. o site pede o PDF; o backend confere o acesso ao orçamento (vendedor dono,
     administrador ou, na vista do link, quem tem o link);
  2. o backend cria um acesso de uso único, válido por poucos segundos, só para aquela
     vista do orçamento (formato na etapa 5);
  3. abre o Chromium, cria uma aba isolada (contexto novo, sem cookies) e carrega pela rede
     interna a página do documento do próprio frontend (entrada vendas; a vista do link,
     no site) com esse acesso;
  4. espera a página sinalizar que está pronta (fontes, fotos e valores) e imprime em A4
     com o `@page` de `documento.css`;
  5. fecha a aba e o Chromium sempre, mesmo com erro ou tempo esgotado, e devolve o
     arquivo. O PDF não é guardado: o orçamento muda, então cada pedido gera de novo.
- **Limites:** no máximo 2 PDFs ao mesmo tempo (os outros esperam) e tempo máximo por
  PDF. A rota do PDF da vista do link é pública e dispara o Chromium: precisa de limite
  por visitante (etapa 5).
- **Mesmo visual:** o PDF sai da mesma página `Documento.tsx` e do mesmo `documento.css`
  aprovados pela MK, agora com texto selecionável. O selo "preparando/pronto" e o download
  automático de `DEC-027` continuam; muda só a origem do arquivo.
- **Word no navegador**, como hoje (`docx`, `src/vendedor/word.ts`), com os dados da API.
- **A validar no teste real:** tempo de cada PDF e uso de memória da VPS. Se ficar lento,
  o Chromium passa a ficar aberto enquanto há uso e fecha depois de alguns minutos parado.
  A troca fica dentro do adaptador de PDF, sem mudar o resto.

### Fotos (`DEC-042`)

- **Módulo `fotos`:** porta de armazenamento, adaptador R2 (`fotos/adaptador/r2/`, AWS
  SDK v2), validação do arquivo e limpeza diária. Depende só do `nucleo`. O `catalogo`
  (foto do produto, arte da promoção) e o `atendimento` (foto do vendedor) usam a API
  pública dele e guardam só a URL pública.
- **API pública:** enviar (pasta, identificador do dono, arquivo) → URL pública; apagar
  (URL); e a interface `FotosEmUso`, que o `catalogo` e o `atendimento` implementam para a
  limpeza saber quais URLs estão gravadas. A interface fica no `fotos` e é implementada
  fora dele (inversão de dependência), então não há ciclo.
- **Troca de foto:**
  1. o painel envia o arquivo; o `fotos` confere o tipo pela assinatura (JPEG, PNG ou
     WebP) e o tamanho (até 10 MB), grava no bucket privado e copia para o público;
  2. o caso de uso do `catalogo` ou do `atendimento` grava a URL nova na transação dele;
     se a gravação falha, apaga o arquivo novo;
  3. depois que a transação confirma, apaga o arquivo anterior.
  O R2 fica fora da transação do banco: os passos 2 e 3 são feitos no melhor esforço, e a
  limpeza diária cobre o que sobrar.
- **Limpeza diária** (`@Scheduled`, de madrugada): lista os arquivos das pastas
  gerenciadas, tira os que estão em uso e apaga os que têm mais de 24 horas. As 24 horas
  protegem o arquivo já enviado cujo produto ou vendedor ainda não foi salvo. Se a leitura
  falha, nada é apagado.
- Sem vídeo, sem envio em partes e sem URL pré-assinada. Categorias e imagens do site
  continuam no build (`public/img/`).

### Verificação da arquitetura

- Domínio puro testado sem Spring nem banco.
- `ApplicationModules.of(<Aplicação>.class).verify()` roda no build e falha com ciclo ou
  acesso a pacote interno (`DEC-034`). Passar nele não prova transação nem entrega.
- O caso de R$ 4.936,74 continua no Vitest do frontend.
- Testes com banco real, padrões de teste e formato de erro ficam nas etapas 3 e 4 e na
  fase de código (`testing-patterns`).

### Fica para as próximas etapas

- **Banco (`11`):** feito na etapa 3 (`DEC-039` a `DEC-053`).
- **API (`07`):** rotas, formato de erro, catálogo público com cache, PDF.
- **Segurança (`12`):** login, sessões e o corte de acesso na desativação; acesso de uso
  único do PDF; limites da rota pública do PDF; identificador anônimo e retenção.
- **Infraestrutura (`13`):** containers, imagem do backend com o Chromium, atualização do
  Chromium e do Playwright, backup; conta, buckets e domínio do R2 (`DEC-042`).
