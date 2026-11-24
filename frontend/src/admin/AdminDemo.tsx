/*
 * Estado do admin de DEMONSTRAÇÃO (DEC-015): login simulado. Adaptação de teste antes do contrato:
 * os produtos (com promoções e fotos) ficam salvos NESTE NAVEGADOR (`content/produtosLocais.ts`) e
 * valem para o site, a lista de orçamento e a área do vendedor só aqui. Vendedores seguem em memória:
 * recarregar a página volta ao original.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { produtos as produtosOriginais } from '../content/produtos';
import { vendedores as vendedoresOriginais, WHATSAPP_EMPRESA, type Vendedor } from '../content/vendedores';
import type { Produto } from '../content/tipos';
import { definirProdutos } from '../content/catalogo';
import { gravarProdutosLocais, lerProdutosLocais } from '../content/produtosLocais';
import { admin } from '../content/admin';
import { fotoEmbutida } from './foto';

const CHAVE_SESSAO = 'mk-admin-demo';

type Aviso = { id: number; texto: string; erro?: boolean };

type Ctx = {
  logado: boolean | null;
  usuario: string;
  entrar: (usuario: string) => void;
  sair: () => void;
  produtos: Produto[];
  salvarProduto: (p: Produto, slugAntigo?: string) => void;
  alternarAtivo: (slug: string) => void;
  /** Prévias das fotos enquanto são preparadas para guardar no navegador. */
  fotos: Record<string, string>;
  definirFoto: (slug: string, url: string) => Promise<void>;
  definirPromocao: (slug: string, promocao: Produto['promocao']) => void;
  vendedores: Vendedor[];
  salvarVendedor: (v: Vendedor) => void;
  alternarVendedor: (codigo: string) => void;
  aviso: Aviso | null;
  avisar: (texto: string, erro?: boolean) => void;
};

const AdminCtx = createContext<Ctx | null>(null);

const clonar = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export function AdminDemoProvider({ children }: { children: ReactNode }) {
  // null = ainda não sabe (pré-renderização e primeiro quadro); a sessão é lida depois da montagem.
  const [logado, setLogado] = useState<boolean | null>(null);
  const [usuario, setUsuario] = useState('');
  const [produtos, setProdutos] = useState<Produto[]>(() => clonar(produtosOriginais));
  const [vendedores, setVendedores] = useState<Vendedor[]>(() => clonar(vendedoresOriginais));
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [fotos, setFotos] = useState<Record<string, string>>({});
  // Lista sempre atual (a foto termina de ser preparada depois do salvar).
  const listaRef = useRef(produtos);

  // Produtos salvos neste navegador, depois da montagem (a pré-renderização usa os originais).
  useEffect(() => {
    const locais = lerProdutosLocais();
    if (locais) {
      listaRef.current = locais;
      setProdutos(locais);
    }
  }, []);

  useEffect(() => {
    try {
      const u = sessionStorage.getItem(CHAVE_SESSAO);
      setUsuario(u ?? '');
      setLogado(!!u);
    } catch {
      setLogado(false);
    }
  }, []);

  const avisar = useCallback((texto: string, erro?: boolean) => setAviso({ id: Date.now(), texto, erro }), []);

  /** Aplica a mudança, grava no navegador e atualiza o site desta aba. */
  const mudar = useCallback(
    (f: (lista: Produto[]) => Produto[]) => {
      const proxima = f(listaRef.current);
      listaRef.current = proxima;
      setProdutos(proxima);
      definirProdutos(proxima);
      if (!gravarProdutosLocais(proxima)) avisar(admin.semEspaco, true);
    },
    [avisar],
  );

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), 3600);
    return () => window.clearTimeout(t);
  }, [aviso]);

  const valor = useMemo<Ctx>(
    () => ({
      logado,
      usuario,
      entrar: u => {
        const nome = u.trim() || 'admin';
        try {
          sessionStorage.setItem(CHAVE_SESSAO, nome);
        } catch {
          /* modo privado: segue só em memória */
        }
        setUsuario(nome);
        setLogado(true);
      },
      sair: () => {
        try {
          sessionStorage.removeItem(CHAVE_SESSAO);
        } catch {
          /* nada */
        }
        setLogado(false);
        setUsuario('');
      },
      produtos,
      salvarProduto: (p, slugAntigo) =>
        mudar(lista => {
          const i = lista.findIndex(x => x.slug === (slugAntigo ?? p.slug));
          if (i < 0) return [p, ...lista];
          const nova = [...lista];
          nova[i] = p;
          return nova;
        }),
      alternarAtivo: slug => mudar(lista => lista.map(p => (p.slug === slug ? { ...p, ativo: !p.ativo } : p))),
      fotos,
      definirFoto: async (slug, url) => {
        setFotos(f => ({ ...f, [slug]: url }));
        try {
          const embutida = await fotoEmbutida(url);
          mudar(lista => lista.map(p => (p.slug === slug ? { ...p, imagem: embutida } : p)));
        } catch {
          avisar(admin.fotoColar.naoImagem, true);
        }
        setFotos(({ [slug]: _, ...resto }) => resto);
      },
      definirPromocao: (slug, promocao) => mudar(lista => lista.map(p => (p.slug === slug ? { ...p, promocao } : p))),
      vendedores,
      salvarVendedor: v =>
        setVendedores(lista => {
          const i = lista.findIndex(x => x.codigo === v.codigo);
          // Demonstração: nunca um telefone inventado; todos usam o WhatsApp da empresa.
          const seguro = { ...v, whatsapp: WHATSAPP_EMPRESA };
          if (i < 0) return [...lista, seguro];
          const nova = [...lista];
          nova[i] = seguro;
          return nova;
        }),
      alternarVendedor: codigo => setVendedores(lista => lista.map(v => (v.codigo === codigo ? { ...v, ativo: !v.ativo } : v))),
      aviso,
      avisar,
    }),
    [logado, usuario, produtos, mudar, vendedores, fotos, aviso, avisar],
  );

  return <AdminCtx.Provider value={valor}>{children}</AdminCtx.Provider>;
}

export function useAdmin() {
  const c = useContext(AdminCtx);
  if (!c) throw new Error('useAdmin fora do AdminDemoProvider');
  return c;
}

/** Slug a partir do nome (minúsculas, sem acento, hífens). */
export function gerarSlug(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
