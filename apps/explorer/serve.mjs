import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INTEL_DIR = resolve(__dirname, "..", "..", "packages", "data-intel", "data");
const PORT = Number(process.env.PORT ?? 4176);
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function safeResolve(baseDir, rawRel) {
  let decoded;
  try { decoded = decodeURIComponent(rawRel); } catch { return null; }
  const cleaned = decoded.replace(/^\/+/, "").replace(/\0/g, "");
  const full = resolve(baseDir, cleaned);
  if (full !== baseDir && !full.startsWith(baseDir + sep)) return null;
  return full;
}

createServer(async (req, res) => {
  const urlPath = (req.url ?? "/").split("?")[0] ?? "/";
  const filePath = urlPath.startsWith("/intel/")
    ? safeResolve(INTEL_DIR, urlPath.slice("/intel/".length))
    : urlPath === "/"
      ? join(__dirname, "index.html")
      : safeResolve(__dirname, urlPath);

  if (!filePath) {
    res.writeHead(403, { "Content-Type": "text/plain", "X-Content-Type-Options": "nosniff" });
    res.end("Forbidden");
    return;
  }
  try {
    const buf = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": MIME[extname(filePath)] ?? "application/octet-stream",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(buf);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain", "X-Content-Type-Options": "nosniff" });
    res.end("Not found");
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`[kharta:explorer] live at http://127.0.0.1:${PORT}`);
});
