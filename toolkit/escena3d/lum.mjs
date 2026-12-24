// lum.mjs — mide el brillo medio (0–255) de cada fotograma de una escena 3D sin renderizar el vídeo. Lo usa tabla.py.
//   node toolkit/escena3d/lum.mjs reels/<carpeta>/escena.html salida.json [f0 f1]     (sin f0 f1: todo el vídeo)
// Mide el <canvas> a 54x96 (los rótulos HTML no cuentan). La escena necesita DURACION, renderAt(t), listo y un renderer con preserveDrawingBuffer.
import fs from "node:fs"; import path from "node:path"; import puppeteer from "puppeteer-core";
const [html, salida, f0, f1] = process.argv.slice(2), ruta = path.resolve(html), tim = path.join(path.dirname(ruta), "timings.json");
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files", "--disable-web-security", "--hide-scrollbars"] });
const p = await b.newPage(); p.on("pageerror", (e) => console.log("[escena error]", e.message)); await p.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 0.2 });
if (fs.existsSync(tim)) await p.evaluateOnNewDocument(`window.TIM = ${fs.readFileSync(tim, "utf8")};`);
await p.goto("file://" + ruta); await p.waitForFunction("window.listo === true", { timeout: 60000 });
const n = Math.round((await p.evaluate("window.DURACION")) * 30), ini = +(f0 ?? 0), fin = Math.min(+(f1 ?? n), n), out = [];
for (let f = ini; f < fin; f++) out.push(+(await p.evaluate((t) => {
  window.renderAt(t); const k = (window.__k ||= Object.assign(document.createElement("canvas"), { width: 54, height: 96 })), g = k.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(document.querySelector("canvas"), 0, 0, 54, 96);
  const d = g.getImageData(0, 0, 54, 96).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / (54 * 96); }, f / 30)).toFixed(2));
fs.writeFileSync(salida, JSON.stringify({ total: n, ini, brillo: out })); await b.close();
