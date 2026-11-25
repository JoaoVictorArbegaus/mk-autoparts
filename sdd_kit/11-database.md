# 11 — Banco de dados

**Fora do escopo do protótipo** (`DEC-001`). Os dados ficam em arquivos TypeScript
(`03-domain-model.md`, `DEC-005`).

O modelo de `03-domain-model.md` já separa categoria, montadora/modelo, produto e
aplicação para facilitar a modelagem relacional do produto definitivo.

## Produto definitivo (etapa 3 concluída)

Decidido na etapa 3 de `docs/PLANO-DE-SKILLS.md`, depois do uso do protótipo pela MK
(`DEC-039` a `DEC-053`). Base: `03-domain-model.md`, `10-architecture.md` e `DEC-033` a
`DEC-038`.

### Decidido

- **Banco:** PostgreSQL (`DEC-039`).
- **Herdado da etapa 2 (`DEC-033`):** transação única no pedido de orçamento e na
  desativação do vendedor; trava de linha na fila do rodízio; bloqueio otimista (versão)
  no carrinho e no orçamento; valores calculados e carrinho "não finalizado" nunca
  gravados; Categoria, Montadora e Evento mapeados direto, sem classe de domínio;
  Métricas por consulta SQL de leitura.
- **Sem chave estrangeira entre módulos (`DEC-040`):** cada módulo é dono das próprias
  tabelas. Dentro do módulo, chave estrangeira normal (ex.: item → orçamento, modelo →
  montadora). Entre módulos, a tabela guarda só o identificador do agregado do outro
  módulo, numa coluna `uuid` simples, sem `@ManyToOne` (ex.: o item do orçamento guarda o
  identificador do produto, sem FK para o Catálogo). O caso de uso confere a existência
  pela API pública do outro módulo antes de gravar. Produto e vendedor nunca são apagados,
  só desativados, então a referência não quebra. Vale para orçamento → produto e
  vendedor, carrinho e evento → produto e vendedor, conta → vendedor.
- **Importação pelo JSON nos tipos do protótipo (`DEC-041`):** a ponte publicada é a
  `DEC-028` (release `2956e1c07621`). Os produtos vêm de `GET /api/exportar`, que devolve
  `{ exportadoEm, produtos }` com todos os produtos, inclusive os inativos, na ordem da
  lista do admin, no formato `Produto` de `frontend/src/content/tipos.ts`. As fotos
  enviadas pelo admin vêm só como endereço (`/api/fotos/<nome>`); os arquivos ficam na
  pasta `dados/fotos/` da VPS. Na importação, essas fotos e as de `/img/produtos/` sobem
  para o R2 com chaves novas (`DEC-042`). Os orçamentos continuam no navegador de cada vendedor
  (`Orcamento` de `frontend/src/vendedor/orcamento.ts`, chave `mk-orcamentos-v1`) e
  precisam de uma exportação no navegador (`USO-10`). No definitivo, um adaptador de
  importação traduz esses tipos para o domínio; é a única peça que conhece o formato do
  protótipo, e as tabelas não herdam esse formato.
- **Fotos no Cloudflare R2 (`DEC-042`):** o arquivo fica no R2; as tabelas guardam só a
  URL pública (texto até 2048) da foto do produto, da arte da promoção e da foto do
  vendedor. A limpeza diária lê essas colunas pela interface `FotosEmUso`
  (`10-architecture.md`).
