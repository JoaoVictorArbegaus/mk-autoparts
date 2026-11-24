/* Chamadas à API do protótipo em uso real (DEC-028). Erro da API vira ErroApi com a mensagem dela. */

export class ErroApi extends Error {
  status: number;
  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

export async function api<T = unknown>(metodo: 'GET' | 'POST' | 'PUT', caminho: string, corpo?: unknown): Promise<T> {
  const binario = corpo instanceof Blob;
  const r = await fetch(caminho, {
    method: metodo,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: corpo === undefined ? undefined : { 'Content-Type': binario ? corpo.type || 'application/octet-stream' : 'application/json' },
    body: corpo === undefined ? undefined : binario ? corpo : JSON.stringify(corpo),
  });
  const dados = (r.headers.get('content-type') ?? '').includes('json') ? await r.json().catch(() => ({})) : {};
  if (!r.ok) throw new ErroApi(r.status, (dados as { erro?: string }).erro ?? `Erro ${r.status}. Tente de novo.`);
  return dados as T;
}
