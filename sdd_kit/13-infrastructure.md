# 13 — Infraestrutura

## Protótipo

- Execução local: `npm run dev` ou `npm run build && npm run preview` em
  `frontend/`.
- Container: `frontend/Dockerfile` faz o build e serve `dist/` com Nginx;
  `frontend/docker-compose.yml` publica por padrão somente em
  `127.0.0.1:8084`, com healthcheck e reinício automático.
- A URL pública é informada por `SITE_URL` no build para canonical, Open Graph e
  JSON-LD. Sem valor, permanece o domínio `.invalid` explícito.
- Publicação temporária para a apresentação (opcional, somente com pedido humano):
  proxy reverso com HTTPS, `noindex`, rotas servidas pelos `index.html`
  pré-renderizados e `404.html` como fallback. Por decisão explícita, o protótipo
  publicado é acessível ao público sem autenticação (`DEC-016`). Roteiro em
  `docs/deploy-vps.md`.
- A publicação temporária autorizada usa
  `https://mkautoparts.jksoftware.com.br`, proxy público da Cloudflare e a VPS
  compartilhada da MKS IA. O site fica em `/opt/mksia/sites/mk-autoparts`, num
  projeto Compose e numa rede interna próprios, sem porta publicada no host. O
  Nginx central é o único ponto de entrada; a origem aceita o proxy final somente
  das faixas oficiais da Cloudflare. Artefatos e rollback seguem o pacote versionado
  em `deploy/vps/`.
- Estado atual: release `65e611cc3dd0` publicada, container saudável, certificado
  Let's Encrypt com renovação simulada, DNS proxied e SSL `Strict` limitado ao
  hostname. As demais stacks da VPS permanecem isoladas.

## Protótipo em uso real (`DEC-028`)

Publicado (release `2956e1c07621`). Container `api` (Node 24 por digest, SQLite e fotos
de produto em `dados/`) no mesmo Compose e rede interna do site, sem porta no host; o
Nginx do site encaminha `/api/`, e o Nginx central aceita até 4 MB por requisição (fotos).
Backup diário pelo crontab do usuário `deploy` (`deploy/vps/scripts/backup-dados.sh`,
14 dias). Runbook em `deploy/vps/README.md`; plano em `docs/planejamento-uso-real.md`.

## Produto definitivo

- Três endereços (`DEC-038`): `mkautoparts.com.br` (site), `painel.mkautoparts.com.br`
  (admin) e `vendas.mkautoparts.com.br` (área do vendedor), todos no mesmo nginx, com
  certificado para os três e `/api/` encaminhado ao mesmo backend.
- O endereço do protótipo (`mkautoparts.jksoftware.com.br`) redireciona para os novos,
  para os links e QRs enviados durante o uso real continuarem valendo.
- Registro do domínio e DNS: com o responsável.
- Banco: PostgreSQL (`DEC-039`).
- Fotos: Cloudflare R2 (`DEC-042`), com um bucket privado de entrada e um público servido
  por um domínio próprio do bucket. O nginx do painel aceita até 10 MB no envio de foto
  (no protótipo, o Nginx central aceita 4 MB). Os arquivos do R2 não entram no backup da
  VPS; se precisam de cópia, decide a etapa 6.
- Hospedagem, containers e backup são decididos na etapa 6 de `docs/PLANO-DE-SKILLS.md`,
  junto com a conta da Cloudflare, o domínio público do bucket e as credenciais do R2.

> **Aviso, antes de codificar:** configurar o MCP da Cloudflare para criar e conferir os
> buckets do R2, o domínio público e as credenciais. Pedir ao responsável o acesso à
> conta.
