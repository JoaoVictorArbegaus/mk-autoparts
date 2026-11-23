# Planejamento — protótipo em uso real (`DEC-028`)

A MK pediu para usar o protótipo enquanto o sistema definitivo é desenvolvido. Este
documento planeja a camada mínima para que **produtos e orçamentos fiquem salvos para
todos**, e não em cada navegador. As funcionalidades são as atuais do protótipo; só
muda onde os dados ficam, mais um login simples. Não é o sistema definitivo: regras
de negócio, permissões completas e o restante do SDD definitivo continuam para depois
da confirmação da proposta.

**Estado:** planejado. A implementação começa só depois da confirmação da MK
(contraproposta aceita).

## Objetivo

- O que o admin cadastra (produtos, promoções e fotos) aparece no site para todos e
  continua salvo depois de recarregar.
- Cada vendedor vê os próprios orçamentos em qualquer aparelho, e só os dele.
- O admin e cada vendedor entram com usuário e senha.
- Quando o sistema definitivo estiver pronto, os dados saem do protótipo por
  exportação e entram no sistema novo por importação.

## Escopo

| Entra | Fica como está (no navegador ou simulado) |
| --- | --- |
| Produtos, promoções e fotos no servidor | Cadastro de vendedores (continua no código, `DEC-022`) |
| Orçamentos no servidor, separados por vendedor | Fila do rodízio (`mk-fila-v1`, por navegador) |
| Número do orçamento único para todos (`ORC-0001`…) | Métricas e eventos (dados de demonstração) |
| Link do orçamento curto, pelo identificador | Admin sem acesso aos orçamentos dos vendedores (só no sistema definitivo) |
| Login com senha do admin e de cada vendedor | Telas e funções novas (nada além das atuais) |
| "Alterado pelo cliente" funcionando entre aparelhos | Preferências do vendedor (baixar PDF automaticamente) |
| Exportação completa (JSON) e backup diário | Documento PDF/Word gerado no navegador |

## Arquitetura

- **Onde:** a mesma publicação de hoje, na VPS compartilhada da MKS IA
  (`/opt/mksia/sites/mk-autoparts`, `deploy/vps/`). O site continua atrás do Nginx
  central e do proxy da Cloudflare.
- **Novo container `api`** no mesmo projeto Compose e na mesma rede interna
  (`mk_autoparts_edge`), sem porta publicada no host. O Nginx do site encaminha
  `/api/` para ele; fotos enviadas são servidas pelo Nginx em `/fotos/`.
- **Banco:** SQLite num volume (um arquivo), suficiente para 8 vendedores e alguns
  milhares de produtos; backup e exportação simples. PostgreSQL só se o sistema
  definitivo for usá-lo e a migração direta compensar (decidir antes de começar).
- **Código:** pasta `api/` neste repositório, em TypeScript, preferindo os módulos do
  próprio Node (`node:http`, `node:sqlite`) para não somar dependências. Qualquer
  dependência nova é registrada em `DEC-003`.
- **Fotos:** o navegador reduz a imagem (WebP, mesma medida das fotos atuais) antes
  de enviar; a API grava o arquivo no volume `fotos/` e o caminho no produto.

## Dados

| Tabela | Conteúdo |
| --- | --- |
| `produtos` | `slug`, `ativo`, `dados` (o `Produto` de `content/tipos.ts` em JSON, incluindo promoção e vigência), `atualizado_em` |
| `orcamentos` | `id` (aleatório, 128 bits), `numero` (`ORC-0001`, sequência única), `vendedor` (código de `DEC-022`), `dados` (o `Orcamento` de `vendedor/orcamento.ts` em JSON), `alteracoes`, `criado_em`, `atualizado_em`, `excluido_em` |

- **Carga inicial:** no primeiro start, a API importa os 107 produtos de
  `content/produtos.ts` e as fotos atuais. Depois disso, o banco passa a ser a fonte.
- **Orçamentos já salvos nos navegadores:** o painel do vendedor oferece enviar ao
  servidor os orçamentos que encontrar no `localStorage` (`mk-orcamentos-v1`), uma vez.
- Guardar `dados` em JSON mantém o protótipo simples e a exportação fiel; o sistema
  definitivo normaliza as tabelas na importação.

## Mudanças no frontend

1. **Catálogo e produto:** leem `/api/produtos` no carregamento. A landing continua
   pré-renderizada; as páginas de produto continuam pré-renderizadas a partir da
   carga inicial e atualizam com os dados da API. Produto novo abre pela rota do
   cliente (fallback do Nginx), já que o site é `noindex`.
2. **Admin (`src/admin/`):** salvar, ativar/desativar, promoção e troca de foto
   (inclusive colar e arrastar, `DEC-027`) gravam na API. Sai o aviso "só
   demonstração" dessas telas.
