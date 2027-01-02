#!/usr/bin/env node
import assert from "node:assert/strict";
import worker from "../worker/index.mjs";
import { parseRange } from "../worker/range.mjs";

assert.deepEqual(parseRange("bytes=0-1", 100), { start: 0, end: 1 });
assert.deepEqual(parseRange("bytes=90-", 100), { start: 90, end: 99 });
assert.deepEqual(parseRange("bytes=90-500", 100), { start: 90, end: 99 });
assert.deepEqual(parseRange("bytes=-10", 100), { start: 90, end: 99 });
assert.deepEqual(parseRange("bytes=-500", 100), { start: 0, end: 99 });
assert.equal(parseRange("bytes=100-", 100), "unsatisfiable");
assert.equal(parseRange("bytes=-0", 100), "unsatisfiable");
for (const ignored of ["bytes=5-2", "bytes=-", "bytes=0-1,4-5", "items=0-1", null]) {
  assert.equal(parseRange(ignored, 100), null);
}

const bytes = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);

function assets(withLength) {
  return {
    ASSETS: {
      async fetch(request) {
        if (!request.url.endsWith("/demo.mp4")) {
          return new Response("<html>", { headers: { "Content-Type": "text/html" } });
        }
        assert.equal(request.headers.get("Range"), null);
        const headers = { "Content-Type": "video/mp4", ETag: '"v1"' };
        if (withLength) headers["Content-Length"] = String(bytes.length);
        let at = 0;
        const body = new ReadableStream({
          pull(controller) {
            if (at >= bytes.length) return controller.close();
            controller.enqueue(bytes.slice(at, at + 64));
            at += 64;
          },
        });
        return new Response(request.method === "HEAD" ? null : body, { headers });
      },
    },
  };
}

const get = (env, headers = {}, path = "/demo.mp4", method = "GET") =>
  worker.fetch(new Request(`https://felt.test${path}`, { headers, method }), env);

for (const env of [assets(true), assets(false)]) {
  const full = await get(env);
  assert.equal(full.status, 200);
  assert.equal(full.headers.get("Accept-Ranges"), "bytes");
  assert.equal((await full.arrayBuffer()).byteLength, 1000);

  for (const [start, end] of [[0, 1], [0, 63], [64, 127], [100, 700], [999, 999]]) {
    const part = await get(env, { Range: `bytes=${start}-${end}` });
    assert.equal(part.status, 206);
    assert.equal(part.headers.get("Content-Range"), `bytes ${start}-${end}/1000`);
    assert.equal(part.headers.get("Content-Length"), String(end - start + 1));
    assert.deepEqual(new Uint8Array(await part.arrayBuffer()), bytes.slice(start, end + 1));
  }

  const outside = await get(env, { Range: "bytes=1000-" });
  assert.equal(outside.status, 416);
  assert.equal(outside.headers.get("Content-Range"), "bytes */1000");

  assert.equal((await get(env, { Range: "bytes=0-1", "If-Range": '"v0"' })).status, 200);
  assert.equal((await get(env, { Range: "bytes=0-1", "If-Range": '"v1"' })).status, 206);
  assert.equal((await get(env, {}, "/demo.mp4", "HEAD")).headers.get("Accept-Ranges"), "bytes");
  assert.equal(await (await get(env, { Range: "bytes=0-1" }, "/missing.mp4")).text(), "<html>");
  assert.equal(await (await get(env, {}, "/watch/x")).text(), "<html>");
}

console.log("check-video-ranges: video requests support byte ranges");
