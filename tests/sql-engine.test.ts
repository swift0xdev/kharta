import { describe, expect, test } from "bun:test";
import { executeSql, formatSqlResult, loadMoroccoSqlDatabase, parseSql } from "../packages/sql-engine/src/index.js";

describe("@kharta/sql-engine", () => {
  test("parses complex SELECT AST clauses", () => {
    const ast = parseSql(
      "SELECT DISTINCT regionCode, COUNT(*) AS cnt, AVG(businesses) AS avgBiz FROM communes WHERE businesses > 10 AND fr ILIKE '%casa%' GROUP BY regionCode HAVING cnt >= 2 ORDER BY cnt DESC LIMIT 5 OFFSET 1"
    );
    expect(ast.distinct).toBe(true);
    expect(ast.from).toBe("communes");
    expect(ast.groupBy.length).toBe(1);
    expect(ast.having).toBeDefined();
    expect(ast.orderBy.length).toBe(1);
    expect(ast.limit).toBe(5);
    expect(ast.offset).toBe(1);
  });

  test("queries all 6 verified Morocco tables accurately", async () => {
    const db = await loadMoroccoSqlDatabase();
    expect(executeSql("SELECT COUNT(*) AS n FROM regions", db).rows[0]?.n).toBe(12);
    expect(executeSql("SELECT COUNT(*) AS n FROM provinces", db).rows[0]?.n).toBe(83);
    expect(executeSql("SELECT COUNT(*) AS n FROM communes", db).rows[0]?.n).toBe(1503);
    expect(executeSql("SELECT COUNT(*) AS n FROM neighbourhoods", db).rows[0]?.n).toBe(10471);
    expect(executeSql("SELECT COUNT(*) AS n FROM postcodes", db).rows[0]?.n).toBe(1445);
    expect(executeSql("SELECT COUNT(*) AS n FROM crosswalk", db).rows[0]?.n).toBe(207);
  });

  test("supports ORDER BY, LIMIT, OFFSET, WHERE, BETWEEN, IN, LIKE", async () => {
    const db = await loadMoroccoSqlDatabase();
    const topGrowth = executeSql(
      "SELECT code, fr, growthPct FROM regions ORDER BY growthPct DESC LIMIT 3",
      db
    );
    expect(topGrowth.rowCount).toBe(3);
    expect(topGrowth.rows[0]?.code).toBe("12");
    expect(Number(topGrowth.rows[0]?.growthPct)).toBeGreaterThan(50);

    const subset = executeSql(
      "SELECT code FROM regions WHERE code IN ('01', '04', '06', '12') ORDER BY code ASC",
      db
    );
    expect(subset.rows.map((r) => r.code)).toEqual(["01", "04", "06", "12"]);

    const between = executeSql(
      "SELECT code FROM regions WHERE growthPct BETWEEN 10 AND 30",
      db
    );
    expect(between.rowCount).toBeGreaterThan(0);

    const like = executeSql(
      "SELECT fr FROM regions WHERE fr ILIKE '%dakhla%'",
      db
    );
    expect(like.rowCount).toBe(1);
    expect(String(like.rows[0]?.fr)).toContain("Dakhla");
  });

  test("supports GROUP BY, HAVING, and aggregate functions", async () => {
    const db = await loadMoroccoSqlDatabase();
    const res = executeSql(
      "SELECT regionCode, COUNT(*) AS n, SUM(businesses) AS biz FROM communes GROUP BY regionCode HAVING n >= 80 ORDER BY biz DESC",
      db
    );
    expect(res.rowCount).toBeGreaterThan(0);
    for (const row of res.rows) {
      expect(Number(row.n)).toBeGreaterThanOrEqual(80);
    }
    expect(Number(res.rows[0]?.biz)).toBeGreaterThanOrEqual(Number(res.rows[res.rows.length - 1]?.biz));
  });

  test("supports spatial functions ST_DISTANCE_KM, ST_GEOHASH, and ARABIZI_MATCH", async () => {
    const db = await loadMoroccoSqlDatabase();
    const res = executeSql(
      "SELECT fr, ROUND(ST_DISTANCE_KM(lon, lat, -7.5898, 33.5731), 1) AS km, ST_GEOHASH(lon, lat, 5) AS gh FROM regions WHERE lon IS NOT NULL ORDER BY km ASC LIMIT 5",
      db
    );
    expect(res.rowCount).toBe(5);
    expect(String(res.rows[0]?.fr)).toContain("Casablanca");
    expect(String(res.rows[0]?.gh).length).toBe(5);

    const fuzzy = executeSql(
      "SELECT fr FROM regions WHERE ARABIZI_MATCH(fr, 'mrakch')",
      db
    );
    expect(fuzzy.rowCount).toBeGreaterThanOrEqual(1);
  });

  test("formats results to markdown, ASCII table, csv, and json", async () => {
    const db = await loadMoroccoSqlDatabase();
    const res = executeSql("SELECT code, fr, population2024 FROM regions ORDER BY population2024 DESC LIMIT 3", db);
    const md = formatSqlResult(res, "markdown");
    const tbl = formatSqlResult(res, "table");
    const csv = formatSqlResult(res, "csv");
    const js = formatSqlResult(res, "json");
    expect(md).toContain("| code | fr | population2024 |");
    expect(md).toContain("| --- |");
    expect(tbl).toContain("+");
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(JSON.parse(js).length).toBe(3);
  });

  test("throws clear errors on unknown tables or invalid SQL", async () => {
    const db = await loadMoroccoSqlDatabase();
    expect(() => executeSql("SELECT * FROM nonexistent_table", db)).toThrow(/Unknown table/);
    expect(() => executeSql("DROP TABLE regions", db)).toThrow();
  });
});
