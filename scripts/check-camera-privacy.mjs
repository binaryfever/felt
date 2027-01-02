#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const cameraDir = join(root, "src/felt/camera");

const forbiddenPatterns = [
  { name: "MediaRecorder", re: /\bMediaRecorder\b/ },
  { name: "localStorage", re: /\blocalStorage\b/ },
  { name: "sessionStorage", re: /\bsessionStorage\b/ },
  { name: "indexedDB", re: /\bindexedDB\b/ },
  { name: "document.cookie", re: /\bdocument\.cookie\b/ },
  { name: "fetch", re: /\bfetch\s*\(/ },
  { name: "XMLHttpRequest", re: /\bXMLHttpRequest\b/ },
  { name: "sendBeacon", re: /\bsendBeacon\b/ },
];

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (/\.(ts|tsx|mjs|js)$/.test(name)) files.push(path);
  }
  return files;
}

function fail(message) {
  console.error(`check-camera-privacy: ${message}`);
  process.exit(1);
}

const files = walk(cameraDir);
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const { name, re } of forbiddenPatterns) {
    if (re.test(text)) {
      fail(`${relative(root, file)} references forbidden ${name}`);
    }
  }
  if (/\bcaptureStream\b/.test(text) && !file.endsWith("captureWatchThumb.ts")) {
    fail(`${relative(root, file)} uses captureStream for recording`);
  }
}

console.log("check-camera-privacy: camera flow sources are clean");