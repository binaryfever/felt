#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const tokensCss = readFileSync(join(root, "src/styles/felt-tokens.css"), "utf8");
const tokensTs = readFileSync(join(root, "src/felt/tokens.ts"), "utf8");

const expected = [
  ["--color-ground", "#ffffff"],
  ["--color-surface", "#ffffff"],
  ["--color-surface-2", "#f4f3f5"],
  ["--color-ink", "#17171a"],
  ["--color-ink-2", "#45454d"],
  ["--color-ink-3", "#5e5e68"],
  ["--color-border", "#e7e6ea"],
  ["--color-accent", "#e5175b"],
  ["--color-accent-hover", "#c4124d"],
  ["--color-on-accent", "#ffffff"],
  ["--color-accent-text", "#c4124d"],
  ["--color-accent-tint", "#fce8ef"],
  ["--cast-pink", "#ff4a79"],
  ["--cast-peach", "#ffab77"],
  ["--cast-mint", "#3ecfa8"],
  ["--cast-coral", "#ff8a5b"],
  ["--radius-button", "999px"],
  ["--radius-card", "16px"],
  ["--radius-tile", "10px"],
  ["--radius-chip", "6px"],
  ["--radius-badge", "5px"],
  ["--radius-full", "999px"],
  ["--radius-bar", "3px"],
  ["--space-2", "2px"],
  ["--space-4", "4px"],
  ["--space-8", "8px"],
  ["--space-16", "16px"],
  ["--space-24", "24px"],
  ["--space-120", "120px"],
];

function fail(message) {
  console.error(message);
  process.exit(1);
}

for (const [name, value] of expected) {
  const pattern = new RegExp(`${name}:\\s*${value.replace("#", "#")}`, "i");
  if (!pattern.test(tokensCss)) fail(`token ${name} is not ${value} in felt-tokens.css`);
}

if (!tokensTs.includes('name: "color/accent"')) fail("tokens.ts is missing color/accent");
if ((tokensTs.match(/name: "/g) || []).length !== 49) {
  fail(`tokens.ts should list 49 Figma variables, found ${(tokensTs.match(/name: "/g) || []).length}`);
}

const scanRoots = [
  join(root, "src/styles/felt-tokens.css"),
  join(root, "src/styles/felt.css"),
  join(root, "src/felt"),
];

const forbidden = [
  { name: "yellow", re: /#(?:ff0|ffff00|ffd700|f5c518|ffe566)\b/i },
  { name: "purple", re: /#(?:800080|6b21a8|7c3aed|a855f7)\b/i },
  { name: "cream", re: /#f2ede6\b/i },
  { name: "terracotta", re: /#(?:e8a87c|d4905e|f0bb92)\b/i },
  { name: "gradient", re: /(?:linear|radial)-gradient\(/i },
];

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

const files = [];
for (const path of scanRoots) {
  if (statSync(path).isDirectory()) walk(path, files);
  else files.push(path);
}

for (const file of files) {
  if (!/\.(css|ts|tsx)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  for (const rule of forbidden) {
    if (rule.name === "gradient") {
      const lines = text.split("\n").filter((line) => rule.re.test(line));
      const banned = lines.filter((line) => !line.includes("--overlay-video-"));
      if (banned.length) fail(`${relative(root, file)} contains forbidden ${rule.name}`);
      continue;
    }
    if (rule.re.test(text)) fail(`${relative(root, file)} contains forbidden ${rule.name}`);
  }
}

const design = readFileSync(join(root, "DESIGN.md"), "utf8");
if (!design.startsWith("# Felt · brand handoff")) fail("DESIGN.md is not the brand handoff spec");

console.log("check-felt-tokens: 49 tokens present, no forbidden colors in tokens or components");
