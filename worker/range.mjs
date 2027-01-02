/**
 * Parses a single-range `Range` header against a body of `size` bytes.
 * Returns { start, end } (inclusive), "unsatisfiable", or null when the
 * header should be ignored and the full body served.
 */
export function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec((header ?? "").trim());
  if (!match) return null;
  const [, first, last] = match;
  if (first === "" && last === "") return null;

  if (first === "") {
    const suffix = Number(last);
    if (suffix === 0 || size === 0) return "unsatisfiable";
    return { start: Math.max(0, size - suffix), end: size - 1 };
  }

  const start = Number(first);
  if (last !== "" && Number(last) < start) return null;
  if (start >= size) return "unsatisfiable";
  const end = last === "" ? size - 1 : Math.min(Number(last), size - 1);
  return { start, end };
}

/** Passes through only bytes start..end of a stream. */
export function sliceStream(body, start, end) {
  let offset = 0;
  const reader = body.getReader();
  return new ReadableStream({
    async pull(controller) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        const from = offset;
        offset += value.byteLength;
        if (offset <= start) continue;
        controller.enqueue(value.subarray(Math.max(0, start - from), Math.min(value.byteLength, end + 1 - from)));
        if (offset > end) {
          controller.close();
          reader.cancel().catch(() => {});
        }
        return;
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });
}

// Workers drop Content-Length on streamed bodies unless the length is fixed.
function withLength(stream, length) {
  if (typeof FixedLengthStream === "undefined") return stream;
  const { readable, writable } = new FixedLengthStream(length);
  stream.pipeTo(writable).catch(() => {});
  return readable;
}

// A missing file comes back as the single-page app's HTML.
function isVideo(response) {
  return response.status === 200 && (response.headers.get("Content-Type") ?? "").startsWith("video/");
}

export async function serveWithRanges(request, assets) {
  if (request.method === "HEAD") {
    const asset = await assets.fetch(request);
    if (!isVideo(asset)) return asset;
    const headers = new Headers(asset.headers);
    headers.set("Accept-Ranges", "bytes");
    return new Response(null, { status: 200, headers });
  }
  if (request.method !== "GET") return assets.fetch(request);

  const rangeHeader = request.headers.get("Range");
  const upstreamHeaders = new Headers(request.headers);
  upstreamHeaders.delete("Range");
  upstreamHeaders.delete("If-Range");
  const asset = await assets.fetch(new Request(request.url, { method: "GET", headers: upstreamHeaders }));
  if (!isVideo(asset)) return asset;

  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");

  const ifRange = request.headers.get("If-Range");
  const etag = asset.headers.get("ETag");
  if (!rangeHeader || (ifRange && ifRange !== etag)) return new Response(asset.body, { status: 200, headers });

  let body = asset.body;
  let size = Number(asset.headers.get("Content-Length") ?? NaN);
  if (!Number.isFinite(size)) {
    const buffer = await asset.arrayBuffer();
    size = buffer.byteLength;
    body = new Response(buffer).body;
    headers.set("Content-Length", String(size));
  }

  const range = parseRange(rangeHeader, size);
  if (range === null) return new Response(body, { status: 200, headers });
  if (range === "unsatisfiable") {
    body?.cancel().catch(() => {});
    headers.delete("Content-Length");
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }

  const length = range.end - range.start + 1;
  headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
  headers.set("Content-Length", String(length));
  return new Response(withLength(sliceStream(body, range.start, range.end), length), { status: 206, headers });
}
