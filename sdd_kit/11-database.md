# 11 — Banco de dados

**Fora do escopo do protótipo** (`DEC-001`). Os dados ficam em arquivos TypeScript
(`03-domain-model.md`, `DEC-005`).

O modelo de `03-domain-model.md` já separa categoria, montadora/modelo, produto e
aplicação para facilitar a modelagem relacional do produto definitivo.

## Produto definitivo (etapa 3, em andamento)

A etapa 3 de `docs/PLANO-DE-SKILLS.md` foi pausada para a MK usar o protótipo; retoma
daqui. Base: `03-domain-model.md`, `10-architecture.md` e `DEC-033` a `DEC-039`.

### Decidido

- **Banco:** PostgreSQL (`DEC-039`).
- **Herdado da etapa 2 (`DEC-033`):** transação única no pedido de orçamento e na
  desativação do vendedor; trava de linha na fila do rodízio; bloqueio otimista (versão)
  no carrinho e no orçamento; valores calculados e carrinho "não finalizado" nunca
  gravados; Categoria, Montadora e Evento mapeados direto, sem classe de domínio;
  Métricas por consulta SQL de leitura.

### Proposto, a confirmar na retomada

- **Sem chave estrangeira entre módulos:** cada módulo é dono das próprias tabelas e
  guarda só o identificador do agregado de outro módulo (ex.: o item do orçamento guarda
  o identificador do produto, sem FK para o Catálogo). Produto nunca é apagado, então a
  referência não quebra.
- **Importação pelo formato dos tipos do protótipo:** as duas pontes (`DEC-028` no
  servidor, `DEC-029` no navegador) usam `Produto` de `frontend/src/content/tipos.ts` e
  `Orcamento` de `frontend/src/vendedor/orcamento.ts`; a importação lê um JSON nesse
  formato. Se a ponte em uso for a `DEC-029`, o protótipo precisa de uma exportação no
  navegador (produtos do admin e orçamentos de cada vendedor).

### Falta decidir (ordem sugerida)

1. Qual ponte a MK usou (`DEC-028` ou `DEC-029`) e o formato real da exportação dela.
2. Orçamento e carrinho: tabelas normalizadas ou corpo em `jsonb` com colunas para o que
   é filtrado (vendedor, estado, número, datas).
3. Identificadores internos: UUID gerado na aplicação ou sequência do banco.
4. Um schema do PostgreSQL por módulo ou um schema único.
5. Tabelas de cada módulo, unicidades (slug, código MK entre produtos e lados, código do
   vendedor, usuário, número do orçamento) e índices das métricas.
6. Flyway (migrações por módulo) e `ddl-auto: validate`.
7. Importação: execução única, validação, fotos e continuação da numeração `ORC-`.
