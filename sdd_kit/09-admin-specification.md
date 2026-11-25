# 09 — Especificação da administração

## Protótipo: admin de demonstração (`DEC-015`)

Só visual: os produtos do site continuam no arquivo de dados (`frontend/src/content/`).

| Rota | Tela |
| --- | --- |
| `/admin` | Login simulado (qualquer usuário e senha) |
| `/admin/produtos` | Lista com busca, filtro por categoria e situação, ativar/desativar, "Novo produto" |
| `/admin/produtos/novo`, `/admin/produtos/editar?slug=` | Formulário: nome, categoria, marca, lados LD/LE com códigos MK e originais, aplicações (marca do veículo, modelo, anos), descrição, foto (prévia local) e situação ativo/inativo |
| `/admin/promocoes` | Produtos em promoção, preço, preço "de", início e fim opcionais com a situação (Agendada, Ativa, Encerrada); adicionar e remover (`DEC-026`) |
| `/admin/vendedores` | Lista, novo vendedor, link `?v=` com copiar, ativar/desativar; WhatsApp do vendedor real (`DEC-022`); fila do rodízio |
| `/admin/metricas` | Painel de métricas (`RN-10`) |

Regras: login com usuário `admin` e senha, com troca obrigatória da senha inicial
(`DEC-028`). Produtos, promoções e fotos gravam no servidor e valem para todos. Vendedores
e Métricas continuam demonstração, com o selo "Demonstração: nada aqui é salvo no site", e
as edições delas ficam na memória da sessão do admin. Sem eventos de rastreio; `noindex`;
sair encerra a sessão no servidor.

Acréscimo para a próxima versão do protótipo: `/admin/vendedores` mostra a fila do
rodízio e o próximo da vez (`RN-11`), com foto ou iniciais de cada vendedor (`RN-12`).

## Painel do vendedor (`DEC-018`)

Área separada da administração do catálogo, só para vendedores, em `/vendedor`. O
administrador principal controla quais contas acessam (`DEC-021`). No protótipo é
simulada e sem persistência.

| Tela | Função |
| --- | --- |
| Login simulado | Escolhe um vendedor; sem senha real |
| Orçamentos | Lista dos orçamentos ativos, aviso "Alterado pelo cliente" com o que mudou, "Marcar como visto" e "Encerrar" (`RN-13`) |
| Novo orçamento | Busca no catálogo, lado, quantidade, observação e cliente opcional (`RN-13`) |
| Preços | Preço unitário por item (ou sem preço) e desconto em valor ou %, por item ou no total, com preço antigo riscado e porcentagem (`RN-13`) |
| Resultado | "Enviar ao cliente" (link), "Copiar link" e "PDF e Word" |
| Documento (`/vendedor/documento`) | Prévia A4 igual ao modelo (`docs/Para-Socio-Orcamento`), "Salvar PDF" (impressão do navegador) e "Baixar Word" (`.docx`); número sequencial ORC-0001 |

Fora do protótipo: login real, histórico de orçamentos, status, métricas pessoais e
permissões (definitivo em `RN-16`, `DEC-031`). O documento segue a identidade de `docs/design/`, com o
logo principal (`DEC-020`), e nunca mostra estoque (`RN-14`).

## Produto definitivo

Para o produto definitivo, já está decidido que as contas têm os papéis Administrador e
Vendedor (`RN-16`). Falta levantar com o cliente (`docs/client-questions.md`) quantos
produtos são, com que frequência mudam e se há importação em massa por planilha
(`PEND-010`). A especificação é escrita na etapa 6 de `docs/PLANO-DE-SKILLS.md`.
