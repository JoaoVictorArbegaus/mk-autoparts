# 06 — Critérios de aceite

Critérios do sistema definitivo (`DEC-031`). Onde o protótipo é aceito de outro jeito, a
diferença aparece em **No protótipo**. AC-17 a AC-21 só existem no definitivo.

## AC-01 — Landing

- Dado que o visitante abre `/`, então vê hero, montadoras, categorias, promoções e
  destaques, sobre/envio para o Brasil, clientes, loja e contato, nessa ordem ou na
  aprovada em `frontend/design/direcao-visual.md`.
- Ao clicar numa categoria, o catálogo abre filtrado por ela (`?categoria=<slug>`).
- Ao clicar numa montadora, o catálogo abre filtrado por ela (`?montadora=<slug>`).

## AC-02 — Busca e filtros

- Buscar por um código com hífen ou ponto encontra o produto escrito sem eles, e
  vice-versa.
- Combinar categoria + montadora + modelo + marca + promoção mostra só os produtos que
  atendem a todos.
- Trocar a montadora limpa o modelo selecionado.
- Recarregar a página com a URL filtrada mostra o mesmo resultado.
- Sem resultados, aparecem o estado vazio, "Limpar filtros" e o link de WhatsApp.

## AC-03 — Preço só em promoção

- Produto fora de promoção não mostra preço em card, detalhe, lista, metadado ou mensagem
  do WhatsApp.
- Produto em promoção mostra selo e preço promocional; o preço original riscado só aparece
  se existir no dado.
- "Somente promoções" lista apenas produtos com promoção vigente.
- A lista nunca mostra total.

## AC-04 — Lista de orçamento

- Adicionar o mesmo produto duas vezes soma as quantidades.
- Quantidade fora de 1–999 é corrigida para o limite mais próximo.
- Recarregar a página mantém a lista e a observação.
- Um produto da lista que foi desativado sai dela com aviso.
- "Enviar pelo WhatsApp" abre `https://wa.me/<número>?text=...` com a mensagem de `RN-05`,
  corretamente codificada (acentos e quebras de linha), com a observação só quando
  preenchida.

## AC-05 — Detalhe

- `/produto/<slug>` válido mostra todos os campos de `RF-13` presentes no dado.
- `/produto/inexistente` mostra "produto não encontrado" com link ao catálogo.

## AC-06 — Qualidade

- `npm run build` passa (typecheck, validação de dados, build, pré-renderização).
- Console sem erros nem avisos de hidratação nas rotas principais.
- Sem rolagem lateral em 390 px.
- Screenshots 1440×900 e 390×844 conferidos, inclusive com movimento reduzido.
- No definitivo, também passam os testes do backend (`14-development-guidelines.md`).

## AC-07 — Link de vendedor

- Abrir `/?v=<código válido>` mostra "Atendimento: `<nome>`"; navegar e recarregar sem o
  parâmetro mantém o aviso.
- Abrir depois `/?v=<outro código>` troca o vendedor.
- `?v=inexistente` não mostra aviso e não apaga um vendedor válido já gravado.
- Com vendedor, "Enviar pelo WhatsApp" abre o número do vendedor e a mensagem começa com o
  nome dele.
- Desativar o vendedor tira o aviso dos visitantes dele; reativá-lo devolve o aviso.

## AC-08 — Eventos e carrinhos

- Abrir um produto, adicionar, remover e enviar a lista gera os eventos correspondentes
  com o vendedor da sessão.
- Enviar a lista marca o carrinho como finalizado; alterar a lista depois abre um novo
  carrinho.
- Uma lista com itens não enviada aparece como não finalizada no painel depois de 24 horas
  sem atividade.
- **No protótipo:** a lista não enviada aparece como não finalizada na hora.

## AC-09 — Painel de métricas

- A tela Métricas do admin (`/admin/metricas`) mostra os indicadores de `RN-10`; não
  aparece na navegação pública nem na indexação. Abrir `/painel` leva a `/admin/metricas`.
- Depois de clicar num produto no site, o painel mostra um clique a mais nele.
- Filtrar por um vendedor mostra só os números dele.
- O painel não tem selo de demonstração, links de teste nem "Zerar dados".
- **No protótipo:** a tela mostra o selo de demonstração, e "Zerar dados da demonstração"
  volta os números à base fictícia.

## AC-10 — Atendimento travado e rodízio (`DEC-017`)

