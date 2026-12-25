let support: { available: boolean } | null = null;

export function getWebGLSupport(): { available: boolean } {
  if (!support) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      support = { available: !!gl };
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      support = { available: false };
    }
  }
  return support;
}

export function isWebGLAvailable(): boolean {
  return getWebGLSupport().available;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Skin konnte nicht geladen werden"));
    image.src = url;
  });
}

/** Zeichnet die Vorderseite eines Skins in 2D, fuer PCs ohne WebGL. */
export async function renderFlatSkin(
  textureUrl: string | null | undefined,
  { variant }: { variant?: string } = {},
): Promise<string> {
  if (!textureUrl) return "";
  const skin = await loadImage(textureUrl);
  const unit = skin.width / 64;
  const legacy = skin.height === skin.width / 2;
  const arm = variant === "slim" ? 3 : 4;
  const scale = 12;
  const canvas = document.createElement("canvas");
  canvas.width = 16 * scale;
  canvas.height = 32 * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const part = (sx: number, sy: number, w: number, h: number, dx: number, dy: number) =>
    ctx.drawImage(skin, sx * unit, sy * unit, w * unit, h * unit, dx * scale, dy * scale, w * scale, h * scale);

  part(8, 8, 8, 8, 4, 0);
  part(20, 20, 8, 12, 4, 8);
  part(44, 20, arm, 12, 4 - arm, 8);
  part(4, 20, 4, 12, 4, 20);
  part(legacy ? 44 : 36, legacy ? 20 : 52, arm, 12, 12, 8);
  part(legacy ? 4 : 20, legacy ? 20 : 52, 4, 12, 8, 20);
  part(40, 8, 8, 8, 4, 0);
  if (!legacy) {
    part(20, 36, 8, 12, 4, 8);
    part(44, 36, arm, 12, 4 - arm, 8);
    part(52, 52, arm, 12, 12, 8);
    part(4, 36, 4, 12, 4, 20);
    part(4, 52, 4, 12, 8, 20);
  }
  return canvas.toDataURL("image/png");
}
