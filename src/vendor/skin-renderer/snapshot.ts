import { SkinViewer } from "skinview3d";
import type { CosmeticAssetUrls, EmoteAssetUrls } from "./core";

export interface SnapshotCosmetic {
  id: string;
  type?: string;
  urls: CosmeticAssetUrls;
}
export interface NametagOptions {
  text: string;
  iconUrl?: string | null;
  iconPlus?: boolean;
}
export interface SkinSnapshotRequest {
  textureUrl: string | null | undefined;
  variant?: string;
  cosmetics?: SnapshotCosmetic[];
  nametag?: NametagOptions | null;
  emote?: EmoteAssetUrls | null;
  emoteTime?: number;
  bones?: unknown;
  rotation?: number;
  body?: boolean;
  view?: any;
  fit?: boolean | number;
  crop?: boolean | number;
}

export function skinModel(variant?: string): "slim" | "default" | "auto-detect" {
  if (variant === "slim") return "slim";
  if (variant === "classic") return "default";
  return "auto-detect";
}

export class SkinSnapshotRenderer {
  private viewer: SkinViewer;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(width: number, height: number) {
    this.viewer = new SkinViewer({
      canvas: document.createElement("canvas"),
      width,
      height,
      pixelRatio: 1,
      renderPaused: true,
      preserveDrawingBuffer: true,
    });
  }

  snapshot(request: SkinSnapshotRequest, output: { mimeType: string; quality?: number }): Promise<Blob> {
    const task = this.queue.then(async () => {
      const { viewer } = this;
      if (request.textureUrl) {
        await viewer.loadSkin(request.textureUrl, { model: skinModel(request.variant) });
      }
      // Grosse Flaechen (Startseite) brauchen Rand, Karten zeigen die Figur formatfuellend.
      viewer.zoom = request.fit === false ? 0.5 : 0.9;
      viewer.playerWrapper.rotation.y = request.rotation ?? 0.35;
      viewer.render();
      return new Promise<Blob>((resolve, reject) =>
        viewer.canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("Skin-Bild konnte nicht erstellt werden"))),
          output.mimeType,
          output.quality,
        ),
      );
    });
    this.queue = task.catch(() => undefined);
    return task;
  }

  dispose(): void {
    this.viewer.dispose();
  }
}
