/*
 * Estado do admin. Protótipo em uso real (DEC-028): login com a senha do admin e produtos,
 * promoções e fotos gravados na API (`/api/`), iguais para todos. Vendedores e a fila continuam de
 * demonstração (DEC-015): cópias em memória, que recarregar a página desfaz.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { produtos as produtosOriginais } from '../content/produtos';
import { definirProdutos } from '../content/catalogo';
import { vendedores as vendedoresOriginais, WHATSAPP_EMPRESA, type Vendedor } from '../content/vendedores';
import type { Produto } from '../content/tipos';
import { admin } from '../content/admin';
import { api, ErroApi } from './api';
import { prepararFoto } from './foto';

type Aviso = { id: number; texto: string; erro?: boolean };

type Ctx = {
  /** null = ainda conferindo a sessão (pré-renderização e primeiro quadro). */
  logado: boolean | null;
  /** Primeiro acesso: a senha inicial precisa ser trocada antes de qualquer coisa. */
  trocarSenha: boolean;
  usuario: string;
  /** Devolve a mensagem de erro, ou null quando entrou. */
  entrar: (usuario: string, senha: string) => Promise<string | null>;
  criarSenha: (nova: string) => Promise<string | null>;
  sair: () => void;
  produtos: Produto[];
  /** Grava na API; com `fotoLocal` (endereço blob:), envia a foto antes. Devolve se salvou. */
  salvarProduto: (p: Produto, slugAntigo?: string, fotoLocal?: string) => Promise<boolean>;
  alternarAtivo: (slug: string) => Promise<boolean>;
  /** Prévias das fotos sendo enviadas (object URL), até o servidor responder. */
  fotos: Record<string, string>;
  definirFoto: (slug: string, url: string) => Promise<boolean>;
  definirPromocao: (slug: string, promocao: Produto['promocao']) => Promise<boolean>;
  vendedores: Vendedor[];
  salvarVendedor: (v: Vendedor) => void;
  alternarVendedor: (codigo: string) => void;
  aviso: Aviso | null;
  avisar: (texto: string, erro?: boolean) => void;
};

const AdminCtx = createContext<Ctx | null>(null);

const clonar = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const mensagem = (e: unknown) => (e instanceof ErroApi ? e.message : admin.erroConexao);

