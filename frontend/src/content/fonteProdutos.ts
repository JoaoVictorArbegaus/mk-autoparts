/*
 * Produtos do servidor (DEC-028): ao abrir o site, troca os produtos do build pelos da API. Sem API
 * (desenvolvimento só com `npm run dev`, ou falha de rede) o site segue com os produtos do build.
 */
import { concluirCarga, definirProdutos, type Produto } from './catalogo';

export async function carregarProdutosDoServidor() {
  try {
    const r = await fetch('/api/produtos', { cache: 'no-store', credentials: 'same-origin' });
    if (!r.ok) return;
    const dados = (await r.json()) as { produtos?: unknown };
    if (Array.isArray(dados.produtos)) definirProdutos(dados.produtos as Produto[]);
  } catch {
    /* sem API: produtos do build */
  } finally {
    concluirCarga();
  }
}
