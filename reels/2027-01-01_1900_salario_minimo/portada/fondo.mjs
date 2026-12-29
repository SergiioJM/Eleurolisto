// fondo.mjs — fondo de la portada: node portada/fondo.mjs → portada/fondo.jpg (escena.html?portada=1)
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const aqui = path.dirname(new URL(import.meta.url).pathname), puppeteer = createRequire(path.join(aqui, "../../../toolkit/escena3d/package.json"))("puppeteer-core");
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox", "--allow-file-access-from-files", "--disable-web-security", "--hide-scrollbars"] }), p = await b.newPage(); p.on("pageerror", (e) => console.log("[escena error]", e.message));
await p.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 }); await p.evaluateOnNewDocument(`window.TIM = ${fs.readFileSync(path.join(aqui, "../timings.json"), "utf8")};`); await p.goto("file://" + path.join(aqui, "../escena.html") + "?portada=1"); await p.waitForFunction("window.listo === true"); await p.evaluate("window.renderAt(0)");
await p.screenshot({ path: path.join(aqui, "fondo.jpg"), type: "jpeg", quality: 95 }); await b.close(); console.log("fondo.jpg");
