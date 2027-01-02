#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const dist = join(root, ".cloudflare/output/v1/workers/default/assets");
const forbidden = ["figma.site", "make-server", "vuvqwsmbxpuajhnmroyk"];
const required = [
  "index.html",
  "demo.mp4",
  "demo/poster.png",
  "demo/moment-1.png",
  "demo/moment-2.png",
  "demo/moment-3.png",
  "models/tiny_face_detector_model-weights_manifest.json",
  "models/tiny_face_detector_model-shard1",
  "models/face_expression_model-weights_manifest.json",
  "models/face_expression_model-shard1",
];
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".mp4": "video/mp4",
};

function fail(message) {
  console.error(message);
  process.exit(1);
}

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

const build = spawnSync("npm", ["run", "build"], { cwd: root, stdio: "inherit" });
if (build.status !== 0) fail("npm run build failed");

for (const file of required) {
  if (!existsSync(join(dist, file))) fail(`missing ${relative(root, join(dist, file))}`);
}

const html = readFileSync(join(dist, "index.html"), "utf8");
if (!html.includes("<title>Felt</title>")) fail("built index.html title is not Felt");

const textFiles = walk(dist).filter((path) => /\.(html|js|css|json|txt|map)$/.test(path));
const blobs = textFiles.map((path) => ({ path, text: readFileSync(path, "utf8") }));

for (const { path, text } of blobs) {
  for (const needle of forbidden) {
    if (text.includes(needle)) fail(`${relative(root, path)} still references ${needle}`);
  }
}

const js = blobs.filter(({ path }) => path.endsWith(".js")).map(({ text }) => text).join("\n");
if (/method:\s*["']POST["']/.test(js) && /smiles/.test(js)) {
  fail("built app still posts smile payloads");
}
if (/fetch\([^)]*smiles/.test(js) || /\/smiles/.test(js)) {
  fail("built app still talks to a smiles endpoint");
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  const file = join(dist, url.pathname === "/" ? "index.html" : url.pathname.slice(1));
  const missing = !file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory();
  const spa = missing && !extname(url.pathname);
  const target = spa ? join(dist, "index.html") : file;
  if (missing && !spa) {
    res.writeHead(404);
    res.end("not found");
    return;
  }
  if (!target.startsWith(dist) || !existsSync(target)) {
    res.writeHead(404);
    res.end("not found");
    return;
  }
  res.writeHead(200, { "content-type": mime[extname(target)] ?? "application/octet-stream" });
  createReadStream(target).pipe(res);
  return;
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

try {
  for (const path of ["/", "/watch/sunday-morning", "/summary", "/done", "/privacy", "/studio", "/studio/videos/sunday-morning", "/demo.mp4", "/demo/poster.png", "/demo/moment-1.png", "/demo/moment-2.png", "/demo/moment-3.png", "/models/tiny_face_detector_model-weights_manifest.json"]) {
    const res = await fetch(base + path);
    if (!res.ok) fail(`static host failed for ${path}: ${res.status}`);
    await res.arrayBuffer();
  }
  const served = await (await fetch(base + "/")).text();
  for (const needle of forbidden) {
    if (served.includes(needle)) fail(`served index still references ${needle}`);
  }
} finally {
  server.closeAllConnections?.();
  await new Promise((resolve) => server.close(resolve));
}

console.log("check-static: Cloudflare assets output is a standalone Felt build");
