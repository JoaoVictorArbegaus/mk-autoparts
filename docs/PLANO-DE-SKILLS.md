# Plano de skills — sistema definitivo da MK Autoparts

Preenchido a partir de `Laboratorio-IA/DevSkills/PLANO-DE-SKILLS-DO-PROJETO.md`.
Fontes lidas: `GUIA-DE-USO.md`, `CUIDADOS-AO-ESCOLHER-SKILLS.md`, `CUSTO-E-ATIVACAO.md`,
`Biblioteca/FONTES.md`, `AGENTS.md`, `SESSION.md`, `sdd_kit/10-architecture.md`.

## Projeto

- Fase: saída do protótipo (`DEC-001`) para o sistema definitivo. Agora é só
  planejamento: regras de negócio, domínio, banco, API, arquitetura e segurança.
- Stack escolhida pelo responsável (registrada em `DEC-030`):
  - Backend: Java 21 + Spring Boot 4 (mesma base da KiProdutos).
  - Frontend: manter Vite + React 19 + TypeScript com pré-renderização (fecha `PEND-009`).
  - Banco: a decidir na etapa 3 (PostgreSQL é o candidato natural).
- Requisito de base: o definitivo cumpre **todas** as funcionalidades do protótipo
  (landing, catálogo, produto, lista de orçamento, rodízio, `/vendedor`, documento
  PDF/Word, `/admin`, métricas). O protótipo mostra o comportamento; o definitivo
  decide como fazer de verdade.
- Fonte de verdade: `sdd_kit/` deste repositório. Superpowers grava especificações
  e planos onde mandarmos: sempre em `sdd_kit/` e `TASKS.md`, nunca em pasta própria.

## 1. Skill por função

| Função | Skill | Origem | Ativação | Escopo | Adaptação |
|---|---|---|---|---|---|
| Processo | Superpowers (`brainstorming`, `writing-plans`, `executing-plans`/`subagent-driven-development`, `verification-before-completion`, `finishing-a-development-branch`) | plugin `superpowers@claude-plugins-official` | sempre | local | Gravar em `sdd_kit/`; paradas de aprovação só quando pedidas |
| Arquitetura | `clean-architecture` | `wondelai/skills` | sob demanda | local (cópia) | Nenhuma: a organização sai da etapa 2; a KiProdutos não é modelo (`AGENTS.md`) |
| Domínio | `domain-driven-design` | `rrezartprebreza` | sob demanda | local (cópia) | Nenhuma |
| Banco / JPA | `jpa-patterns` | `piomin` | sob demanda | local (cópia) | Nenhuma |
| Contrato de API | `api-contract-review` + `problem-details-rfc9457` | `decebals` / `rrezartprebreza` | sob demanda | local (cópia) | Decidir versionamento `/v1` em `sdd_kit/07` antes |
| Código backend (fase de código) | `spring-boot`, `testing-patterns` | `piomin` | sob demanda | local (cópia) | Sem Lombok (`DEC-035`), como os modelos |
| Módulos (fase de código) | `spring-modulith` | `rrezartprebreza` | sob demanda | local (cópia) | Só a verificação dos módulos; sem registro de eventos (`DEC-034`) |
| Código frontend (fase de código) | `react-best-practices` + `composition-patterns` | `vercel-labs` | sob demanda | local (cópia) | Ignorar regras só de Next.js (RSC, server actions) |
| Visual | agente `gerador-landing` + skills ligadas (`DEC-002`) | landing-pages | já ativo | junções | Nenhuma; não instalar `frontend-design` |
| Testes (processo) | `test-driven-development` | Superpowers | sempre | local | Nenhuma |
| Revisão | `caveman-review` | caveman | já ativo | user | Nenhuma |
| Resposta a revisão | `receiving-code-review` | Superpowers | sempre | local | Nenhuma |
| Depuração | `systematic-debugging` | Superpowers | sempre | local | Nenhuma |
| Segurança | `spring-security-review` (por pedido), `/security-review` por entrega, `security-audit` no final | `rrezartprebreza` / Claude Code / Cloudflare | manual | local (cópia) | `disable-model-invocation: true` nas cópias; auditar sem `.env` |

## 2. Skill por momento

### Agora: planejamento (sem código)

