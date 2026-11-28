// Static server of the repository for tools/pwa-browser.test.cjs: like tools/serve.mjs, but on a
// free port of its own (a worker registered there never reaches the 4173 origin of other tools or
// the user's browser) and with overrides, so a test can hand out a changed sw.js or module while
// the files on disk stay as they are.
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../../", import.meta.url)));
const TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".glb": "model/gltf-binary",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
});

async function fileFor(pathname) {
  if (pathname.split("/").some((part) => part.startsWith(".")))
    throw new Error("private path");
  const target = path.resolve(root, `.${pathname}`);
  if (target !== root && !target.startsWith(root + path.sep))
    throw new Error("outside the root");
  return (await stat(target)).isDirectory()
    ? path.join(target, "index.html")
    : target;
}

// Resolves to { origin, override(pathname, transform | null), close() }. transform(text) → text.
export function startServer() {
  const overrides = new Map();
  const server = http.createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(
        new URL(request.url, "http://localhost").pathname,
      );
      const file = await fileFor(pathname);
      const content = await readFile(file);
      const transform = overrides.get(pathname);
      response.writeHead(200, {
        "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      response.end(transform ? transform(content.toString("utf8")) : content);
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain" });
      response.end("Not found");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        origin: `http://127.0.0.1:${port}`,
        override: (pathname, transform) =>
          transform
            ? overrides.set(pathname, transform)
            : overrides.delete(pathname),
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}