- Com `?v=<código>` válido, a lista não mostra a seção de escolha de vendedor, e
  "Solicitar orçamento" abre o WhatsApp desse vendedor, com a mensagem iniciada pelo nome
  dele. Abrir depois o link de outro vendedor troca a atribuição.
- Sem vendedor, com a fila A B C D E F, o primeiro pedido vai para A e a fila vira B C D E
  F A.
- Com a fila A B C D E F, escolher D abre o WhatsApp de D e a fila vira A B C E F D;
  escolher F em seguida leva a A B C E D F.
- Desativar um vendedor no admin tira o nome dele da fila; reativá-lo o põe no fim.
- Sem vendedor, "Escolher um vendedor" mostra foto (ou iniciais) e nome de cada vendedor
  ativo.
- Cada vendedor abre o WhatsApp do próprio número (`03-domain-model.md`).
- Fora do horário comercial (fora de segunda a sexta, 8h às 18h, em Brasília), a lista, a
  seção "Escolher um vendedor" e o `/orcamento` mostram o aviso de resposta indeterminada;
  dentro do horário, o aviso não aparece.
- Em qualquer horário, todos os vendedores ativos recebem pedidos no rodízio e aparecem na
  escolha; o cliente de link segue com o vendedor dele.
- **No protótipo:** a fila vale só no navegador da demonstração.

## AC-11 — Painel do vendedor (`DEC-018`)

- `/vendedor` não aparece na navegação pública nem na indexação e exige login.
- Montar um orçamento com lado e quantidade, informar preços e um desconto, e gerar o link:
  abrir o link em outro aparelho mostra os mesmos itens, preços e desconto, e
  "Atendimento: `<nome do vendedor>`".
- Desconto em valor ou em porcentagem, em item ou no total: o preço antigo aparece
  riscado, o novo logo abaixo e a porcentagem ao lado; o total confere com os preços e
  descontos.
- Um orçamento enviado sem preço aparece com "sob consulta" e sem total.
- No link, o cliente altera a quantidade, adiciona um produto (entra "sob consulta") e usa
  "Responder a `<primeiro nome>`" ou "Falar com `<nome>`", sempre para o vendedor dono do
  link.
- O PDF e o documento editável trazem o logo principal, o vendedor, o cliente, os itens
  com código, lado, quantidade e preço, o desconto, o total e a observação.
- Item sem preço informado aparece como "sob consulta" e não entra no total.
- Nenhum arquivo ou página do orçamento mostra quantidade em estoque.
- Item desativado no catálogo antes de abrir o link sai da lista com aviso.
- O orçamento gerado aparece como ativo no painel. Ao alterar a quantidade ou adicionar um
  produto pelo link, de qualquer aparelho, o painel mostra "Alterado pelo cliente" com o
  que mudou; "Marcar como visto" tira o aviso e "Encerrar" tira o orçamento da lista de
  ativos.
- **No protótipo:** o login é simulado e o link e o aviso só funcionam no mesmo navegador
  (outra aba).

## AC-12 — Sem quantidades públicas (`DEC-019`)

- Na landing e no catálogo, nenhuma marca de veículo, categoria ou bloco mostra número de
  peças, nem o contador de resultados; o botão do filtro no celular diz "Ver resultados".
- O bloco "Sobre" não mostra números de peças, categorias nem montadoras e traz "Desde
  2021", "Envio para todo o Brasil" e "Loja em Lages – SC".
- O HTML pré-renderizado também não traz esses números em texto visível nem em dados
  estruturados.

## AC-13 — Hero com mosaico (`DEC-024`)

- O hero da landing mostra o mosaico de peças como fundo, em toda a área, e não mostra a
  foto do caminhão; a imagem não tem texto, preço, quantidade nem logos.
- O título, o apoio, a busca e os botões ficam legíveis sobre o mosaico no desktop e no
  celular.
- Sem rolagem lateral em 390 px e sem erros de console. Lighthouse no celular conferido
  depois da troca (`RNF-05`).

## AC-14 — Busca por ano (`DEC-026`)

- `/catalogo?montadora=scania&modelo=ntg&ano=2018` mostra o chip "Ano 2018"; as peças com
  o ano cadastrado vêm antes das sem ano, e cada peça sem ano tem o asterisco amarelo com a
  dica.
- O farol Scania Série 5 2011 a 2017 aparece com 2012 e não aparece com 2018.
- `?ano=` sem marca do veículo é ignorado. O bloco "Buscar pelo veículo" da landing leva ao
  catálogo com marca, modelo e ano.

