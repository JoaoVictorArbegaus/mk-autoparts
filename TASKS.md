# TASKS.md — Quadro operacional atual

Este arquivo contém somente trabalho ativo ou aguardando execução. Requisitos ficam
em `sdd_kit/`, o estado de continuidade em `SESSION.md`.

## Estado

Fase de protótipo (`DEC-001`), em uso pela MK, com a API mínima de produtos de `DEC-028`.

## Protótipo

| ID | Tarefa | Estado | Para desbloquear |
| --- | --- | --- | --- |
| PROTO-00 | Estrutura do projeto e SDD do protótipo | DONE | — |
| PROTO-01 | Briefing completo e massa de produtos (`produtos.ts`) a partir do PDF | DONE | Revisão do cliente em `PEND-029` (não bloqueia) |
| PROTO-07 | Admin de demonstração (`DEC-015`) | DONE | — |
| PROTO-05 | Roteiro de apresentação. Lighthouse no celular medido (build local no Docker): landing desempenho ~60, LCP 5,3 s; catálogo ~80, LCP 4,8 s; acessibilidade 100, boas práticas 100, CLS 0 nas duas; SEO 66 por causa do `noindex` proposital. Meta de desempenho do `RNF-05` não atingida, aceita no protótipo (o peso restante é React + Motion e as animações da landing) | READY | — |
| PROTO-06 | Placeholders (Sobre nós, Clientes, CEP, feriados, CNPJ no site) e frases das artes ficam no site; **listar todos no documento de apresentação das funcionalidades** da próxima reunião, para a MK responder | BLOCKED | Respostas do cliente (`docs/client-questions.md`) |
| DOC-01 | Documento de funcionalidades na ordem da demonstração e proposta comercial, em `JKsoftware/Documentos/MKautoparts/Proposta/` (PDF e Word, fora do Git; geradores em `Orcamento/_fonte/`) | READY | Revisão do responsável |

## Próxima reunião (`docs/planejamento-proxima-reuniao.md`)

Mudanças pedidas pela MK na primeira apresentação. Regras em `DEC-017` a `DEC-021`.
Tudo continua só frontend e simulado (`DEC-001`). As melhorias M1 a M7 também serão
apresentadas.

| ID | Tarefa | Estado | Para desbloquear |
| --- | --- | --- | --- |
| REU-08 | Selo oficial em todos os pontos: cabeçalho, admin, área do vendedor e documento do orçamento | DONE | — |
| REU-01 | Atendimento travado por link; vale o último link aberto | DONE | — |
| REU-02 | "Solicitar orçamento" com rodízio simulado (fila A B C…, quem atende vai para o fim, `src/orcamento/fila.ts`); fila no admin de demonstração | DONE | — |
| REU-03 | Seção "Escolher um vendedor" na lista (foto ou iniciais); a escolha move o vendedor para o fim da fila. Daniel e Vitor já com foto | DONE | Fotos dos outros em `PEND-034` |
| REU-10 | Login simulado para `/vendedor` (escolher o vendedor, sem senha) | DONE | — |
| REU-04 | Painel do vendedor (`/vendedor`, `src/vendedor/`): orçamento com cliente, itens, lado, quantidade, preço (vazio = sob consulta) e desconto em R$ ou % por item e no total | DONE | — |
| REU-05 | Página `/orcamento` aberta pelo link (orçamento codificado na URL): preço antigo riscado, novo preço e %, total; cliente altera, remove e adiciona; "Solicitar orçamento" e "Falar com <nome>"; link expirado ou excluído avisa | DONE | — |
| REU-06 | Documento do orçamento no modelo novo da MK (`DEC-025`, `docs/pfd-regras/`, fora do Git): campos novos, cálculo decimal igual a `orcamento_modelo.py`, PDF, Word e link. Falta a MK confirmar as decisões fiscais e os textos fixos (`PEND-035`) | BLOCKED | Respostas da MK em `PEND-035` |
| REU-11 | Vendedores reais da MK no protótipo (nomes e WhatsApps de `03-domain-model.md`), base do painel regerada com eles; fotos de Daniel e Vitor ligadas (rosto recortado da arte de perfil), os demais com iniciais | BLOCKED | Fotos dos outros seis em `PEND-034` |
| REU-13 | Aviso fora do horário comercial (segunda a sexta, 8h às 18h, Brasília): feito na lista e na escolha de vendedor (`src/orcamento/horario.ts`, `AvisoHorario`); também no `/orcamento` | DONE | — |
| REU-14 | Painel do vendedor: orçamentos ativos, aviso "Alterado pelo cliente" (mesmo navegador), marcar como visto, encerrar e excluir link | DONE | — |
| REU-15 | Hero com mosaico (`DEC-024`): aplicado e medido no Lighthouse (ver PROTO-05) | DONE | — |
| REU-16 | M1: busca por veículo com ano (catálogo e bloco na landing); sem ano depois, com asterisco | DONE | — |
| REU-19 | M5: promoção com início e fim opcionais (regra no catálogo, admin com situação) | DONE | Regra final em `PEND-004` |
| REU-17 | M3: "Compartilhar com meu link" no produto e no catálogo, com o vendedor logado | DONE | — |
| REU-18 | M4: link pessoal e QR Code na área do vendedor (baixar e imprimir), `uqr` em `DEC-003` | DONE | — |
| REU-20 | PDF arrastável e "Enviar PDF" no documento; "Orçamento pronto" com "PDF e Word" primeiro e "Gerenciar link" (`DEC-027`, `html-to-image` em `DEC-003`) | DONE | Teste do arraste no WhatsApp Web e no WhatsApp do computador pelo responsável |
| REU-21 | "Exportar foto" do produto, para todos no protótipo (`DEC-027`) | DONE | — |
| REU-22 | Colar a foto (Ctrl+V) ou arrastar arquivo no admin, na lista e no cadastro (`DEC-027`) | DONE | — |

## Protótipo em uso real (`DEC-028`, `docs/planejamento-uso-real.md`)

Publicado na release `2956e1c07621`: produtos, promoções e fotos no servidor e senha do
admin. Runbook em `deploy/vps/README.md`.

| ID | Tarefa | Estado | Para desbloquear |
| --- | --- | --- | --- |
| USO-08 | Primeiro acesso ao `/admin` na VPS: entrar com a senha inicial (só em `api.env` no servidor) e criar a senha nova | READY | Responsável |
| USO-09 | Produtos que a MK cadastrou no teste do navegador (`DEC-029`, chave `mk-produtos-locais-v1`): confirmar se existem e, se sim, levá-los ao servidor | BLOCKED | Resposta do responsável |
| USO-10 | Exportar os orçamentos guardados nos navegadores dos vendedores (`mk-orcamentos-v1`) para a importação no definitivo | BLOCKED | Formato da importação (etapa 3, `sdd_kit/11`) |

## Depois da apresentação

- Consolidar as respostas de `docs/client-questions.md` no SDD.
- Escrever o SDD do produto definitivo (vendedores, atribuição, eventos, carrinho
  no servidor, métricas, backend, painel, banco, segurança, LGPD, infraestrutura)
  a partir de `DEC-009`, `DEC-011`, `DEC-015` e das respostas do contratante,
  pelas etapas de `docs/PLANO-DE-SKILLS.md` (etapas 1 e 2 feitas: `DEC-030` a `DEC-038`;
  etapa 3 pausada com `DEC-039`, o que falta em `sdd_kit/11`).

## Regras de manutenção

- Remover itens concluídos depois de integrados.
- Não transformar respostas parciais do cliente em requisito por inferência.
