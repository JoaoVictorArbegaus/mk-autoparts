# 12 — Segurança

## Protótipo

Sem backend, sem login e sem dados pessoais coletados. Regras que valem:

- Nenhum segredo, token ou credencial no código ou no build.
- Links externos com `rel="noopener"`; mensagens do WhatsApp sempre com
  `encodeURIComponent`.
- Conteúdo dos dados renderizado como texto pelo React; sem
  `dangerouslySetInnerHTML` com dados de produto.
- `localStorage` guarda só a lista, o vendedor atribuído, um identificador anônimo
  de visitante, eventos e carrinhos da demonstração (`03-domain-model.md`); nenhum
  dado pessoal. Dado salvo é validado ao ler e descartado se inválido.
- O código `?v=` só é aceito se existir na lista de vendedores; nunca é exibido
  sem ser o nome cadastrado.
- O painel de métricas fica no admin, atrás do login simulado; ele só mostra dados
  fictícios e do próprio navegador. No produto definitivo, o painel exige
  autenticação real.
- Se o protótipo for publicado num endereço temporário, marcar `noindex` para não
  ser indexado antes do produto definitivo (`13-infrastructure.md`).
- A publicação em `mkautoparts.jksoftware.com.br` é pública e não usa Cloudflare
  Access (`DEC-016`). `/admin` também pode ser aberto por URL direta, mas continua
  identificado como demonstração: o login aceita qualquer valor, nada persiste e
  nenhuma ação altera o catálogo público.
- O virtual host HTTPS da origem aceita somente as faixas oficiais da Cloudflare,
  evitando acesso direto pelo IP da VPS sem restringir os visitantes do hostname.
  A rota HTTP do desafio ACME permanece limitada ao webroot do Certbot.

## Protótipo em uso real (`DEC-028`)

Só a escrita de produtos exige login: senha única do admin (hash `scrypt`), troca
obrigatória da senha inicial (que fica só no servidor), cookie `HttpOnly`/`Secure`/
`SameSite=Strict`, bloqueio por tentativas e validação na API. Detalhes em
`docs/planejamento-uso-real.md`, seção "Segurança".

## Produto definitivo

Definida na etapa 5 de `docs/PLANO-DE-SKILLS.md`, junto com o backend e o painel.

Já decidido:

- **Fotos (`DEC-042`):** só o administrador envia. O backend confere o tipo pela
  assinatura do arquivo (JPEG, PNG ou WebP), nunca pelo nome ou pelo cabeçalho, e recusa
  acima de 10 MB. O arquivo entra pelo bucket privado e só depois vai ao público, com
  chave aleatória. A chave de acesso e o segredo do R2 ficam só em variável de ambiente no
  servidor, nunca no repositório nem no frontend, com permissão só nos dois buckets.
