/*
 * API do protótipo em uso real (DEC-028, docs/planejamento-uso-real.md): produtos, fotos de produto
 * e a sessão do admin. Só `node:http`, sem dependências. Atrás do Nginx do site, em /api/.
 */
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { randomBytes } from 'node:crypto';
import { mkdirSync, existsSync, createReadStream } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { listarProdutos, salvarProduto, type Banco } from './banco.ts';
import { validarProduto } from './produto.ts';
import { DURACAO_SESSAO_MS, entrar, sair, sessaoValida, trocaPendente, trocarSenha } from './acesso.ts';

export type Config = {
  db: Banco;
  pastaFotos: string;
  /** false só no desenvolvimento local em http. */
  cookieSeguro: boolean;
};

const COOKIE = 'mk_admin';
const LIMITE_JSON = 256 * 1024;
const LIMITE_FOTO = 3 * 1024 * 1024;
const FOTO = /^\/api\/fotos\/([a-f0-9]{32})\.(webp|jpg|png)$/;
const TIPOS_FOTO = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' } as const;

class ErroHttp extends Error {
  status: number;
  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

function enviarJson(res: ServerResponse, status: number, corpo: unknown, cabecalhos: Record<string, string | string[]> = {}) {
  const texto = JSON.stringify(corpo);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...cabecalhos,
  });
  res.end(texto);
}

function lerCookie(req: IncomingMessage, nome: string) {
  for (const parte of (req.headers.cookie ?? '').split(';')) {
    const [k, ...v] = parte.trim().split('=');
    if (k === nome) return v.join('=');
  }
  return undefined;
}

function cookieSessao(valor: string, maxAgeSeg: number, seguro: boolean) {
  return `${COOKIE}=${valor}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeg}${seguro ? '; Secure' : ''}`;
}

/** Endereço do visitante: a Cloudflare e o Nginx repassam o original. */
function ipDe(req: IncomingMessage) {
  const h = req.headers['cf-connecting-ip'] ?? req.headers['x-real-ip'];
  return (Array.isArray(h) ? h[0] : h) ?? req.socket.remoteAddress ?? '?';
}

async function lerCorpo(req: IncomingMessage, limite: number): Promise<Buffer> {
  const partes: Buffer[] = [];
  let total = 0;
  for await (const p of req) {
    total += (p as Buffer).length;
    if (total > limite) throw new ErroHttp(413, 'Arquivo ou dados grandes demais.');
    partes.push(p as Buffer);
  }
  return Buffer.concat(partes);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  if (!(req.headers['content-type'] ?? '').startsWith('application/json')) throw new ErroHttp(415, 'Envie JSON.');
  try {
    const v = JSON.parse((await lerCorpo(req, LIMITE_JSON)).toString('utf8'));
    if (v && typeof v === 'object' && !Array.isArray(v)) return v;
  } catch (e) {
    if (e instanceof ErroHttp) throw e;
  }
  throw new ErroHttp(400, 'JSON inválido.');
}

/** Tipo da imagem pelo conteúdo, nunca pelo nome ou cabeçalho. */
function tipoImagem(b: Buffer): keyof typeof TIPOS_FOTO | null {
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 8 && b.readUInt32BE(0) === 0x89504e47 && b.readUInt32BE(4) === 0x0d0a1a0a) return 'png';
  return null;
}

/** Pedido de escrita vindo de outro site: recusado (junto com o cookie SameSite=Strict). */
function origemOk(req: IncomingMessage) {
  const origem = req.headers.origin;
  if (!origem) return true;
  try {
    // Atrás de proxy (Nginx do site, Vite no desenvolvimento) vale o host que o navegador usou.
    const fwd = req.headers['x-forwarded-host'];
    return new URL(origem).host === ((Array.isArray(fwd) ? fwd[0] : fwd)?.split(',')[0].trim() || req.headers.host);
  } catch {
    return false;
  }
}