- **Orçamento e carrinho em tabelas normalizadas (`DEC-043`):**
  - Objetos de valor de um para um (cliente, entrega, logística, desconto no total) viram
    colunas na própria tabela do orçamento (`@Embedded` no adaptador), sem tabela própria.
  - Listas viram tabelas filhas, com chave estrangeira para a raiz e coluna de posição:
    itens do orçamento, itens da versão do cliente e avisos de alteração; itens do
    carrinho.
  - O que é obrigatório fica no banco: `NOT NULL` e `CHECK` repetem as invariantes de
    `03-domain-model.md` que dependem só da linha (PJ exige razão social, PF exige nome,
    inscrição estadual só em PJ, quantidade de 1 a 999, desconto só em item com preço). As
    que dependem de outro módulo (peça com lados exige o lado) ficam só no caso de uso
    (`DEC-040`).
  - Dinheiro, alíquotas e medidas em `numeric`, com as casas de `03-domain-model.md` (2 no
    dinheiro, 6 na cubagem, 4 nos pesos). Nenhum total é gravado (`DEC-037`).
  - Versão (bloqueio otimista) só na raiz. Ela sobe a cada gravação, mesmo quando só os
    itens mudam: na JPA, mudar a coleção filha não sobe a versão da raiz sozinho (usar
    `OPTIMISTIC_FORCE_INCREMENT` ou alterar a raiz).
  - Ao salvar, a lista de itens é substituída inteira (`orphanRemoval`), porque o domínio
    puro entrega o agregado completo; um orçamento tem dezenas de itens.
  - O carrinho finalizado não muda mais, então os itens dele são a própria cópia da
    finalização, sem tabela extra.
- **Identificadores UUID gerados na aplicação (`DEC-044`):** toda raiz de agregado e todo
  registro independente têm chave primária `uuid`, gerada com `UUID.randomUUID()` quando
  nascem, inclusive Categoria, Montadora e Evento. Tabela filha de um agregado usa chave
  composta pela raiz (ex.: `produto_id` + `lado`, `produto_id` + `posicao`). No adaptador
  JPA, o `@Id` é atribuído, sem `@GeneratedValue`. Com o identificador atribuído, o Spring Data só trata a entidade como
  nova se a versão (`@Version` de tipo objeto, não primitivo) for nula; entidade sem versão
  implementa `Persistable`, senão cada `save` faz um `SELECT` e um `merge` antes do
  `INSERT`. O identificador público (link do orçamento, visitante) continua separado, e o
  número `ORC-` continua numa sequência própria.
- **Um schema do PostgreSQL por módulo (`DEC-045`):** `catalogo`, `atendimento`,
  `orcamento`, `engajamento` e `contas` (o `fotos` não tem tabela). O Flyway cria os
  schemas (`spring.flyway.schemas`) e guarda um histórico só. Toda entidade declara
  `@Table(schema = "...")`, e toda migração e consulta nativa usa o nome qualificado
  (`orcamento.item`); sem prefixo do módulo no nome da tabela. Tabela criada sem schema
  cai no `public` e é barrada pelo `ddl-auto: validate` na subida.

### Tabelas

Convenções (seção Flyway da skill `conventions`): restrições e índices com nome explícito
(`pk_`, `uk_`, `ck_`, `fk_`, `ix_`), índice em toda chave estrangeira, um `CHECK` para cada
validação de linha e `DEFAULT` igual ao da entidade. `?` marca coluna opcional (`NULL`).

#### `catalogo` (`DEC-046`)

```text
catalogo.categoria      id, slug (único), nome, ordem, imagem
catalogo.montadora      id, slug (único), nome
catalogo.modelo         id, montadora_id → montadora, slug, nome
                        único (montadora_id, slug); único (montadora_id, id)
catalogo.produto        id, slug (único), nome, descricao?, categoria_id → categoria,
                        marca?, codigos_originais text[]?, foto_url?, destaque, ativo,
                        promocao_preco?, promocao_preco_original?, promocao_inicio?,
                        promocao_fim?, promocao_arte_url?, criado_em, atualizado_em, versao
catalogo.produto_lado   produto_id → produto, lado, codigos_originais text[]?
                        chave (produto_id, lado)
catalogo.codigo_mk      codigo_normalizado (chave), codigo, produto_id → produto, lado?
                        único (produto_id, lado) com NULLS NOT DISTINCT;
                        (produto_id, lado) → produto_lado quando há lado
catalogo.aplicacao      produto_id → produto, posicao, montadora_id → montadora,
                        modelo_id?, ano_inicio?, ano_fim?
                        chave (produto_id, posicao); (montadora_id, modelo_id) → modelo
```

