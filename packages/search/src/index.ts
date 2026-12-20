import { loadGazetteer } from "@kharta/data";
import { KhartaSearchIndex } from "./engine.js";

export * from "./engine.js";

let cachedIndex: KhartaSearchIndex | null = null;

/** Load the packaged verified Morocco gazetteer and return a cached search index. */
export async function createDefaultSearchIndex(): Promise<KhartaSearchIndex> {
  if (cachedIndex) return cachedIndex;
  const entries = await loadGazetteer();
  cachedIndex = new KhartaSearchIndex(entries);
  return cachedIndex;
}
