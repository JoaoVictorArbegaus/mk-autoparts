/*
 * Admin (DEC-015, DEC-028): layout de trabalho (menu lateral marinho, área clara), login com a senha
 * do admin, criação da senha no primeiro acesso e as telas. Fora da casca pública (sem cabeçalho,
 * rodapé, Lenis nem rastreio). Pré-renderiza só a estrutura; a sessão é lida depois da montagem.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useRouter, type TelaAdmin } from '../router';
import { admin } from '../content/admin';
import { Icone, type NomeIcone } from '../components/Icons';
import { AdminDemoProvider, useAdmin } from './AdminDemo';
import { TelaProdutos } from './TelaProdutos';
import { TelaProdutoForm } from './TelaProdutoForm';
import { TelaPromocoes } from './TelaPromocoes';
import { TelaVendedores } from './TelaVendedores';
import { Painel } from '../pages/Painel';

export function Admin({ tela }: { tela: TelaAdmin }) {
  return (
    <AdminDemoProvider>
      <Casca tela={tela} />
    </AdminDemoProvider>
  );
}

function Casca({ tela }: { tela: TelaAdmin }) {
  const { logado, trocarSenha, aviso } = useAdmin();
  const { navegar } = useRouter();

  // Logado na tela de login: vai para Produtos. Fora do login sem sessão: mostra o login no lugar.
  useEffect(() => {
    if (logado && tela === 'login') navegar('/admin/produtos', { substituir: true });
  }, [logado, tela, navegar]);

  let conteudo;
  if (logado === null) conteudo = <div className="adm-carregando">{admin.carregando}</div>;
  else if (!logado || tela === 'login') conteudo = <Login />;
  else if (trocarSenha) conteudo = <CriarSenha />;
  else conteudo = <Layout tela={tela} />;

  return (
    <div className="adm">
      {conteudo}
      <div className="adm-aviso" role="status" aria-live="polite">
        {aviso && (
          <p key={aviso.id} className={aviso.erro ? 'adm-aviso--erro' : undefined}>
            <Icone nome={aviso.erro ? 'alerta' : 'check'} tamanho={18} />
            {aviso.texto}
          </p>
        )}
      </div>
    </div>
  );
}

function Selo() {
  return (
    <p className="adm-selo">
      <Icone nome="alerta" tamanho={16} />
      {admin.selo}
    </p>
  );
}

function Login() {
  const { entrar } = useAdmin();
  const { navegar, caminho } = useRouter();
  const t = admin.login;
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    const falha = await entrar(usuario, senha);
    setEnviando(false);
    if (falha) {
      setErro(falha);
      return;
    }
    if (caminho === '/admin') navegar('/admin/produtos', { substituir: true });
  };
  return (
    <div className="adm-login">
      <div className="adm-login__cartao">
        <img src="/img/marca/selo-160.webp" srcSet="/img/marca/selo-160.webp 1x, /img/marca/selo-320.webp 2x" alt="MK Autoparts" width={80} height={80} className="adm-login__logo" />
        <h1>{t.titulo}</h1>
        <p className="adm-login__apoio">{t.apoio}</p>
        <form onSubmit={enviar} className="adm-form">
          <label className="adm-campo">
            <span>{t.usuario}</span>
            <input value={usuario} onChange={e => setUsuario(e.target.value)} autoComplete="username" />
          </label>
          <label className="adm-campo">
            <span>{t.senha}</span>
            <input type="password" value={senha} onChange={e => setSenha(e.target.value)} autoComplete="current-password" />
          </label>
          {erro && (
            <p className="adm-erro" role="alert">
              {erro}
            </p>
          )}
          <button type="submit" className="adm-btn adm-btn--primario adm-btn--largo" disabled={enviando} aria-busy={enviando}>
            {enviando ? t.entrando : t.entrar}
          </button>
        </form>
      </div>
    </div>
  );
}

/** Primeiro acesso (DEC-028): a senha inicial é trocada antes de usar o painel. Sem regra de tamanho. */
function CriarSenha() {
  const { criarSenha, avisar } = useAdmin();
  const t = admin.criarSenha;
  const [nova, setNova] = useState('');
  const [repetir, setRepetir] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    if (!nova) return setErro(t.vazia);
    if (nova !== repetir) return setErro(t.diferentes);
    setEnviando(true);
    const falha = await criarSenha(nova);
    setEnviando(false);
    if (falha) return setErro(falha);
    avisar(t.pronta);
  };
  return (
    <div className="adm-login">
      <div className="adm-login__cartao">
        <img src="/img/marca/selo-160.webp" srcSet="/img/marca/selo-160.webp 1x, /img/marca/selo-320.webp 2x" alt="MK Autoparts" width={80} height={80} className="adm-login__logo" />
        <h1>{t.titulo}</h1>
        <p className="adm-login__apoio">{t.apoio}</p>
        <form onSubmit={enviar} className="adm-form">
          <input type="text" name="username" value="admin" autoComplete="username" readOnly hidden />
          <label className="adm-campo">
            <span>{t.nova}</span>
            <input type="password" value={nova} onChange={e => setNova(e.target.value)} autoComplete="new-password" />
          </label>
          <label className="adm-campo">
            <span>{t.repetir}</span>
            <input type="password" value={repetir} onChange={e => setRepetir(e.target.value)} autoComplete="new-password" />
          </label>
          {erro && (
            <p className="adm-erro" role="alert">
              {erro}
            </p>
          )}
          <button type="submit" className="adm-btn adm-btn--primario adm-btn--largo" disabled={enviando} aria-busy={enviando}>
            {enviando ? t.salvando : t.salvar}
          </button>
        </form>
      </div>
    </div>
  );
}