## AC-15 — Compartilhar e QR (`DEC-026`)

- Sem vendedor conectado, nenhuma página pública mostra "Compartilhar com meu link".
- Com o vendedor conectado, o botão do produto e do catálogo gera a página atual com
  `?v=<código>` (troca um `v` anterior e mantém busca e filtros).
- A área do vendedor mostra o link pessoal e o QR; "Baixar imagem" gera um PNG com o nome
  do vendedor; o QR aponta para `/?v=<código>`.

## AC-16 — Vigência da promoção (`DEC-026`)

- Promoção sem datas sempre aparece; com datas, só dentro do período (Brasília), e o dia
  do fim ainda vale. No admin, a situação "Agendada", "Ativa" ou "Encerrada" acompanha as
  datas, e fim antes do início é recusado.

## AC-17 — Carrinho no servidor (`RN-04`, `RN-09`)

- A lista montada numa aba aparece igual em outra aba do mesmo navegador e depois de fechar
  e reabrir o navegador.
- Em outro aparelho, o visitante começa com uma lista vazia.
- O navegador não guarda os itens da lista, só o identificador anônimo do visitante.
- Um carrinho com itens, sem envio, passa a "não finalizado" 24 horas depois da última
  atividade. Se o visitante mexer nele, volta a ativo; se depois enviar, conta só como
  finalizado.
- Um carrinho com menos de 24 horas sem atividade não conta como finalizado nem como não
  finalizado.
- Esvaziar a lista sem enviar não conta como carrinho não finalizado.

## AC-18 — Rodízio compartilhado e cliente do vendedor (`RN-07`, `RN-11`, `RN-12`)

- Com a fila A B C, um visitante num aparelho pede e vai para A; outro visitante, em outro
  aparelho, pede em seguida e vai para B.
- Dois pedidos enviados ao mesmo tempo, sem vendedor, vão para vendedores diferentes.
- O visitante atendido pelo rodízio (ou pela escolha) passa a ver "Atendimento: `<nome>`";
  o pedido seguinte dele vai ao mesmo vendedor, sem a seção de escolha, e a fila não muda.
- Esse visitante, ao abrir o link de outro vendedor, passa ao outro vendedor.
- Sem nenhum vendedor ativo, o pedido abre o WhatsApp da empresa.

## AC-19 — Orçamento entre aparelhos (`RN-13`)

- O orçamento salvo no computador abre no celular do mesmo vendedor, igual.
- Dois vendedores salvando orçamentos novos nunca recebem o mesmo número `ORC-`.
- O link usa o identificador público; trocar esse identificador por outro valor, ou pelo
  número `ORC-`, não abre orçamento nenhum.
- A página do link e o PDF baixado por ela não mostram CPF/CNPJ, inscrição, e-mail,
  telefone, endereços, transportadora nem prazo.
- A alteração que o cliente faz pelo link no celular aparece no painel do vendedor no
  computador e para quem abrir o link em outro aparelho.
- Depois que o vendedor salva o orçamento de novo, o link mostra a versão do vendedor.
- Excluir o link faz o orçamento parar de abrir em todos os aparelhos; um orçamento
  vencido mostra que expirou.
- O link de um orçamento de vendedor desativado abre como link inválido; reativar o
  vendedor faz o link voltar a abrir.

## AC-20 — Contas e papéis (`RN-16`)

- Sem login, `/admin` e `/vendedor` pedem login.
- Um vendedor não abre o admin nem os orçamentos de outro vendedor, nem pelo endereço
  direto.
- O administrador vê os orçamentos de todos os vendedores, em qualquer estado, sem poder
  alterá-los.
- Bloquear ou passar a Vendedor o último administrador ativo é recusado.
- Desativar um vendedor encerra na hora a sessão aberta dele na área do vendedor; reativar
  devolve o acesso.
- Um administrador ligado a um vendedor usa as duas áreas; desativado esse vendedor, mantém
  o admin.

## AC-21 — Métricas reais (`RN-08`, `RN-10`)

- O painel abre com o período "30 dias"; "7 dias", "Mês atual" e um intervalo livre mudam
  os números de acordo, com datas no fuso de Brasília e o último dia incluído.
- A navegação com uma conta da MK conectada não muda os números.
- Na área do vendedor, o painel mostra só os números dele.