export function AdminDemoProvider({ children }: { children: ReactNode }) {
  const [logado, setLogado] = useState<boolean | null>(null);
  const [trocarSenha, setTrocarSenha] = useState(false);
  const [produtos, setProdutos] = useState<Produto[]>(() => clonar(produtosOriginais));
  const [vendedores, setVendedores] = useState<Vendedor[]>(() => clonar(vendedoresOriginais));
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [fotos, setFotos] = useState<Record<string, string>>({});

  // Lista sempre atual para as gravações em fila (uma de cada vez, na ordem pedida).
  const listaRef = useRef(produtos);
  listaRef.current = produtos;
  const fila = useRef<Promise<unknown>>(Promise.resolve());
  const emFila = <T,>(f: () => Promise<T>) => {
    const r = fila.current.then(f, f);
    fila.current = r.catch(() => undefined);
    return r;
  };

  const avisar = useCallback((texto: string, erro?: boolean) => setAviso({ id: Date.now(), texto, erro }), []);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), aviso.erro ? 6000 : 3600);
    return () => window.clearTimeout(t);
  }, [aviso]);

  const carregarProdutos = useCallback(async () => {
    try {
      const { produtos: lista } = await api<{ produtos: Produto[] }>('GET', '/api/produtos');
      setProdutos(lista);
    } catch (e) {
      avisar(mensagem(e), true);
    }
  }, [avisar]);

  // Sessão guardada no cookie do servidor.
  useEffect(() => {
    api<{ logado: boolean; trocarSenha: boolean }>('GET', '/api/sessao')
      .then(s => {
        setLogado(s.logado);
        setTrocarSenha(s.trocarSenha);
      })
      .catch(() => setLogado(false));
  }, []);

  useEffect(() => {
    if (logado && !trocarSenha) void carregarProdutos();
  }, [logado, trocarSenha, carregarProdutos]);

  /** Troca o produto na lista do admin e no catálogo público desta aba. */
  const aplicar = useCallback((p: Produto, slugAntigo: string) => {
    const lista = [...listaRef.current];
    const i = lista.findIndex(x => x.slug === slugAntigo);
    if (i < 0) lista.unshift(p);
    else lista[i] = p;
    listaRef.current = lista;
    setProdutos(lista);
    definirProdutos(lista);
  }, []);

  const gravar = useCallback(
    async (p: Produto, slugAntigo: string) => {
      try {
        const r = await api<{ produto: Produto }>('PUT', `/api/produtos/${encodeURIComponent(slugAntigo)}`, p);
        aplicar(r.produto, slugAntigo);
        return true;
      } catch (e) {
        avisar(mensagem(e), true);
        if (e instanceof ErroApi && e.status === 401) setLogado(false);
        return false;
      }
    },
    [aplicar, avisar],
  );

  /** Envia a foto (reduzida no navegador) e devolve o endereço gravado no servidor. */
  const enviarFoto = useCallback(
    async (urlLocal: string) => {
      try {
        const arquivo = await prepararFoto(urlLocal);
        const { url } = await api<{ url: string }>('POST', '/api/fotos', arquivo);
        return url;
      } catch (e) {
        avisar(mensagem(e), true);
        return null;
      }
    },
    [avisar],
  );

  const salvarProduto = useCallback(
    (p: Produto, slugAntigo?: string, fotoLocal?: string) =>
      emFila(async () => {
        let produto = p;
        if (fotoLocal) {
          const url = await enviarFoto(fotoLocal);
          if (!url) return false;
          produto = { ...p, imagem: url };
        }
        return gravar(produto, slugAntigo ?? p.slug);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enviarFoto, gravar],
  );

  const alterar = useCallback(
    (slug: string, mudar: (p: Produto) => Produto) =>
      emFila(async () => {
        const atual = listaRef.current.find(p => p.slug === slug);
        return atual ? gravar(mudar(atual), slug) : false;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gravar],
  );

  const definirFoto = useCallback(
    async (slug: string, urlLocal: string) => {
      setFotos(f => ({ ...f, [slug]: urlLocal }));
      const ok = await emFila(async () => {
        const url = await enviarFoto(urlLocal);
        const atual = listaRef.current.find(p => p.slug === slug);
        return url && atual ? gravar({ ...atual, imagem: url }, slug) : false;
      });
      setFotos(({ [slug]: _, ...resto }) => resto);
      return ok;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enviarFoto, gravar],
  );

  const valor = useMemo<Ctx>(
    () => ({
      logado,
      trocarSenha,
      usuario: 'admin',
      entrar: async (usuario, senha) => {
        try {
          const s = await api<{ trocarSenha: boolean }>('POST', '/api/login', { usuario, senha });
          setTrocarSenha(s.trocarSenha);
          setLogado(true);
          return null;
        } catch (e) {
          return mensagem(e);
        }
      },
      criarSenha: async nova => {
        try {
          await api('POST', '/api/senha', { nova });
          setTrocarSenha(false);
          return null;
        } catch (e) {
          if (e instanceof ErroApi && e.status === 401) setLogado(false);
          return mensagem(e);
        }
      },
      sair: () => {
        void api('POST', '/api/sair', {}).catch(() => undefined);
        setLogado(false);
        setTrocarSenha(false);
      },
      produtos,
      salvarProduto,
      alternarAtivo: slug => alterar(slug, p => ({ ...p, ativo: !p.ativo })),
      fotos,
      definirFoto,
      definirPromocao: (slug, promocao) => alterar(slug, p => ({ ...p, promocao })),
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
    [logado, trocarSenha, produtos, salvarProduto, alterar, fotos, definirFoto, vendedores, aviso, avisar],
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
