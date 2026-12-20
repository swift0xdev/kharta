#!/usr/bin/env node
import { createKhartaServer } from "./index.js";

const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? 4321);
const server = createKhartaServer({ host, port });

server.listen(port, host, () => {
  console.log(`[kharta:server] Listening on http://${host}:${port} (OpenAPI: /v1/openapi.json)`);
});

for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => {
    server.close(() => process.exit(0));
  });
}
