import { useEffect, useRef, useState, type CSSProperties } from "react";
import { IdleAnimation, SkinViewer } from "skinview3d";
import type { EmoteAssetUrls } from "./core";
import type { PromoOutlineConfig } from "./postfx";
import { skinModel, type NametagOptions, type SnapshotCosmetic } from "./snapshot";
import { renderFlatSkin } from "./index";

interface SkinRendererProps {
  textureUrl: string | null | undefined;
  variant?: string;
  cape?: { texture: string | null | undefined; elytra?: boolean };
  rotation?: number;
  draggable?: boolean;
  zoom?: number;
  nametag?: NametagOptions | null;
  loading?: boolean;
  paused?: boolean;
  maxDpr?: number;
  className?: string;
  style?: CSSProperties;
  // Bleiben fuer die bestehenden Aufrufe erhalten, haengen aber an NoRisk-Inhalten.
  cosmetics?: SnapshotCosmetic[];
  emote?: EmoteAssetUrls | null;
  emoteLoop?: boolean;
  onEmoteEnd?: () => void;
  dragAxis?: "yaw" | "both";
  outline?: Partial<PromoOutlineConfig>;
  skeletonColor?: string;
  fps?: number;
}

export function SkinRenderer({
  textureUrl, variant, cape, rotation = 0, draggable = false, zoom, nametag,
  loading = false, paused = false, maxDpr = 2, className, style,
}: SkinRendererProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewerRef = useRef<SkinViewer | null>(null);

  useEffect(() => {
    const host = hostRef.current!;
    const viewer = new SkinViewer({
      canvas: canvasRef.current!,
      width: host.clientWidth || 300,
      height: host.clientHeight || 400,
      pixelRatio: Math.min(window.devicePixelRatio || 1, maxDpr),
    });
    viewer.controls.enabled = draggable;
    viewer.controls.enableZoom = false;
    viewer.controls.enablePan = false;
    viewer.controls.minPolarAngle = viewer.controls.maxPolarAngle = Math.PI / 2;
    viewer.zoom = zoom ? Math.min(zoom / 2, 0.9) : 0.62;
    viewer.animation = new IdleAnimation();
    viewerRef.current = viewer;

    const resize = new ResizeObserver(() => {
      if (host.clientWidth && host.clientHeight) viewer.setSize(host.clientWidth, host.clientHeight);
    });
    resize.observe(host);

    // Die Figur schaut der Maus hinterher.
    let targetX = 0;
    let targetY = 0;
    const onMove = (event: PointerEvent) => {
      const box = host.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, (event.clientX - box.left - box.width / 2) / 420));
      targetY = Math.max(-1, Math.min(1, (event.clientY - box.top - box.height * 0.3) / 420));
    };
    window.addEventListener("pointermove", onMove);
    let frame = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      if (viewer.renderPaused) return;
      const head = viewer.playerObject.skin.head.rotation;
      head.y += (targetX * 0.75 - head.y) * 0.1;
      head.x += (targetY * 0.45 - head.x) * 0.1;
      if (!draggable) {
        const body = viewer.playerObject.rotation;
        body.y += (targetX * 0.3 - body.y) * 0.06;
      }
    };
    follow();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      resize.disconnect();
      viewer.dispose();
      viewerRef.current = null;
    };
  }, [draggable, maxDpr, zoom]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (viewer) viewer.playerWrapper.rotation.y = rotation;
  }, [rotation, draggable, maxDpr, zoom]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (!textureUrl) {
      viewer.resetSkin();
      return;
    }
    Promise.resolve(viewer.loadSkin(textureUrl, { model: skinModel(variant) })).catch((error) =>
      console.warn("[SkinRenderer] Skin konnte nicht geladen werden:", error),
    );
  }, [textureUrl, variant, draggable, maxDpr, zoom]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    if (!cape?.texture) {
      viewer.resetCape();
      return;
    }
    Promise.resolve(viewer.loadCape(cape.texture, { backEquipment: cape.elytra ? "elytra" : "cape" })).catch((error) =>
      console.warn("[SkinRenderer] Cape konnte nicht geladen werden:", error),
    );
  }, [cape?.texture, cape?.elytra, draggable, maxDpr, zoom]);

  useEffect(() => {
    if (viewerRef.current) viewerRef.current.renderPaused = paused;
  }, [paused, draggable, maxDpr, zoom]);

  return (
    <div ref={hostRef} className={className} style={{ position: "relative", ...style }}>
      <canvas
        ref={canvasRef}
        style={{ display: "block", opacity: loading ? 0 : 1, transition: "opacity 300ms", cursor: draggable ? "grab" : undefined }}
      />
      {nametag?.text && !loading && (
        <div className="absolute left-1/2 -translate-x-1/2 px-2 py-1 bg-black/50 text-white font-minecraft text-sm whitespace-nowrap" style={{ top: "11%" }}>
          {nametag.text}
        </div>
      )}
    </div>
  );
}

export function FlatSkin({ textureUrl, variant }: { textureUrl: string; variant?: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let alive = true;
    renderFlatSkin(textureUrl, { variant }).then((next) => alive && setUrl(next)).catch(() => {});
    return () => { alive = false; };
  }, [textureUrl, variant]);
  return url ? <img src={url} alt="" className="h-full mx-auto object-contain" style={{ imageRendering: "pixelated" }} /> : null;
}
