import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(__dirname, "..", "..", "packages", "data", "data");
const INTEL_DIR = resolve(__dirname, "..", "..", "packages", "data-intel", "data");
const PORT = Number(process.env.PORT ?? 4173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".khb": "application/octet-stream",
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

const server = createServer(async (req, res) => {
  const urlPath = (req.url ?? "/").split("?")[0] ?? "/";
  let filePath = null;
  if (urlPath.startsWith("/data/")) {
    filePath = safeResolve(DATA_DIR, urlPath.slice("/data/".length));
  } else if (urlPath.startsWith("/intel/")) {
    filePath = safeResolve(INTEL_DIR, urlPath.slice("/intel/".length));
  } else if (urlPath === "/") {
    filePath = join(__dirname, "index.html");
  } else {
    filePath = safeResolve(__dirname, urlPath);
  }

  if (!filePath) {
    res.writeHead(403, { "Content-Type": "text/plain", "X-Content-Type-Options": "nosniff" });
    res.end("Forbidden");
    return;
  }

  try {
    const data = await readFile(filePath);
    const mime = MIME[extname(filePath)] ?? "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": mime,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain", "X-Content-Type-Options": "nosniff" });
    res.end("Not found");
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[kharta:studio] live at http://127.0.0.1:${PORT}`);
});
