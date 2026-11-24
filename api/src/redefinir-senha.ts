/*
 * "Esqueci a senha" do admin: volta para ADMIN_SENHA_INICIAL, exige a troca no próximo acesso e
 * encerra todas as sessões. Uso no container: `node src/redefinir-senha.ts`.
 */
import { join, resolve } from 'node:path';
import { abrirBanco } from './banco.ts';
import { redefinirSenha } from './acesso.ts';

const inicial = process.env.ADMIN_SENHA_INICIAL;
if (!inicial) {
  console.error('Defina ADMIN_SENHA_INICIAL.');
  process.exit(1);
}
const db = abrirBanco(join(resolve(process.env.DADOS ?? 'dados'), 'mk.sqlite'));
await redefinirSenha(db, inicial);
db.close();
console.log('Senha do admin voltou para a inicial; a troca será pedida no próximo acesso.');
