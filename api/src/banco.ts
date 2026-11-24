/*
 * Banco SQLite do protótipo em uso real (DEC-028): só produtos, a senha do admin e as sessões.
 * O produto fica em JSON (o `Produto` de frontend/src/content/tipos.ts), na ordem do admin.
 */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync } from 'node:fs';
import { validarProduto, type Produto } from './produto.ts';

export type Banco = DatabaseSync;

export function abrirBanco(arquivo: string): Banco {
  const db = new DatabaseSync(arquivo);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS produtos (
      slug TEXT PRIMARY KEY,
      ordem INTEGER NOT NULL,
      dados TEXT NOT NULL,
      atualizado_em TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      hash TEXT NOT NULL,
      trocar_senha INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessoes (
      token_hash TEXT PRIMARY KEY,
      expira_em INTEGER NOT NULL
    );
  `);
  return db;
}

/** Carga inicial: só quando a tabela está vazia. Devolve quantos produtos gravou. */
export function semear(db: Banco, arquivoSemente: string): number {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM produtos').get() as { n: number };
  if (n > 0 || !existsSync(arquivoSemente)) return 0;
  const lista = JSON.parse(readFileSync(arquivoSemente, 'utf8')) as unknown[];
  const agora = new Date().toISOString();
  const inserir = db.prepare('INSERT INTO produtos (slug, ordem, dados, atualizado_em) VALUES (?, ?, ?, ?)');
  let i = 0;
  db.exec('BEGIN');
  try {
    for (const bruto of lista) {
      const p = validarProduto(bruto);
      if (typeof p === 'string') throw new Error(`Semente inválida (${i}): ${p}`);
      inserir.run(p.slug, i++, JSON.stringify(p), agora);
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return i;
}

export function listarProdutos(db: Banco, incluirInativos: boolean): Produto[] {
  const linhas = db.prepare('SELECT dados FROM produtos ORDER BY ordem').all() as { dados: string }[];
  const todos = linhas.map(l => JSON.parse(l.dados) as Produto);
  return incluirInativos ? todos : todos.filter(p => p.ativo);
}

/**
 * Cria ou altera. `slugAtual` é o endereço usado na rota; se o produto mudou de slug, a linha é
 * renomeada. Produto novo entra no topo da lista do admin.
 */
export function salvarProduto(db: Banco, slugAtual: string, p: Produto): 'criado' | 'alterado' | 'slug-em-uso' {
  const existe = db.prepare('SELECT ordem FROM produtos WHERE slug = ?').get(slugAtual) as { ordem: number } | undefined;
  if (p.slug !== slugAtual && db.prepare('SELECT 1 FROM produtos WHERE slug = ?').get(p.slug)) return 'slug-em-uso';
  const agora = new Date().toISOString();
  if (existe) {
    db.prepare('UPDATE produtos SET slug = ?, dados = ?, atualizado_em = ? WHERE slug = ?').run(p.slug, JSON.stringify(p), agora, slugAtual);
    return 'alterado';
  }
  const { menor } = db.prepare('SELECT MIN(ordem) AS menor FROM produtos').get() as { menor: number | null };
  db.prepare('INSERT INTO produtos (slug, ordem, dados, atualizado_em) VALUES (?, ?, ?, ?)').run(p.slug, (menor ?? 0) - 1, JSON.stringify(p), agora);
  return 'criado';
}
