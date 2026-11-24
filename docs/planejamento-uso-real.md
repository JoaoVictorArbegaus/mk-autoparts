# Planejamento — protótipo em uso real (`DEC-028`)

A MK usa o protótipo enquanto o sistema definitivo é desenvolvido. Para isso, **só os
produtos** passam a ficar salvos num servidor, iguais para todos, e **só o admin**
ganha senha. O resto do protótipo continua como está: o sistema definitivo, com
orçamentos no servidor, login de cada vendedor e as demais regras, é outro trabalho,
especificado depois.

**Estado:** API e frontend prontos e testados localmente (`api/README.md`). Publicação na VPS só
depois da assinatura do contrato (`USO-03`, `USO-04`).

## Escopo

| Entra | Fica como está (no navegador ou simulado) |
| --- | --- |
| Produtos no servidor: cadastro, ativar/desativar, promoções e vigência | Orçamentos do vendedor (`localStorage` de cada navegador) |
| Fotos de produto enviadas pelo admin (inclusive colar e arrastar, `DEC-027`) | Login simulado do `/vendedor` |
| Senha do admin, com troca obrigatória no primeiro acesso | Vendedores (no código, `DEC-022`) e a fila do rodízio |
| Exportação dos produtos em JSON e backup diário | Métricas (dados de demonstração) |

## Arquitetura

- **Onde:** a publicação atual na VPS compartilhada da MKS IA
  (`/opt/mksia/sites/mk-autoparts`, `deploy/vps/`), atrás do Nginx central e da
  Cloudflare.
- **Container `api`** no mesmo Compose e rede interna (`mk_autoparts_edge`), sem porta
  no host. O Nginx do site encaminha `/api/` para ele.
- **Código:** pasta `api/` deste repositório, TypeScript executado direto pelo Node 24
  (`node:http`, `node:sqlite`, `node:crypto`), sem dependências.
- **Dados:** volume `dados/` com `mk.sqlite` e `fotos/`.
- **Carga inicial:** no primeiro start, a API grava os produtos de
  `frontend/src/content/produtos.ts` (arquivo `produtos-semente.json`, gerado no build).
  Depois disso, o banco é a fonte; as fotos originais continuam em `/img/produtos/`.

## Banco

| Tabela | Conteúdo |
| --- | --- |
| `produtos` | `slug` (chave), `dados` (o `Produto` de `content/tipos.ts` em JSON), `atualizado_em` |
| `admin` | hash e sal da senha (`scrypt`), `trocar_senha` |
| `sessoes` | hash do token da sessão e validade |

Guardar o produto em JSON mantém a exportação fiel; o sistema definitivo normaliza na
importação.

## API

| Rota | Acesso | Faz |
| --- | --- | --- |
| `GET /api/produtos` | público (ativos) / admin (todos) | lista dos produtos |
| `PUT /api/produtos/<slug>` | admin | cria ou altera (troca de slug pelo campo `slug` do corpo) |
| `POST /api/fotos` | admin | recebe a imagem (WebP, JPEG ou PNG, até 3 MB) e devolve o endereço |
| `GET /api/fotos/<arquivo>` | público | serve a foto (nome aleatório, cache longo) |
| `POST /api/login`, `POST /api/sair`, `GET /api/sessao` | — | sessão do admin |
| `POST /api/senha` | admin | troca a senha |
| `GET /api/exportar` | admin | produtos em JSON, para o sistema definitivo |

## Login do admin

- Usuário `admin` e uma senha só, que a equipe compartilha se quiser.
- **Senha inicial** definida só no servidor (variável `ADMIN_SENHA_INICIAL`, lida no
  primeiro start). Nunca entra no código, nos documentos ou nos commits: o repositório
  é público.
- **Troca obrigatória no primeiro acesso**, sem regra de tamanho ou caracteres; só não
  pode ser vazia nem igual à inicial.
- Só o hash fica gravado (`scrypt`, sal aleatório).
- Sessão por cookie `HttpOnly`, `Secure`, `SameSite=Strict`, válida por 30 dias;
  "Sair" encerra no servidor.
- 5 senhas erradas seguidas do mesmo endereço travam novas tentativas por 15 minutos.
- **Esqueceu a senha:** o responsável roda `node api/src/redefinir-senha.ts` no
  container, que volta para a inicial e exige a troca de novo.

## Mudanças no frontend

1. **Catálogo, produto e landing:** `content/catalogo.ts` vira um repositório em
   memória que começa com os produtos do build (pré-renderização e hidratação iguais)
   e é atualizado por `/api/produtos` ao abrir o site. Produto novo, sem página
   pré-renderizada, abre pelo `404.html` e é montado pelo navegador.
2. **Admin (`src/admin/`):** login real, tela "Criar sua senha", salvar, ativar,
   promoções e fotos gravam na API. Sai o selo "demonstração" das telas de produtos e
   promoções; vendedores e métricas continuam de demonstração.
3. **Sem conexão ou erro:** aviso claro no admin; nada é dado como salvo sem resposta
   da API.

## Segurança

- Escrita só com sessão de admin, conferida na API; corpo JSON obrigatório e origem
  conferida (contra CSRF, junto com `SameSite=Strict`).
- Limites de tamanho de corpo, validação do produto (tipos, slug, endereços de imagem
  só `/img/` ou `/api/fotos/`) e das fotos (tipo pelo conteúdo do arquivo).
- Container da API sem privilégios, sistema de arquivos só leitura, exceto o volume
  `dados/`.
- `noindex` mantido; `/api/` sem cache da Cloudflare, exceto as fotos.

## Exportação e backup

- `GET /api/exportar` devolve os produtos em JSON para o sistema definitivo.
- Backup diário de `dados/` (timer do systemd, como os de `deploy/vps/systemd/`),
  com 14 dias de retenção.

## Validação

- `npm run build` e `npm test` em `frontend/`; testes da API (`api/`).
- Dois navegadores: produto salvo num aparece no outro; foto colada aparece para todos;
  sem login a API recusa escrita; senha inicial obriga a troca; 5 erros travam.
- Backup restaurado localmente antes da publicação.
