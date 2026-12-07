// serve-exports.mjs — tiny static server for the exports folder (port 3001)
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(import.meta.dirname, "..", "exports");
const MIME = { ".html": "text/html; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml" };

http.createServer(async (req, res) => {
  const name = req.url === "/" ? "home-fa.html" : decodeURIComponent(req.url).replace(/^\//, "");
  try {
    const data = await readFile(path.join(ROOT, name));
    res.writeHead(200, { "Content-Type": MIME[path.extname(name)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404); res.end("not found");
  }
}).listen(3001, () => console.log("exports server: http://localhost:3001/"));
