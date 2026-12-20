# Kharta v0.4 End-to-End Cookbook

Production recipes combining Kharta's geospatial, census, finance, NLP, chart, and compliance packages.

## 1. Moroccan E-Commerce COD Pipeline

```ts
import { parseMoroccanAddress, classifyCodIntent } from "@kharta/nlp-darija";
import { simulateCodEconomics } from "@kharta/morocco-finance";
import { renderWaterfallChart } from "@kharta/charts";

const msg = "salam khoya konfirmi 2 hbat b 299 dh l cha9a 4 imm 18 bd Anfa casa 0661234567";
const intent = classifyCodIntent(msg);
const addr = parseMoroccanAddress(msg);
const sim = simulateCodEconomics({
  rawOrders: 1000,
  salePriceMad: 299,
  cogsMad: 75,
  packagingMad: 8,
  cplMad: 28,
  confirmationRatePct: 72,
  deliveryRatePct: 68,
  deliveryFeeMad: 35,
  returnFeeMad: 15,
});
const svg = renderWaterfallChart([
  { label: "Revenue", value: sim.revenueMad, kind: "total" },
  { label: "COGS", value: -sim.cogsTotalMad },
  { label: "Ads", value: -sim.adSpendMad },
  { label: "Shipping", value: -sim.deliveryFeesTotalMad },
  { label: "RTS", value: -sim.returnFeesTotalMad },
  { label: "Net", value: sim.netProfitMad, kind: "total" },
]);
```

## 2. CNDP Loi 09-08 Safe AI Prompting

```ts
import { redactPII, rehydratePII } from "@kharta/ma-standards";

const safe = redactPII("Client BE123456, GSM +212 6 61 23 45 67, ICE 003976749000084");
// Send `safe.redacted` to external LLM; keep `safe.vault` in local memory.
const restored = rehydratePII(safe.redacted, safe.vault);
```

## 3. Executive Census Report Poster

```ts
import { loadRegionsIntel } from "@kharta/data-intel";
import { renderBarChart, renderDonutChart, composeExecutiveDashboard } from "@kharta/charts";

const regions = await loadRegionsIntel();
const bars = renderBarChart(regions.map((r) => ({ label: r.name.fr.split("-")[0]!, value: r.growthPct })), { title: "Growth %", sort: "desc", suffix: "%", width: 640, height: 380 });
const poster = composeExecutiveDashboard({
  title: "Morocco RGPH 2024 Snapshot",
  panels: [{ x: 36, y: 200, width: 640, height: 380, svg: bars }],
});
```

## 4. Launch All Offline Web Apps

```bash
node apps/studio/serve.mjs       # http://127.0.0.1:4173 (3D Map + v0.4 Workbench)
node apps/zellige-lab/serve.mjs  # http://127.0.0.1:4175 (Parametric Zellige CAD)
node apps/explorer/serve.mjs     # http://127.0.0.1:4176 (RGPH 2024 Atlas)
```
