/*
 * Validação do produto recebido pela API. Espelha `Produto` de frontend/src/content/tipos.ts e
 * monta um objeto limpo (campos desconhecidos são descartados). Devolve o produto ou o erro.
 */

export type Lado = 'LD' | 'LE';
export interface Aplicacao { montadora: string; modelo?: string; anoInicio?: number; anoFim?: number }
export interface Variante { lado: Lado; codigo?: string; codigosOriginais?: string[] }
export interface Promocao { preco: number; precoOriginal?: number; inicio?: string; fim?: string }
export interface Produto {
  slug: string;
  nome: string;
  categoria: string;
  codigo?: string;
  codigosOriginais?: string[];
  variantes?: Variante[];
  marca?: string;
  descricao?: string;
  aplicacoes: Aplicacao[];
  promocao?: Promocao;
  artePromocao?: string;
  imagem?: string;
  destaque?: boolean;
  ativo: boolean;
  exemplo?: boolean;
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
/** Fotos do site (recortes do catálogo) ou enviadas pelo admin. */
const IMAGEM = /^(\/img\/produtos\/[A-Za-z0-9._-]+\.(png|jpe?g|webp)|\/api\/fotos\/[a-f0-9]{32}\.(webp|jpg|png))$/;
const ARTE = /^\/img\/promocoes\/[A-Za-z0-9._-]+\.(png|jpe?g|webp)$/;

class Invalido extends Error {}
const falhar = (m: string): never => {
  throw new Invalido(m);
};

const obj = (v: unknown, campo: string) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : falhar(`${campo} inválido`));

function texto(v: unknown, campo: string, max: number, obrigatorio = false): string | undefined {
  if (v === undefined || v === null || v === '') return obrigatorio ? falhar(`${campo} obrigatório`) : undefined;
  if (typeof v !== 'string') return falhar(`${campo} inválido`);
  const t = v.trim();
  if (!t) return obrigatorio ? falhar(`${campo} obrigatório`) : undefined;
  if (t.length > max) return falhar(`${campo} longo demais`);
  return t;
}

function slug(v: unknown, campo: string, obrigatorio = true) {
  const s = texto(v, campo, 160, obrigatorio);
  if (s !== undefined && !SLUG.test(s)) falhar(`${campo} inválido`);
  return s;
}

function lista<T>(v: unknown, campo: string, max: number, item: (x: unknown) => T): T[] | undefined {
  if (v === undefined || v === null) return undefined;
  if (!Array.isArray(v) || v.length > max) return falhar(`${campo} inválido`);
  return v.map(item);
}

const codigos = (v: unknown, campo: string) => {
  const l = lista(v, campo, 50, x => texto(x, campo, 60, true) as string);
  return l?.length ? l : undefined;
};

function ano(v: unknown, campo: string) {
  if (v === undefined || v === null) return undefined;
  return Number.isInteger(v) && (v as number) >= 1950 && (v as number) <= 2100 ? (v as number) : falhar(`${campo} inválido`);
}

function valor(v: unknown, campo: string, obrigatorio: boolean) {
  if (v === undefined || v === null) return obrigatorio ? falhar(`${campo} obrigatório`) : undefined;
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 10_000_000 ? Math.round(v * 100) / 100 : falhar(`${campo} inválido`);
}

function data(v: unknown, campo: string) {
  const d = texto(v, campo, 10);
  if (d !== undefined && !DATA.test(d)) falhar(`${campo} inválido`);
  return d;
}

function bool(v: unknown, campo: string) {
  if (v === undefined || v === null) return undefined;
  return typeof v === 'boolean' ? v : falhar(`${campo} inválido`);
}

function padrao(v: unknown, campo: string, re: RegExp) {
  const t = texto(v, campo, 300);
  if (t !== undefined && !re.test(t)) falhar(`${campo} inválido`);
  return t;
}

/** Remove chaves com valor `undefined`, para o JSON gravado ficar igual ao dos dados do site. */
function limpo<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

export function validarProduto(bruto: unknown): Produto | string {
  try {
    const o = obj(bruto, 'produto');
    const promo = o.promocao === undefined || o.promocao === null ? undefined : obj(o.promocao, 'promoção');
    const ativo = bool(o.ativo, 'ativo');
    if (ativo === undefined) falhar('ativo obrigatório');
    return limpo<Produto>({
      slug: slug(o.slug, 'slug') as string,
      nome: texto(o.nome, 'nome', 200, true) as string,
      categoria: slug(o.categoria, 'categoria') as string,
      codigo: texto(o.codigo, 'código', 60),
      codigosOriginais: codigos(o.codigosOriginais, 'códigos originais'),
      variantes: lista(o.variantes, 'variantes', 2, x => {
        const v = obj(x, 'variante');
        if (v.lado !== 'LD' && v.lado !== 'LE') falhar('lado inválido');
        return limpo<Variante>({ lado: v.lado as Lado, codigo: texto(v.codigo, 'código do lado', 60), codigosOriginais: codigos(v.codigosOriginais, 'códigos originais do lado') });
      }),
      marca: texto(o.marca, 'marca', 80),
      descricao: texto(o.descricao, 'descrição', 5000),
      aplicacoes:
        lista(o.aplicacoes ?? [], 'aplicações', 200, x => {
          const a = obj(x, 'aplicação');
          return limpo<Aplicacao>({ montadora: slug(a.montadora, 'montadora') as string, modelo: slug(a.modelo, 'modelo', false), anoInicio: ano(a.anoInicio, 'ano inicial'), anoFim: ano(a.anoFim, 'ano final') });
        }) ?? [],
      promocao: promo && limpo<Promocao>({ preco: valor(promo.preco, 'preço', true) as number, precoOriginal: valor(promo.precoOriginal, 'preço original', false), inicio: data(promo.inicio, 'início'), fim: data(promo.fim, 'fim') }),
      artePromocao: padrao(o.artePromocao, 'arte da promoção', ARTE),
      imagem: padrao(o.imagem, 'imagem', IMAGEM),
      destaque: bool(o.destaque, 'destaque'),
      ativo: ativo as boolean,
      exemplo: bool(o.exemplo, 'exemplo'),
    });
  } catch (e) {
    if (e instanceof Invalido) return e.message;
    throw e;
  }
}
