// tiempos.mjs — saca de escena.js los instantes de la animación (window.TIEMPOS) para que sonido.py los use: node tiempos.mjs
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const aqui = path.dirname(new URL(import.meta.url).pathname), puppeteer = createRequire(path.join(aqui, "../../toolkit/escena3d/package.json"))("puppeteer-core");
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox", "--allow-file-access-from-files", "--disable-web-security"] }), p = await b.newPage();
await p.evaluateOnNewDocument(`window.TIM = ${fs.readFileSync(path.join(aqui, "timings.json"), "utf8")};`); await p.goto("file://" + path.join(aqui, "escena.html")); await p.waitForFunction("window.listo === true");
fs.writeFileSync(path.join(aqui, "tiempos_escena.json"), JSON.stringify(await p.evaluate("window.TIEMPOS"), null, 1)); await b.close(); console.log("tiempos_escena.json");