export function criarApp(cfg: Config) {
  const { db } = cfg;
  if (!existsSync(cfg.pastaFotos)) mkdirSync(cfg.pastaFotos, { recursive: true });

  const exigirAdmin = (req: IncomingMessage, liberarTroca = false) => {
    const token = lerCookie(req, COOKIE);
    if (!sessaoValida(db, token)) throw new ErroHttp(401, 'Entre com a senha do admin.');
    if (!liberarTroca && trocaPendente(db)) throw new ErroHttp(403, 'Crie sua senha antes de continuar.');
    return token!;
  };

  async function tratar(req: IncomingMessage, res: ServerResponse) {
    const url = new URL(req.url ?? '/', 'http://local');
    const rota = url.pathname;
    const metodo = req.method ?? 'GET';
    if (metodo !== 'GET' && metodo !== 'HEAD' && !origemOk(req)) throw new ErroHttp(403, 'Origem não permitida.');

    if (rota === '/api/saude' && metodo === 'GET') return enviarJson(res, 200, { ok: true });

    if (rota === '/api/produtos' && metodo === 'GET') {
      const admin = sessaoValida(db, lerCookie(req, COOKIE)) && !trocaPendente(db);
      return enviarJson(res, 200, { produtos: listarProdutos(db, admin) });
    }

    const mProduto = /^\/api\/produtos\/([a-z0-9-]{1,160})$/.exec(rota);
    if (mProduto && metodo === 'PUT') {
      exigirAdmin(req);
      const p = validarProduto(await lerJson(req));
      if (typeof p === 'string') throw new ErroHttp(422, `Produto inválido: ${p}.`);
      const r = salvarProduto(db, mProduto[1], p);
      if (r === 'slug-em-uso') throw new ErroHttp(409, 'Já existe outro produto com este endereço (slug).');
      return enviarJson(res, r === 'criado' ? 201 : 200, { produto: p });
    }

    if (rota === '/api/fotos' && metodo === 'POST') {
      exigirAdmin(req);
      const dados = await lerCorpo(req, LIMITE_FOTO);
      const tipo = tipoImagem(dados);
      if (!tipo) throw new ErroHttp(415, 'Envie uma imagem WebP, JPEG ou PNG.');
      const nome = `${randomBytes(16).toString('hex')}.${tipo}`;
      await writeFile(join(cfg.pastaFotos, nome), dados, { flag: 'wx' });
      return enviarJson(res, 201, { url: `/api/fotos/${nome}` });
    }

    const mFoto = FOTO.exec(rota);
    if (mFoto && (metodo === 'GET' || metodo === 'HEAD')) {
      const arquivo = join(cfg.pastaFotos, `${mFoto[1]}.${mFoto[2]}`);
      if (!existsSync(arquivo)) throw new ErroHttp(404, 'Foto não encontrada.');
      res.writeHead(200, {
        'Content-Type': TIPOS_FOTO[mFoto[2] as keyof typeof TIPOS_FOTO],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'",
      });
      if (metodo === 'HEAD') return res.end();
      createReadStream(arquivo).pipe(res);
      return;
    }

    if (rota === '/api/sessao' && metodo === 'GET') {
      const logado = sessaoValida(db, lerCookie(req, COOKIE));
      return enviarJson(res, 200, { logado, trocarSenha: logado && trocaPendente(db) });
    }

    if (rota === '/api/login' && metodo === 'POST') {
      const { usuario, senha } = await lerJson(req);
      const r = await entrar(db, ipDe(req), String(usuario ?? ''), String(senha ?? ''));
      if (r === 'bloqueado') throw new ErroHttp(429, 'Muitas tentativas. Espere 15 minutos e tente de novo.');
      if (r === 'sem-senha') throw new ErroHttp(503, 'A senha do admin ainda não foi configurada no servidor.');
      if (r === 'invalido') throw new ErroHttp(401, 'Usuário ou senha incorretos.');
      return enviarJson(res, 200, { logado: true, trocarSenha: trocaPendente(db) }, { 'Set-Cookie': cookieSessao(r.token, DURACAO_SESSAO_MS / 1000, cfg.cookieSeguro) });
    }

    if (rota === '/api/sair' && metodo === 'POST') {
      sair(db, lerCookie(req, COOKIE));
      return enviarJson(res, 200, { logado: false }, { 'Set-Cookie': cookieSessao('', 0, cfg.cookieSeguro) });
    }

    if (rota === '/api/senha' && metodo === 'POST') {
      const token = exigirAdmin(req, true);
      const { nova, atual } = await lerJson(req);
      const r = await trocarSenha(db, token, typeof nova === 'string' ? nova : '', typeof atual === 'string' ? atual : undefined);
      if (r === 'vazia') throw new ErroHttp(422, 'Digite a nova senha.');
      if (r === 'igual') throw new ErroHttp(422, 'A nova senha precisa ser diferente da atual.');
      if (r === 'atual-errada') throw new ErroHttp(401, 'Senha atual incorreta.');
      return enviarJson(res, 200, { ok: true });
    }

    if (rota === '/api/exportar' && metodo === 'GET') {
      exigirAdmin(req);
      const dia = new Date().toISOString().slice(0, 10);
      return enviarJson(res, 200, { exportadoEm: new Date().toISOString(), produtos: listarProdutos(db, true) }, { 'Content-Disposition': `attachment; filename="mk-produtos-${dia}.json"` });
    }

    throw new ErroHttp(404, 'Rota não encontrada.');
  }

  return createServer((req, res) => {
    tratar(req, res).catch(e => {
      if (res.headersSent) return res.destroy();
      if (e instanceof ErroHttp) return enviarJson(res, e.status, { erro: e.message });
      console.error(e);
      enviarJson(res, 500, { erro: 'Erro no servidor. Tente de novo.' });
    });
  });
}