function Layout({ tela }: { tela: TelaAdmin }) {
  const { usuario, sair } = useAdmin();
  const { navegar, caminho } = useRouter();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [caminho]);
  const atual = tela.startsWith('produto') ? 'produtos' : tela;

  return (
    <div className={`adm-app${menu ? ' adm-app--menu' : ''}`}>
      <aside className="adm-lateral" aria-label="Menu do admin">
        <Link href="/admin/produtos" className="adm-lateral__logo" aria-label="MK Autoparts, admin">
          <img src="/img/marca/selo-64.webp" srcSet="/img/marca/selo-64.webp 1x, /img/marca/selo-128.webp 2x" alt="" width={56} height={56} />
        </Link>
        <nav>
          <ul>
            {admin.menu.map(item => (
              <li key={item.tela}>
                <Link href={item.href} aria-current={atual === item.tela ? 'page' : undefined}>
                  <Icone nome={item.icone as NomeIcone} tamanho={20} />
                  {item.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="adm-lateral__pe">
          <a href="/" target="_blank" rel="noopener">
            <Icone nome="setaDiag" tamanho={18} />
            {admin.verSite}
          </a>
          <button
            type="button"
            onClick={() => {
              sair();
              navegar('/admin', { substituir: true });
            }}
          >
            <Icone nome="fechar" tamanho={18} />
            {admin.sair}
          </button>
        </div>
      </aside>
      <div className="adm-principal">
        <header className="adm-topo">
          <button type="button" className="adm-topo__menu" aria-label={menu ? admin.fecharMenu : admin.abrirMenu} aria-expanded={menu} onClick={() => setMenu(m => !m)}>
            <Icone nome={menu ? 'fechar' : 'menu'} tamanho={22} />
          </button>
          {/* Vendedores e métricas continuam de demonstração; produtos e promoções salvam no site. */}
          {(tela === 'vendedores' || tela === 'metricas') && <Selo />}
          <span className="adm-topo__usuario">
            <span aria-hidden="true">{(usuario || 'a').slice(0, 1).toUpperCase()}</span>
            {usuario}
          </span>
        </header>
        <div className="adm-corpo">
          {tela === 'produtos' && <TelaProdutos />}
          {tela === 'produto-novo' && <TelaProdutoForm />}
          {tela === 'produto-editar' && <TelaProdutoForm editar />}
          {tela === 'promocoes' && <TelaPromocoes />}
          {tela === 'vendedores' && <TelaVendedores />}
          {tela === 'metricas' && (
            <div className="adm-metricas">
              <Painel />
            </div>
          )}
        </div>
      </div>
      {menu && <button type="button" className="adm-veu" aria-label={admin.fecharMenu} onClick={() => setMenu(false)} />}
    </div>
  );
}
