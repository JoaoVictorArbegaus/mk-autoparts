/*
 * Senha do admin (DEC-028): uma só, guardada como hash scrypt; a inicial vem do servidor
 * (ADMIN_SENHA_INICIAL) e obriga a troca no primeiro acesso. Sessões por token aleatório (só o
 * hash SHA-256 fica no banco) e bloqueio de 15 min depois de 5 erros seguidos do mesmo endereço.
 */
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { Banco } from './banco.ts';

const scrypt = promisify(scryptCb) as (senha: string, sal: Buffer, tamanho: number) => Promise<Buffer>;

export const DURACAO_SESSAO_MS = 30 * 24 * 60 * 60 * 1000;
export const LIMITE_ERROS = 5;
export const BLOQUEIO_MS = 15 * 60 * 1000;

export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16);
  const h = await scrypt(senha, sal, 32);
  return `scrypt$${sal.toString('base64')}$${h.toString('base64')}`;
}

export async function conferirHash(senha: string, guardado: string): Promise<boolean> {
  const [tipo, sal, h] = guardado.split('$');
  if (tipo !== 'scrypt' || !sal || !h) return false;
  const esperado = Buffer.from(h, 'base64');
  const calculado = await scrypt(senha, Buffer.from(sal, 'base64'), esperado.length);
  return timingSafeEqual(esperado, calculado);
}

type Admin = { hash: string; trocar_senha: number };
const lerAdmin = (db: Banco) => db.prepare('SELECT hash, trocar_senha FROM admin WHERE id = 1').get() as Admin | undefined;

/** Grava a senha inicial (troca obrigatória) se ainda não houver senha. */
export async function prepararAdmin(db: Banco, senhaInicial: string | undefined): Promise<'ok' | 'sem-senha'> {
  if (lerAdmin(db)) return 'ok';
  if (!senhaInicial) return 'sem-senha';
  db.prepare('INSERT INTO admin (id, hash, trocar_senha) VALUES (1, ?, 1)').run(await gerarHash(senhaInicial));
  return 'ok';
}

/** Volta para a senha inicial, exige a troca de novo e encerra todas as sessões. */
export async function redefinirSenha(db: Banco, senhaInicial: string) {
  const hash = await gerarHash(senhaInicial);
  db.exec('BEGIN');
  db.prepare('INSERT INTO admin (id, hash, trocar_senha) VALUES (1, ?, 1) ON CONFLICT(id) DO UPDATE SET hash = excluded.hash, trocar_senha = 1').run(hash);
  db.prepare('DELETE FROM sessoes').run();
  db.exec('COMMIT');
}

export const trocaPendente = (db: Banco) => lerAdmin(db)?.trocar_senha === 1;

// ---------- Tentativas ----------

const tentativas = new Map<string, { erros: number; ate: number }>();

export function bloqueado(ip: string, agora = Date.now()) {
  const t = tentativas.get(ip);
  return !!t && t.ate > agora;
}

function registrarErro(ip: string, agora: number) {
  const t = tentativas.get(ip) ?? { erros: 0, ate: 0 };
  t.erros += 1;
  if (t.erros >= LIMITE_ERROS) {
    t.ate = agora + BLOQUEIO_MS;
    t.erros = 0;
  }
  tentativas.set(ip, t);
}

export const limparTentativas = () => tentativas.clear();

/** Confere usuário e senha. Sucesso: cria a sessão e devolve o token. */
export async function entrar(db: Banco, ip: string, usuario: string, senha: string, agora = Date.now()): Promise<{ token: string } | 'bloqueado' | 'invalido' | 'sem-senha'> {
  if (bloqueado(ip, agora)) return 'bloqueado';
  const admin = lerAdmin(db);
  if (!admin) return 'sem-senha';
  const ok = usuario.trim().toLowerCase() === 'admin' && (await conferirHash(senha, admin.hash));
  if (!ok) {
    registrarErro(ip, agora);
    return 'invalido';
  }
  tentativas.delete(ip);
  const token = randomBytes(32).toString('base64url');
  db.prepare('DELETE FROM sessoes WHERE expira_em < ?').run(agora);
  db.prepare('INSERT INTO sessoes (token_hash, expira_em) VALUES (?, ?)').run(hashToken(token), agora + DURACAO_SESSAO_MS);
  return { token };
}

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export function sessaoValida(db: Banco, token: string | undefined, agora = Date.now()) {
  if (!token) return false;
  const s = db.prepare('SELECT expira_em FROM sessoes WHERE token_hash = ?').get(hashToken(token)) as { expira_em: number } | undefined;
  return !!s && s.expira_em > agora;
}

export function sair(db: Banco, token: string | undefined) {
  if (token) db.prepare('DELETE FROM sessoes WHERE token_hash = ?').run(hashToken(token));
}

/**
 * Troca a senha. Na troca obrigatória (primeiro acesso) a sessão basta; fora dela, exige a atual.
 * A nova não pode ser vazia nem igual à atual. Encerra as outras sessões.
 */
export async function trocarSenha(db: Banco, tokenAtual: string, nova: string, atual?: string): Promise<'ok' | 'vazia' | 'igual' | 'atual-errada'> {
  const admin = lerAdmin(db)!;
  if (!nova) return 'vazia';
  if (await conferirHash(nova, admin.hash)) return 'igual';
  if (admin.trocar_senha !== 1 && !(atual && (await conferirHash(atual, admin.hash)))) return 'atual-errada';
  const hash = await gerarHash(nova);
  db.exec('BEGIN');
  db.prepare('UPDATE admin SET hash = ?, trocar_senha = 0 WHERE id = 1').run(hash);
  db.prepare('DELETE FROM sessoes WHERE token_hash <> ?').run(hashToken(tokenAtual));
  db.exec('COMMIT');
  return 'ok';
}
