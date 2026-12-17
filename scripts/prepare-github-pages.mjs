import { readFile, writeFile } from "node:fs/promises";

const output = new URL("../dist/public/", import.meta.url);
const indexUrl = new URL("index.html", output);
let html = await readFile(indexUrl, "utf8");

// This template's Manus analytics endpoint is not available on GitHub Pages.
// Do not publish a broken external-platform analytics request.
html = html.replace(
  /\s*<script\b(?=[^>]*\bsrc=["'][^"']*\/umami["'])[^>]*>[\s\S]*?<\/script>/gi,
  "",
);
await writeFile(indexUrl, html);
await writeFile(new URL("404.html", output), html);
await writeFile(new URL(".nojekyll", output), "");
console.log("GitHub Pages output ready: dist/public (including 404.html and .nojekyll).");
