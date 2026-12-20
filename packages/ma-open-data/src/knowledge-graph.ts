import { MOROCCO_EDUCATION_CATALOG } from "./education.js";
import { MOROCCO_CRAFT_HERITAGE, MOROCCO_NATURE_ATLAS } from "./nature-crafts.js";
import { MOROCCO_REGION_CROSSWALK, type RegionMasterCrosswalk } from "./provinces-crosswalk.js";

export type GraphNodeKind = "region" | "city" | "airport" | "port" | "education" | "nature" | "craft" | "court";

export interface KnowledgeNode {
  readonly id: string;
  readonly kind: GraphNodeKind;
  readonly label: string;
  readonly regionCode?: string;
}

export interface KnowledgeEdge {
  readonly from: string;
  readonly to: string;
  readonly relation: string;
}

export interface MoroccoKnowledgeGraph {
  readonly nodes: ReadonlyMap<string, KnowledgeNode>;
  readonly adjacency: ReadonlyMap<string, ReadonlyArray<{ readonly to: string; readonly relation: string }>>;
}

export function buildMoroccoKnowledgeGraph(): MoroccoKnowledgeGraph {
  const nodes = new Map<string, KnowledgeNode>();
  const adj = new Map<string, Array<{ to: string; relation: string }>>();

  const addNode = (node: KnowledgeNode) => {
    if (!nodes.has(node.id)) nodes.set(node.id, node);
  };
  const link = (a: string, b: string, relation: string) => {
    const la = adj.get(a) ?? [];
    la.push({ to: b, relation });
    adj.set(a, la);
    const lb = adj.get(b) ?? [];
    lb.push({ to: a, relation });
    adj.set(b, lb);
  };

  for (const r of MOROCCO_REGION_CROSSWALK) {
    const rid = `region:${r.regionCode}`;
    addNode({ id: rid, kind: "region", label: r.nameFr, regionCode: r.regionCode });
    const cid = `city:${r.chefLieu.toLowerCase()}`;
    addNode({ id: cid, kind: "city", label: r.chefLieu, regionCode: r.regionCode });
    link(rid, cid, "chef_lieu");

    const courtId = `court:${r.regionCode}`;
    addNode({ id: courtId, kind: "court", label: r.commercialCourt, regionCode: r.regionCode });
    link(rid, courtId, "commercial_court");

    for (const iata of r.mainAirports) {
      const aid = `airport:${iata}`;
      addNode({ id: aid, kind: "airport", label: iata, regionCode: r.regionCode });
      link(rid, aid, "airport");
    }
    for (const port of r.mainPorts) {
      const pid = `port:${port}`;
      addNode({ id: pid, kind: "port", label: port, regionCode: r.regionCode });
      link(rid, pid, "port");
    }
  }

  for (const e of MOROCCO_EDUCATION_CATALOG) {
    const eid = `edu:${e.id}`;
    addNode({ id: eid, kind: "education", label: `${e.acronym} — ${e.city}`, regionCode: e.regionCode });
    link(`region:${e.regionCode}`, eid, "institution");
    const cid = `city:${e.city.toLowerCase()}`;
    if (nodes.has(cid)) link(cid, eid, "located_in");
  }

  for (const n of MOROCCO_NATURE_ATLAS) {
    const nid = `nature:${n.id}`;
    addNode({ id: nid, kind: "nature", label: n.nameFr, regionCode: n.regionCode });
    link(`region:${n.regionCode}`, nid, n.category);
  }

  for (const c of MOROCCO_CRAFT_HERITAGE) {
    const id = `craft:${c.id}`;
    addNode({ id, kind: "craft", label: `${c.city}: ${c.craftFr}`, regionCode: c.regionCode });
    link(`region:${c.regionCode}`, id, "heritage_craft");
  }

  // Verified official Morocco 12-region geographic adjacency edges (Tanger -> Lagouira)
  const regionBorders: readonly [string, string][] = [
    ["01", "02"], ["01", "03"], ["01", "04"],
    ["02", "03"], ["02", "08"],
    ["03", "04"], ["03", "05"], ["03", "08"],
    ["04", "05"], ["04", "06"],
    ["05", "06"], ["05", "07"], ["05", "08"],
    ["06", "07"],
    ["07", "08"], ["07", "09"],
    ["08", "09"],
    ["09", "10"],
    ["10", "11"],
    ["11", "12"],
  ];
  for (const [a, b] of regionBorders) {
    link(`region:${a}`, `region:${b}`, "borders_region");
  }

  return { nodes, adjacency: adj };
}

/** BFS shortest relationship path between two entity IDs in Morocco's Knowledge Graph. */
export function findGraphPath(
  graph: MoroccoKnowledgeGraph,
  fromId: string,
  toId: string
): Array<{ readonly node: KnowledgeNode; readonly via: string | null }> | null {
  if (!graph.nodes.has(fromId) || !graph.nodes.has(toId)) return null;
  if (fromId === toId) return [{ node: graph.nodes.get(fromId)!, via: null }];

  const visited = new Set<string>([fromId]);
  const parent = new Map<string, { prev: string; relation: string }>();
  const queue: string[] = [fromId];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const edge of graph.adjacency.get(cur) ?? []) {
      if (visited.has(edge.to)) continue;
      visited.add(edge.to);
      parent.set(edge.to, { prev: cur, relation: edge.relation });
      if (edge.to === toId) {
        const path: Array<{ node: KnowledgeNode; via: string | null }> = [];
        let cursor: string | undefined = toId;
        while (cursor) {
          const p = parent.get(cursor);
          path.push({ node: graph.nodes.get(cursor)!, via: p?.relation ?? null });
          cursor = p?.prev;
        }
        return path.reverse();
      }
      queue.push(edge.to);
    }
  }
  return null;
}

export function getRegionBundle(regionCode: string): {
  readonly crosswalk: RegionMasterCrosswalk;
  readonly education: typeof MOROCCO_EDUCATION_CATALOG;
  readonly nature: typeof MOROCCO_NATURE_ATLAS;
  readonly crafts: typeof MOROCCO_CRAFT_HERITAGE;
} | null {
  const crosswalk = MOROCCO_REGION_CROSSWALK.find((r) => r.regionCode === regionCode);
  if (!crosswalk) return null;
  return {
    crosswalk,
    education: MOROCCO_EDUCATION_CATALOG.filter((e) => e.regionCode === regionCode),
    nature: MOROCCO_NATURE_ATLAS.filter((n) => n.regionCode === regionCode),
    crafts: MOROCCO_CRAFT_HERITAGE.filter((c) => c.regionCode === regionCode),
  };
}