| Etapa | Skill | Resultado no repositório |
|---|---|---|
| 0. Inventário do protótipo | nenhuma (leitura de `frontend/src/` e `sdd_kit/04`) | Lista de funcionalidades obrigatórias em `sdd_kit/04` |
| 1. Escopo e regras de negócio | `brainstorming` + `domain-driven-design` | `sdd_kit/01`, `02`, `03`, `06`; decisão da stack em `99` |
| 2. Arquitetura | `clean-architecture` (+ avaliar `spring-modulith`) | `sdd_kit/10`, `99` |
| 3. Banco | `jpa-patterns` + `domain-driven-design`; consulta só de leitura, na biblioteca do laboratório, à seção "Relational Database Schema (Flyway)" de `conventions`, a `spring-boot/references/data.md` (Flyway) e a `testing-patterns` (Testcontainers). Não há skill específica de banco no laboratório | `sdd_kit/11` (tabelas, Flyway, importação do JSON de `DEC-028`) |
| 4. Contrato da API | `api-contract-review` + `problem-details-rfc9457` | `sdd_kit/07` |
| 5. Segurança e LGPD | `spring-security-review` (modo revisão do desenho) | `sdd_kit/12` |
| 6. Administração e infraestrutura | `brainstorming` | `sdd_kit/09`, `13` |
| 7. Plano de execução | `writing-plans` | `TASKS.md` |

### Depois: implementação

| Momento | Processo | Skill de stack | Revisão |
|---|---|---|---|
| Início de tarefa | `using-git-worktrees` | — | — |
| Implementação | `subagent-driven-development` ou `executing-plans` + `test-driven-development` | `spring-boot`, `jpa-patterns`, `testing-patterns`, `problem-details-rfc9457`; front: `react-best-practices`, `composition-patterns` | `caveman-review` |
| Controller novo ou alterado | — | `api-contract-review` | `caveman-review` |
| Acesso, login, permissões | — | `spring-security-review` | `/security-review` |
| Entrega | `verification-before-completion`, `finishing-a-development-branch` | — | `caveman-review` |
| Regra de negócio nova | `brainstorming` → `writing-plans` → TDD | `domain-driven-design` | `caveman-review` |
| Bug | `systematic-debugging` | a da área (ex.: `jpa-patterns` para N+1) | `caveman-review` |
| Correção pequena | nenhuma | só a da área | — |
| Final do projeto | — | — | `security-audit` |

> **Aviso, antes da fase de código:** configurar o MCP da Cloudflare para o R2 das fotos
> (`DEC-042`, `sdd_kit/13-infrastructure.md`). Pedir ao responsável o acesso à conta.

## 3. Descartadas

| Skill | Motivo |
|---|---|
| `hexagonal-architecture` | Duplica `clean-architecture` e impõe pastas |
| `architecture-review` | Duplica a revisão de `clean-architecture` |
| `code-quality`, `review-triage`, `requesting-code-review`, `/code-review` | Duplicam `caveman-review` e `receiving-code-review` |
| `frontend-design` | Duplica o pipeline visual de `DEC-002` |
| `conventions` | Adiada por proibir Lombok; sem conflito desde `DEC-035`. Reavaliar antes da fase de código |

## 4. Contradições resolvidas

| Skill | Regra do projeto | Decisão |
|---|---|---|
| Superpowers | Fonte de verdade é `sdd_kit/` | Adaptar: instruir a gravar lá |
| `brainstorming` | `AGENTS.md` dispensa autorização por subtarefa | Usar a parada de aprovação nas etapas 1 a 6 (decisões de produto) |
| `react-best-practices` | Frontend continua Vite, sem Next | Adaptar: ignorar regras só de Next |
| `spring-boot`, `conventions` | Lombok decidido na etapa 2 | Sem Lombok (`DEC-035`) |
| `api-contract-review` | Contrato próprio em `sdd_kit/07` | Decidir versionamento na etapa 4 |
| `spring-modulith` | Dependência nova exige registro | Entra só para verificar os módulos, registrado em `DEC-034` |
| `clean-architecture` | Casos de uso sem framework | Adaptar: a aplicação usa `@Service` e `@Transactional`; o domínio fica puro (`DEC-033`) |
| `conventions` | Chave primária `identity` (`GenerationType.IDENTITY`) | Adaptar: UUID gerado na aplicação (`DEC-044`); o resto da seção de Flyway vale |

## 5. Custo

- `/context` (linha Skills): não medido, antes nem depois (responsável dispensou).
- Estimativa das 3 skills copiadas (descrições ÷ 4): ~320 tokens por requisição.
- Skills nunca chamadas após 2 semanas (`/skill-doctor`): desativar.

## 6. Instalação

| Data | Skill | Escopo | Ajuste |
|---|---|---|---|
| 2026-11-25 | `clean-architecture`, `domain-driven-design` | local (`.claude/skills/`, ignorado pelo Git) | Nenhum (o guia não pede) |
| 2026-11-25 | `spring-modulith` | local | Mantida pela etapa 2 (`DEC-034`) |
| 2026-11-25 | `jpa-patterns` | local (`.claude/skills/`, ignorado pelo Git) | Nenhum; copiada da biblioteca para a etapa 3 |
