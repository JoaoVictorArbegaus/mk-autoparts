/*
 * Ponto de entrada da API. Variáveis:
 * - PORTA (8787), DADOS (./dados: mk.sqlite e fotos/), SEMENTE (produtos do build, carga inicial);
 * - ADMIN_SENHA_INICIAL: só no servidor, nunca no repositório; usada uma vez, no primeiro start;
 * - COOKIE_INSEGURO=1 só no desenvolvimento local em http.
 */
import { join, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { abrirBanco, semear } from './banco.ts';
import { prepararAdmin } from './acesso.ts';
import { criarApp } from './app.ts';

const dados = resolve(process.env.DADOS ?? 'dados');
mkdirSync(dados, { recursive: true });
const db = abrirBanco(join(dados, 'mk.sqlite'));

const semeados = semear(db, resolve(process.env.SEMENTE ?? '../frontend/dist-semente/produtos.json'));
if (semeados) console.log(`Carga inicial: ${semeados} produtos.`);

if ((await prepararAdmin(db, process.env.ADMIN_SENHA_INICIAL)) === 'sem-senha') {
  console.warn('Sem senha do admin: defina ADMIN_SENHA_INICIAL e reinicie para liberar o login.');
}

const porta = Number(process.env.PORTA ?? 8787);
criarApp({ db, pastaFotos: join(dados, 'fotos'), cookieSeguro: process.env.COOKIE_INSEGURO !== '1' }).listen(porta, () => console.log(`API em :${porta}`));

for (const sinal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sinal, () => {
    db.close();
    process.exit(0);
  });
}