- **Código MK numa tabela só:** a chave `codigo_normalizado` garante um código único entre
  todos os produtos e todos os lados. A forma normalizada é a da busca (RF-06): sem
  maiúsculas, acentos, espaços, hífens e pontos; `codigo` guarda como foi digitado.
- **Promoção como colunas do produto** (no máximo uma). A arte faz parte da promoção.
- `CHECK`: slug em minúsculas, números e hífens; lado `LD` ou `LE`; `ano_inicio` não maior
  que `ano_fim`; preço promocional maior que zero; preço original maior que o promocional;
  fim não antes do início; preço original, datas e arte só com preço promocional;
  promoção só em produto ativo.
- A chave composta (`montadora_id`, `modelo_id`) faz o banco barrar modelo de outra
  montadora; sem modelo, só a montadora é conferida.
- Fica só no domínio (cruza linhas): peça com lados não tem código sem lado.
- `versao` no produto (bloqueio otimista entre administradores).
- Sem coluna de ordem: a lista do admin usa `criado_em`, o mais novo primeiro. Códigos
  originais em `text[]`, sem tabela, porque a busca roda no navegador (`DEC-036`).
- Dinheiro em `numeric(12,2)`; datas da promoção em `date` (fuso de Brasília, fim
  incluído); `criado_em` e `atualizado_em` em `timestamptz`.

#### `atendimento` (`DEC-047`)

```text
atendimento.vendedor       id, codigo (único), nome, whatsapp, foto_url?, ativo,
                           criado_em, atualizado_em, versao
atendimento.fila           id (uma linha só)
atendimento.fila_vendedor  fila_id → fila, vendedor_id → vendedor (único), posicao (única)
                           chave (fila_id, vendedor_id)
atendimento.atribuicao     id, visitante (único), vendedor_id → vendedor, desde, origem
```

- **Fila:** toda alteração (pedido sem vendedor, cadastro, desativação, reativação) trava
  a linha de `fila` com `SELECT ... FOR UPDATE` antes de mexer nas posições
  (`10-architecture.md`). A posição (`bigint`) só cresce: consumir a vez e entrar no fim
  dão ao vendedor a maior posição + 1; o da vez é o de menor posição; sair apaga a linha.
  Nunca há renumeração, e o banco barra o vendedor repetido.
- **Atribuição:** uma linha por visitante, substituída a cada atribuição (vale a última,
  `RN-07`), sem histórico: as métricas usam o vendedor e a forma gravados no carrinho e nos
  eventos. `visitante` em `text`; o formato do identificador público fica na etapa 5.
- `CHECK`: código em minúsculas e números; WhatsApp `55` + 10 ou 11 dígitos; origem
  `link`, `orcamento`, `rodizio` ou `escolha`.
- Fica no domínio: o código não muda depois do cadastro (`updatable = false` no
  adaptador); só vendedor ativo entra na fila e é atribuído.
- `versao` no vendedor (bloqueio otimista entre administradores).
- **Etapa 5:** retenção das atribuições de visitantes anônimos, que se acumulam
  (`PEND-025`).

#### `orcamento` (`DEC-048`)

