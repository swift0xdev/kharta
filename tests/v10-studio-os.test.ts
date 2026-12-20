import { describe, expect, test } from "bun:test";
import { escapeHtml, formatCoords, formatDuration, formatMad, K_TOKENS_SUMMARY, renderPlateHtml } from "../packages/design-system/src/index.js";
import { createShellStore, getViewMeta, KHARTA_VIEWS } from "../packages/shell-core/src/index.js";
import { startUnifiedServer } from "../scripts/serve-all.mjs";

describe("Kharta v1.0 Studio OS — Design System & Shell Core", () => {
  test("@kharta/design-system tokens and formatters work accurately", () => {
    expect(K_TOKENS_SUMMARY.obsidian.bgApp).toBe("#08090c");
    expect(K_TOKENS_SUMMARY.atelier.bgPanel).toBe("#ffffff");
    expect(escapeHtml(`<script>alert("x")</script>`)).toBe("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    expect(formatMad(15000.5, 2)).toBe("15,000.50 MAD");
    expect(formatDuration(135)).toBe("2h 15m");
    expect(formatCoords(33.5731, -7.5898)).toBe("33.573°N 7.590°W");
    expect(renderPlateHtml("12345-أ-26")).toContain('dir="ltr"');
    expect(renderPlateHtml("12345-أ-26")).toContain("k-plate-ar");
  });

  test("@kharta/shell-core router & reactive store drive cross-view navigation", () => {
    expect(KHARTA_VIEWS.length).toBe(9);
    expect(getViewMeta("studio").shortcut).toBe("2");
    expect(getViewMeta("api").label).toBe("API Console");

    const store = createShellStore();
    expect(store.getState().activeView).toBe("home");
    let seen = 0;
    const unsub = store.subscribe(() => { seen++; });

    store.navigate("mobility", { from: "casablanca", to: "dakhla" });
    expect(store.getState().activeView).toBe("mobility");
    expect(store.getState().lastIntent?.payload?.to).toBe("dakhla");

    store.toggleTheme();
    expect(store.getState().theme).toBe("atelier");

    store.toggleSidebar();
    expect(store.getState().sidebarOpen).toBe(false);

    store.recordQuery("12345-أ-26");
    expect(store.getState().recentQueries[0]).toBe("12345-أ-26");
    unsub();
    expect(seen).toBe(4);
  });

  test("Unified server serves Studio OS v1.0 at / and /shell/dist/*", async () => {
    const u = await startUnifiedServer({ host: "127.0.0.1", port: 0 });
    const base = `http://${u.host}:${u.port}`;
    try {
      const home = await fetch(`${base}/`);
      expect(home.status).toBe(200);
      expect(home.headers.get("content-security-policy")).toContain("default-src 'self'");
      const html = await home.text();
      expect(html).toContain("Kharta Studio OS v1.0");
      expect(html).toContain("/shell/dist/shell.js");
      expect(html).toContain("/shell/dist/shell.css");

      const js = await fetch(`${base}/shell/dist/shell.js`);
      expect(js.status).toBe(200);
      const css = await fetch(`${base}/shell/dist/shell.css`);
      expect(css.status).toBe(200);

      for (const path of [
        "/data/regions.geojson",
        "/intel/regions-intel.json",
        "/intel/provinces-intel.json",
        "/intel/provinces-indicators.json",
        "/intel/communes-intel.json",
      ]) {
        const res = await fetch(`${base}${path}`);
        expect(res.status).toBe(200);
      }

      const health = (await (await fetch(`${base}/v1/health`)).json()) as { status: string; version: string };
      expect(health.status).toBe("ok");
      expect(health.version).toBe("1.0.1");

      const jsText = await js.text();
      expect(jsText).not.toContain("/intel/regions.json");
      expect(jsText).not.toContain("/intel/provinces.json");
      expect(jsText).not.toContain("/intel/communes.json");
      expect(jsText).toContain("/intel/regions-intel.json");
      expect(jsText).toContain("/intel/provinces-intel.json");
      expect(jsText).toContain("/intel/provinces-indicators.json");
      expect(jsText).toContain("/intel/communes-intel.json");
    } finally {
      await u.close();
    }
  });
});
