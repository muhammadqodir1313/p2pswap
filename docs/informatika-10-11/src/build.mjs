// Joins the sources into one offline page: node build.mjs
import { readFileSync, writeFileSync } from "node:fs";
const read = f => readFileSync(new URL(f, import.meta.url), "utf8");
export const FILES = ["core.js", "d1.js", "d2.js", "d3.js", "l1.js", "l2.js", "l3.js", "app.js"];
// "</script" inside a string would close the inline script early.
const js = FILES.map(read).join("\n").replace(/<\/script/gi, "<\\/script");
const html = `<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Informatika 10–11</title>
<link rel="icon" href="data:,">
<style>
${read("style.css")}</style>
</head>
<body>
<a class="skip" href="#main" onclick="event.preventDefault();document.querySelector('h1').focus()">Asosiy qismga o‘tish</a>
<header class="top"><div><strong>Informatika 10–11</strong><a href="#/">Mundarija</a><a href="#/reja">Darslar rejasi</a><button type="button" class="btn small" id="big" aria-pressed="false">Katta ekran</button></div></header>
<main id="main"></main>
<noscript>Sahifa ishlashi uchun brauzerda JavaScript yoqilgan bo‘lishi kerak.</noscript>
<script>
"use strict";
${js}
</script>
</body>
</html>
`;
writeFileSync(new URL("../informatika-10-11.html", import.meta.url), html);
console.log("informatika-10-11.html", Math.round(html.length / 1024) + " KB");
