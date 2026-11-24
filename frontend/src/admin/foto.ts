/*
 * Foto do produto guardada no navegador (adaptação de teste): reduz para no máximo 800 px no lado
 * maior e embute como WebP (data URL), para caber no espaço do navegador. Sem WebP, usa JPEG.
 */
const LADO_MAXIMO = 800;

function carregar(url: string) {
  return new Promise<HTMLImageElement>((ok, falha) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => falha(new Error('imagem'));
    img.src = url;
  });
}

export async function fotoEmbutida(urlLocal: string): Promise<string> {
  const img = await carregar(urlLocal);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * escala));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * escala));
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL('image/webp', 0.8);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.8);
}
