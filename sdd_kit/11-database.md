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
- **Importação pelo formato dos tipos do protótipo:** a ponte publicada é a `DEC-028`
  (release `2956e1c07621`): os produtos vêm de `GET /api/exportar` (`Produto` de
  `frontend/src/content/tipos.ts`). Os orçamentos continuam no navegador de cada vendedor
  (`Orcamento` de `frontend/src/vendedor/orcamento.ts`, chave `mk-orcamentos-v1`): o
  protótipo precisa de uma exportação no navegador antes da importação.

### Falta decidir (ordem sugerida)

1. Formato real da exportação de produtos da `DEC-028` e como exportar os orçamentos dos
   navegadores dos vendedores.
2. Orçamento e carrinho: tabelas normalizadas ou corpo em `jsonb` com colunas para o que
   é filtrado (vendedor, estado, número, datas).
3. Identificadores internos: UUID gerado na aplicação ou sequência do banco.
4. Um schema do PostgreSQL por módulo ou um schema único.
5. Tabelas de cada módulo, unicidades (slug, código MK entre produtos e lados, código do
   vendedor, usuário, número do orçamento) e índices das métricas.
6. Flyway (migrações por módulo) e `ddl-auto: validate`.
7. Importação: execução única, validação, fotos e continuação da numeração `ORC-`.
