/*
 * Foto do produto antes do envio (DEC-028): reduz para no máximo 1200 px no lado maior e converte para
 * WebP no próprio navegador, para o arquivo ficar leve. Sem suporte a WebP, envia JPEG.
 */
const LADO_MAXIMO = 1200;

function carregar(url: string) {
  return new Promise<HTMLImageElement>((ok, falha) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => falha(new Error('imagem'));
    img.src = url;
  });
}

const paraBlob = (c: HTMLCanvasElement, tipo: string) => new Promise<Blob | null>(ok => c.toBlob(ok, tipo, 0.85));

export async function prepararFoto(urlLocal: string): Promise<Blob> {
  const img = await carregar(urlLocal);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const webp = await paraBlob(canvas, 'image/webp');
  if (webp?.type === 'image/webp') return webp;
  const jpeg = await paraBlob(canvas, 'image/jpeg');
  if (jpeg) return jpeg;
  throw new Error('foto');
}
