import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { abrirBanco, semear, type Banco } from '../src/banco.ts';
import { prepararAdmin, limparTentativas } from '../src/acesso.ts';
import { criarApp } from '../src/app.ts';
import { validarProduto } from '../src/produto.ts';

const INICIAL = 'inicial-de-teste';
let pasta: string;
let db: Banco;
let servidor: Server;
let base: string;

const produto = (slug: string, extra: Record<string, unknown> = {}) => ({ slug, nome: `Peça ${slug}`, categoria: 'lanternas', aplicacoes: [{ montadora: 'scania' }], ativo: true, ...extra });

before(async () => {
  pasta = mkdtempSync(join(tmpdir(), 'mk-api-'));
  const semente = join(pasta, 'semente.json');
  writeFileSync(semente, JSON.stringify([produto('a'), produto('b', { ativo: false })]));
  db = abrirBanco(join(pasta, 'mk.sqlite'));
  assert.equal(semear(db, semente), 2);
  assert.equal(semear(db, semente), 0, 'a carga inicial roda uma vez só');
  await prepararAdmin(db, INICIAL);
  servidor = criarApp({ db, pastaFotos: join(pasta, 'fotos'), cookieSeguro: false });
  await new Promise<void>(r => servidor.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(() => {
  servidor.close();
  db.close();
  rmSync(pasta, { recursive: true, force: true });
});

async function pedir(caminho: string, opts: { metodo?: string; json?: unknown; cookie?: string; corpo?: Buffer; ip?: string; origem?: string } = {}) {
  const headers: Record<string, string> = {};
  if (opts.json !== undefined) headers['content-type'] = 'application/json';
  if (opts.cookie) headers.cookie = opts.cookie;
  if (opts.ip) headers['x-real-ip'] = opts.ip;
  if (opts.origem) headers.origin = opts.origem;
  const r = await fetch(base + caminho, { method: opts.metodo ?? 'GET', headers, body: opts.corpo ?? (opts.json !== undefined ? JSON.stringify(opts.json) : undefined) });
  const tipo = r.headers.get('content-type') ?? '';
  return { status: r.status, corpo: tipo.includes('json') ? await r.json() : null, cookie: r.headers.get('set-cookie')?.split(';')[0] ?? '' };
}

async function entrarComo(senha: string, ip = '10.0.0.1') {
  return pedir('/api/login', { metodo: 'POST', json: { usuario: 'Admin', senha }, ip });
}

test('público vê só os ativos', async () => {
  const r = await pedir('/api/produtos');
  assert.equal(r.status, 200);
  assert.deepEqual(r.corpo.produtos.map((p: { slug: string }) => p.slug), ['a']);
});

test('sem sessão, a escrita é recusada', async () => {
  assert.equal((await pedir('/api/produtos/a', { metodo: 'PUT', json: produto('a') })).status, 401);
  assert.equal((await pedir('/api/fotos', { metodo: 'POST', corpo: Buffer.from('x') })).status, 401);
  assert.equal((await pedir('/api/exportar')).status, 401);
});

test('senha inicial obriga a troca; depois o admin grava', async () => {
  limparTentativas();
  const login = await entrarComo(INICIAL);
  assert.equal(login.status, 200);
  assert.equal(login.corpo.trocarSenha, true);
  const cookie = login.cookie;

  assert.equal((await pedir('/api/produtos/a', { metodo: 'PUT', json: produto('a'), cookie })).status, 403, 'antes da troca, nada grava');
  assert.equal((await pedir('/api/senha', { metodo: 'POST', json: { nova: INICIAL }, cookie })).status, 422, 'igual à inicial');
  assert.equal((await pedir('/api/senha', { metodo: 'POST', json: { nova: '' }, cookie })).status, 422, 'vazia');
  assert.equal((await pedir('/api/senha', { metodo: 'POST', json: { nova: '1' }, cookie })).status, 200, 'sem regra de tamanho');

  const sessao = await pedir('/api/sessao', { cookie });
  assert.deepEqual(sessao.corpo, { logado: true, trocarSenha: false });

  const todos = await pedir('/api/produtos', { cookie });
  assert.equal(todos.corpo.produtos.length, 2, 'admin vê inativos');

  const novo = await pedir('/api/produtos/c', { metodo: 'PUT', json: produto('c', { promocao: { preco: 10.555 } }), cookie });
  assert.equal(novo.status, 201);
  assert.equal(novo.corpo.produto.promocao.preco, 10.56);
  assert.equal((await pedir('/api/produtos', { cookie })).corpo.produtos[0].slug, 'c', 'produto novo no topo');

  const renomeado = await pedir('/api/produtos/c', { metodo: 'PUT', json: produto('c2'), cookie });
  assert.equal(renomeado.status, 200);
  assert.equal((await pedir('/api/produtos/a', { metodo: 'PUT', json: produto('c2'), cookie })).status, 409, 'slug em uso');
  assert.equal((await pedir('/api/produtos/a', { metodo: 'PUT', json: { ...produto('a'), imagem: 'javascript:alert(1)' }, cookie })).status, 422);
  assert.equal((await pedir('/api/produtos/a', { metodo: 'PUT', json: produto('a'), cookie, origem: 'https://outro.site' })).status, 403, 'origem de outro site');

  const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 '), Buffer.alloc(16)]);
  const foto = await pedir('/api/fotos', { metodo: 'POST', corpo: webp, cookie });
  assert.equal(foto.status, 201);
  assert.match(foto.corpo.url, /^\/api\/fotos\/[a-f0-9]{32}\.webp$/);
  const servida = await fetch(base + foto.corpo.url);
  assert.equal(servida.headers.get('content-type'), 'image/webp');
  assert.equal((await pedir('/api/fotos', { metodo: 'POST', corpo: Buffer.from('<svg/>'), cookie })).status, 415, 'só imagem de verdade');
  assert.equal((await pedir('/api/produtos/a', { metodo: 'PUT', json: { ...produto('a'), imagem: foto.corpo.url }, cookie })).status, 200);

  const exp = await pedir('/api/exportar', { cookie });
  assert.equal(exp.status, 200);
  assert.equal(exp.corpo.produtos.length, 3);

  await pedir('/api/sair', { metodo: 'POST', cookie });
  assert.equal((await pedir('/api/sessao', { cookie })).corpo.logado, false);

  const deNovo = await entrarComo('1');
  assert.equal(deNovo.corpo.trocarSenha, false);
  assert.equal((await pedir('/api/senha', { metodo: 'POST', json: { nova: 'x' }, cookie: deNovo.cookie })).status, 401, 'fora do primeiro acesso, exige a atual');
});

test('5 erros seguidos travam o endereço', async () => {
  limparTentativas();
  for (let i = 0; i < 5; i++) assert.equal((await entrarComo('errada', '10.0.0.9')).status, 401);
  assert.equal((await entrarComo('1', '10.0.0.9')).status, 429, 'travado mesmo com a senha certa');
  assert.equal((await entrarComo('1', '10.0.0.8')).status, 200, 'outro endereço segue livre');
});

test('validação descarta campos desconhecidos e recusa tipos errados', () => {
  const p = validarProduto({ ...produto('x'), extra: 1, variantes: [{ lado: 'LD', codigo: 'A1' }] });
  assert.ok(typeof p !== 'string');
  assert.equal('extra' in p, false);
  assert.equal(validarProduto({ ...produto('x'), ativo: 'sim' }), 'ativo inválido');
  assert.equal(validarProduto({ ...produto('X y') }), 'slug inválido');
  assert.equal(validarProduto({ ...produto('x'), variantes: [{ lado: 'XX' }] }), 'lado inválido');
});
