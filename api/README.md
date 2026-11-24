# API do protótipo em uso real (`DEC-028`)

Produtos (com promoções e fotos) salvos para todos e a senha do admin. Orçamentos, vendedores,
rodízio e métricas continuam no navegador. Plano e regras: `docs/planejamento-uso-real.md`.

Node 24 executa o TypeScript direto (`node:http`, `node:sqlite`, `node:crypto`), sem dependências.

## Rodar na máquina

1. `cd frontend && npm run build` (gera `frontend/dist-semente/produtos.json`, a carga inicial).
2. `cd api`, copie `.env.example` para `.env` e preencha `ADMIN_SENHA_INICIAL`.
3. `npm run dev` (API em `http://127.0.0.1:8787`).
4. Noutro terminal: `cd frontend && npm run dev` (http://127.0.0.1:5173) ou `npm run preview`
   (http://127.0.0.1:4173). Os dois encaminham `/api` para a API.
5. Abra `/admin`, entre com `admin` e a senha inicial e crie a senha nova.

No primeiro start a API grava os produtos do build em `dados/mk.sqlite`; depois o banco é a fonte.
Para começar do zero, pare a API e apague `dados/`.

## Comandos

- `npm test`: testes da API.
- `npm run redefinir-senha`: volta a senha do admin para a inicial (troca pedida de novo) e
  encerra as sessões.
- Exportar os produtos: logado no admin, abra `/api/exportar` (JSON para o sistema definitivo).
