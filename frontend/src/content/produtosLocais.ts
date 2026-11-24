/*
 * Produtos salvos pelo admin NESTE NAVEGADOR (adaptação de teste antes do contrato): a lista inteira
 * fica no localStorage e vale para o site, a lista de orçamento e a área do vendedor só aqui. Outro
 * navegador ou aparelho continua vendo os produtos originais. Fotos ficam embutidas (data URL).
 */
import { concluirCarga, definirProdutos, type Produto } from './catalogo';

export const CHAVE_PRODUTOS_LOCAIS = 'mk-produtos-locais-v1';

export function lerProdutosLocais(): Produto[] | null {
  try {
    const bruto = localStorage.getItem(CHAVE_PRODUTOS_LOCAIS);
    if (!bruto) return null;
    const lista = JSON.parse(bruto) as unknown;
    return Array.isArray(lista) && lista.every(p => p && typeof p === 'object' && typeof (p as Produto).slug === 'string' && typeof (p as Produto).nome === 'string')
      ? (lista as Produto[])
      : null;
  } catch {
    return null;
  }
}

/** Grava a lista. Devolve false quando o navegador não deixa (espaço cheio ou modo privado). */
export function gravarProdutosLocais(lista: Produto[]): boolean {
  try {
    localStorage.setItem(CHAVE_PRODUTOS_LOCAIS, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}

/** Volta aos produtos originais neste navegador. */
export function apagarProdutosLocais() {
  try {
    localStorage.removeItem(CHAVE_PRODUTOS_LOCAIS);
  } catch {
    /* indisponível */
  }
}

/** Aplica os produtos deste navegador ao site (depois da hidratação). */
export function aplicarProdutosLocais() {
  const lista = lerProdutosLocais();
  if (lista) definirProdutos(lista);
  concluirCarga();
}