```text
orcamento.orcamento     id, identificador_publico (único), numero (único), vendedor_id,
                        codigo_venda?, estado, emitido_em, validade?, observacao,
                        cliente_tipo, cliente_razao_social?, cliente_nome?,
                        cliente_documento?, cliente_inscricao_estadual?,
                        cliente_email?, cliente_telefone?,
                        entrega_endereco?, cobranca_endereco?, cobranca_igual_entrega,
                        transportadora?, prazo_pagamento?,
                        desconto_total_tipo?, desconto_total_valor?, frete, impostos_deducao,
                        cubagem_m3?, volumes?, peso_liquido_kg?, peso_bruto_kg?,
                        versao_cliente_em?, id_prototipo? (único), numero_prototipo?,
                        atualizado_em, versao
orcamento.item          orcamento_id → orcamento, posicao, produto_id, lado?, quantidade,
                        preco?, desconto_tipo?, desconto_valor?, descricao?,
                        numero_compativel?, unidade?, ipi_percentual?, st?
                        chave (orcamento_id, posicao)
orcamento.item_cliente  orcamento_id → orcamento, posicao, item_posicao?, produto_id,
                        lado?, quantidade
                        chave (orcamento_id, posicao);
                        (orcamento_id, item_posicao) → item, ON DELETE CASCADE
orcamento.aviso         orcamento_id → orcamento, posicao, acao, produto_id, lado?, em
                        chave (orcamento_id, posicao)
```

- **Número:** inteiro (`bigint`) da sequência `orcamento.numero_seq`, pedido pela porta do
  repositório no primeiro salvamento e exibido como `ORC-0001` pelo objeto de valor. Pode
  pular um número se a gravação falhar depois de pegá-lo; o orçamento não é documento
  fiscal.
- **Versão do cliente:** `item_cliente` aponta para o item do vendedor de onde veio
  (`item_posicao`); vazio é item adicionado pelo cliente, sem preço. O preço sempre vem do
  item do vendedor. `versao_cliente_em` marca que existe versão do cliente (ela pode não ter
  itens). Ao salvar, o vendedor descarta a versão do cliente na mesma transação, e o
  `ON DELETE CASCADE` evita falha de ordem ao trocar os itens.
- **Avisos:** ação (`CHECK` nos valores do domínio), produto, lado e data; o texto é montado
  na tela. "Marcar como visto" apaga as linhas. Os avisos do protótipo (texto livre) não
  são importados.
- `CHECK`: `cliente_tipo` `PJ` ou `PF`; PJ exige razão social; PF exige nome; inscrição
  estadual só em PJ; documento com 11 dígitos em PF e 14 em PJ; cobrança igual à entrega
  exige endereço de cobrança vazio; código de venda até 20 e observação até 500
  caracteres; estado `ativo`, `encerrado` ou `excluido`; desconto com tipo e valor juntos,
  percentual até 100 e, no item, só com preço e em valor não maior que o preço; quantidade
  de 1 a 999; valores e medidas não negativos.
- Fica no domínio: dígito verificador do CPF e do CNPJ, lado obrigatório em peça com lados
  (`DEC-040`), transições de estado, validade não anterior a hoje ao salvar e "só o dono
  altera". O vendedor dono não muda (`updatable = false`).
- Precisão: dinheiro em `numeric(12,2)`, IPI em `numeric(6,2)`, cubagem em
  `numeric(12,6)`, pesos em `numeric(12,4)`. Nenhum total gravado (`DEC-037`).
- Índices: `(vendedor_id, estado)` (painel do vendedor) e `emitido_em` (consulta do
  admin), além dos de chave estrangeira.

#### `engajamento` (`DEC-049`)

```text
engajamento.carrinho       id, visitante, vendedor_sessao_id?, estado, observacao,
                           criado_em, ultima_atividade_em,
                           finalizado_em?, vendedor_recebeu_id?, forma?, versao
engajamento.carrinho_item  carrinho_id → carrinho, posicao, produto_id, lado?, quantidade
                           chave (carrinho_id, posicao);
                           único (carrinho_id, produto_id, lado) com NULLS NOT DISTINCT
engajamento.evento         id, ocorrido_em, visitante, sessao, vendedor_sessao_id?, tipo,
                           produto_id?, carrinho_id? → carrinho, dados jsonb?
```

- **Carrinho:** estado gravado `ativo`, `finalizado` ou `esvaziado`; não finalizado é
  calculado na leitura (ativo com a última atividade há mais de 24 horas, `DEC-033`), e a
  data do desfecho dele é a última atividade + 24 horas. Guarda o vendedor da sessão
  ("Direto" quando vazio) e o que recebeu o pedido. Forma `vendedor_sessao`, `rodizio`,
  `escolha` ou `empresa` (sem vendedor ativo, o pedido vai ao WhatsApp da empresa, sem
  vendedor que recebeu).