3. **Vendedor (`src/vendedor/armazem.ts`):** `lerOrcamentos`, `salvarOrcamento`,
   `atualizarOrcamento`, `registrarAlteracao` e `proximoNumero` passam a usar a API,
   filtrando pelo vendedor da sessão.
4. **Link do orçamento:** `/orcamento?id=<id>` no lugar do orçamento codificado na
   URL. Links antigos (`?o=`) continuam abrindo. As alterações do cliente gravam no
   servidor e aparecem para o vendedor.
5. **Sem conexão:** mensagem clara e nada é perdido em silêncio (o vendedor vê que
   não salvou).

## Login

- **Usuários:** `admin` e um por vendedor, com o primeiro nome em minúsculas e sem
  acento, igual ao código de `DEC-022`: `daniel`, `luiz`, `marcelo`, `marcelos`,
  `mauricio`, `silvio`, `taine`, `vitor`.
- **Senha inicial:** a mesma para todos, definida **só no servidor** (variável de
  ambiente na VPS, lida na carga inicial). Nunca entra no código, nos documentos ou
  nos commits: o repositório é público.
- **Troca obrigatória no primeiro acesso:** depois de entrar com a senha inicial, a
  pessoa só segue depois de escolher a própria senha. Sem regra de tamanho ou de
  caracteres; só não pode ser vazia nem igual à inicial.
- **Armazenamento:** só o hash (`scrypt` de `node:crypto`, com sal por usuário).
- **Sessão:** cookie `HttpOnly`, `Secure`, `SameSite=Strict`, válida por 30 dias;
  "Sair" encerra no servidor.
- **Tentativas:** 5 erros seguidos travam aquele login por 15 minutos.
- **Permissões, conferidas na API:** o admin grava produtos, promoções e fotos; cada
  vendedor lê e altera só os próprios orçamentos. Ler o catálogo e abrir o link do
  cliente (`/orcamento?id=`) não exigem login.
- **Esqueceu a senha:** o responsável volta a senha daquele usuário para a inicial
  por um comando na VPS; a troca obrigatória vale de novo.
- **Telas:** o login do `/admin` já tem usuário e senha; o do `/vendedor` passa de
  "escolher o vendedor" para usuário e senha. Nova tela "Criar sua senha".

## Exportação e backup

- `GET /api/exportar`: JSON com produtos, orçamentos e a lista de fotos, no formato
  documentado aqui, para a importação no sistema definitivo.
- Backup diário do arquivo SQLite e da pasta de fotos (timer do systemd, como os
  demais de `deploy/vps/systemd/`), com retenção de 14 dias.

## Segurança e riscos

O site é público (`DEC-016`). O login acima protege a escrita de produtos e os
orçamentos, que guardam dados pessoais dos clientes (nome, CPF/CNPJ, telefone,
e-mail e endereço; LGPD). Enquanto alguém não trocar a senha inicial, aquele login
fica tão fraco quanto ela: por isso a troca é obrigatória e a senha inicial nunca
fica pública. Também entram:

- Identificador do orçamento aleatório (o link não permite adivinhar outros).
- A página `/orcamento` do cliente recebe só o que o link já mostra hoje (sem
  CPF/CNPJ, endereço e demais dados do quadro do cliente).
- Limite de requisições e de tamanho na API; fotos só em formato de imagem.
- `noindex` mantido; `/api/` fora do cache da Cloudflare.


## Etapas e estimativa

| ID | Etapa | Estimativa |
| --- | --- | --- |
| USO-01 | API, banco SQLite, carga inicial e container no Compose (`deploy/vps/`) | 1 dia |
| USO-06 | Login do admin e dos vendedores, troca obrigatória, sessão e permissões na API | 3 a 4 horas |
| USO-02 | Produtos, promoções e fotos pela API (catálogo, produto e admin) | 1,5 dia |
| USO-03 | Orçamentos por vendedor na API, número único, link por `id`, alterações do cliente | 1 dia |
| USO-04 | Exportação JSON, backup diário e envio dos orçamentos já salvos nos navegadores | 0,5 dia |
| USO-05 | Validação (build, testes, Etapa 4 do agente nas telas afetadas), publicação e smoke na VPS | 0,5 a 1 dia |

Total: cerca de 5 a 5,5 dias de trabalho.

## Validação

- `npm run build` e `npm test` em `frontend/`; testes da API (gravar, ler, exportar).
- Fluxo em dois navegadores diferentes: produto salvo num aparece no outro;
  orçamento criado num aparelho aparece no outro para o mesmo vendedor; alteração
  do cliente aparece no painel.
- Login: senha inicial obriga a troca; senha errada 5 vezes trava; vendedor não abre
  orçamento de outro nem grava produto; sem sessão, a API recusa escrita.
- Backup restaurado num ambiente local antes da publicação.
