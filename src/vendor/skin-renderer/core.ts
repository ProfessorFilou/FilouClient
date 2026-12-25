// Freier Ersatz fuer die private 3D-Skin-Anzeige von NoRisk, auf Basis von skinview3d (MIT).
export interface ParticleAssetEntry {
  jsonUrl: string;
  resolveTexture: (ref: string) => string;
}
export interface CosmeticAssetUrls {
  geo: string;
  texture: string;
  animation?: string;
  metadataJson?: unknown;
  mcmeta?: string;
  particles?: ParticleAssetEntry[];
}
export interface EmoteAssetUrls {
  particles?: ParticleAssetEntry[];
  animation: string;
  geo?: string;
  texture?: string;
  mcmeta?: string;
}