- **Itens do carrinho:** um por produto e lado (as quantidades somam até 999); a posição
  mantém a ordem da lista.
- **Evento:** colunas fixas para o que as métricas filtram; o restante (botão do WhatsApp,
  termo buscado e número de resultados, quantidade, lado, forma, número de itens) vai em
  `dados jsonb`, o único `jsonb` do sistema, porque cada tipo tem dados próprios e nenhuma
  métrica filtra por eles. O adaptador só faz `INSERT` (`RN-08`).
- `CHECK`: estado; forma; finalizado exige `finalizado_em` e forma; tipo nos 7 de
  `RN-08`; quantidade de 1 a 999; observação até 500 caracteres.
- **Métricas:** consultas SQL diretas nessas tabelas, sem tabela própria nem resumo
  pré-calculado. Índices: evento por `ocorrido_em` e por `(vendedor_sessao_id,
  ocorrido_em)`; carrinho por `(estado, finalizado_em)`, `(estado, ultima_atividade_em)` e
  `(visitante, criado_em)` (lista atual do visitante). Se um dia ficar lento, o resumo
  entra sem mudar as tabelas.
- `visitante` e `sessao` em `text`; retenção dos eventos e carrinhos na etapa 5
  (`PEND-025`).

#### `contas` (`DEC-050`)

```text
contas.conta   id, usuario, papel, vendedor_id?, bloqueada, senha_hash,
               criado_em, atualizado_em, versao
               único lower(usuario); único vendedor_id (vazios não contam)
```

- **Usuário** único sem diferença de maiúsculas (`Admin` e `admin` são a mesma conta).
- `CHECK`: papel `administrador` ou `vendedor`; papel vendedor exige `vendedor_id`.
  `vendedor_id` sem chave estrangeira para o `atendimento` (`DEC-040`); vários
  administradores podem ficar sem vendedor.
- **Último administrador:** bloquear ou trocar o papel de um administrador trava antes as
  linhas dos administradores não bloqueados (`SELECT ... FOR UPDATE`) e só então confere
  que sobra ao menos um, para dois bloqueios simultâneos não deixarem a MK sem nenhum.
- **Etapa 5:** algoritmo do hash, troca no primeiro acesso, limite de tentativas,
  armazenamento das sessões e o corte imediato na desativação do vendedor, com as tabelas
  que precisarem.

### Migrações (Flyway, `DEC-051`)

- O Flyway é dono do schema; o Hibernate só confere (`spring.jpa.hibernate.ddl-auto:
  validate`, `spring.jpa.open-in-view: false`). Dependências `spring-boot-starter-flyway` e
  `flyway-database-postgresql` (skill `spring-boot`, `references/data.md`).
- **Uma pasta por módulo, numeração única e um histórico só:**
  `db/migration/catalogo/V1__tabelas.sql`, `db/migration/orcamento/V4__tabelas.sql` etc.,
  todas em `spring.flyway.locations`. A versão `V<n>` é única entre todas as pastas; duas
  migrações com a mesma versão são recusadas na subida e no teste, e a que ainda não foi
  publicada é renomeada.
- `spring.flyway.schemas` lista os cinco schemas de `DEC-045`, e o histórico fica no
  `public` (`spring.flyway.default-schema=public`), fora de qualquer módulo. Fora o
  histórico, o `public` fica vazio: tabela criada ali por esquecimento é barrada pelo
  `validate`.
- **Dados de referência por migração:** categorias, montadoras e modelos (de
  `frontend/src/content/categorias.ts` e `montadoras.ts`), com os UUIDs fixos escritos na
  própria migração. Sem tela no admin (`03-domain-model.md`), incluir uma montadora nova é
  uma migração nova.
- Regras da skill `conventions`: nunca editar uma migração aplicada; mudança de entidade e
  migração no mesmo commit; coluna `NOT NULL` nova com `DEFAULT` ou preenchimento;
  `clean` desligado fora dos testes.
- Teste com Testcontainers e PostgreSQL (skill `testing-patterns`): aplica todas as
  migrações, confere que nenhuma ficou pendente e sobe o contexto com o `validate`.

### Importação (`DEC-052`)

- **O que entra:**
  - produtos da exportação de `DEC-028` (ativos e inativos); fotos e artes de
    `dados/fotos/`, `/img/produtos/` e `/img/promocoes/` sobem para o R2 com chaves novas
    (`DEC-042`); categoria, montadora ou modelo inexistente nas migrações é erro;
  - os 8 vendedores de `03-domain-model.md` (`DEC-022`), com as fotos existentes, e a fila
    na ordem inicial de `03`, por um `vendedores.json` gerado de
    `frontend/src/content/vendedores.ts` (os vendedores não estão na exportação);
  - os orçamentos exportados dos navegadores dos vendedores (`USO-10`).
- **O que não entra:** eventos e carrinhos (ficam no navegador de cada visitante; as
  métricas começam do zero na virada), avisos dos orçamentos (`DEC-048`), produtos do teste
  no navegador (`DEC-029`) e contas (o protótipo só tem a senha do admin; criação das
  contas na etapa 5).
- **Como roda:** comando do próprio backend (`ApplicationRunner` ligado por propriedade,
  apontando para a pasta da importação), pelos casos de uso e pelo domínio, com as mesmas
  validações do sistema:
  1. lê e valida tudo; com qualquer erro, gera o relatório e não grava nada;
  2. envia as fotos ao R2;
  3. grava tudo numa transação só;
  4. ajusta a sequência `orcamento.numero_seq`.
  Fotos enviadas numa importação que falhou no passo 3 são apagadas pela limpeza diária
  (`10-architecture.md`).
- **Modo de teste:** valida e relata sem gravar nem enviar fotos; roda com as exportações
  de antes da virada para achar problemas cedo.
- **Execução única:** só roda com as tabelas dos módulos vazias (fora os dados de
  referência das migrações). Para refazer, limpar os schemas (`DEC-045`).
- **Número dos orçamentos importados (`DEC-053`):** no protótipo, o número é sequencial em
  cada navegador, então dois vendedores podem ter o mesmo. A importação renumera todos pela
  data de emissão e guarda o número antigo em `numero_prototipo`; o painel mostra os dois
  (ex.: "ORC-0012 (antes ORC-0003)"), e a busca acha pelos dois. A sequência continua
  depois do maior número dado.
- **Links do protótipo (`DEC-053`):** o link enviado no protótipo leva o orçamento
  codificado, com o identificador do protótipo (10 caracteres). A importação guarda esse
  identificador em `id_prototipo`. A página `/orcamento` reconhece o formato antigo (o
  `decodificarLink` atual), pede à API o orçamento com aquele `id_prototipo` e redireciona
  para o link novo; sem correspondente (não exportado ou excluído), mostra o link inválido
  (RF-59). Esse suporte pode sair depois que todos os importados vencerem.

### Fica para depois

- Detalhes da exportação (formato final do arquivo dos orçamentos, como os arquivos de
  `dados/fotos/` chegam à importação): decididos ao fazer a exportação (`USO-10`). Como o
  JSON é nosso nos dois lados, o formato se ajusta ao que a importação precisar.
- Etapa 4 (`07-api-contract.md`): a consulta do orçamento pelo `id_prototipo`.
- Etapa 5 (`12-security.md`): formato do identificador público, credenciais e sessões das
  contas e retenção de atribuições, eventos e carrinhos (`PEND-025`).
- Etapa 6 (`13-infrastructure.md`): versão e container do PostgreSQL, backup do banco e
  do R2, conta e domínio do R2.
