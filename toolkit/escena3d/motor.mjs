// motor.mjs — renderiza una escena 3D (HTML + Three.js) fotograma a fotograma con Chrome headless.
//
//   node motor.mjs <escena.html> <salida.mp4> [--fps 30] [--w 1080] [--h 1920]
//   node motor.mjs <escena.html> --stills 0.5,3,8.2 [--out carpeta]    -> PNG de esos instantes (revisión)
//   Opciones (22-dic):
//     --rango 4,9     solo ese tramo (s): para rehacer o probar un plano sin repetir el vídeo entero
//     --escala 0.5    borrador a media resolución (mucho más rápido): el "animatic" antes del render final
//     --mb 3          desenfoque de movimiento real: promedia 3 instantes por fotograma (obturador de 180º);
//                     multiplica el tiempo por 3 -> úsalo en el render final si el tiempo lo permite
//
// La escena debe definir window.DURACION (s), window.listo (true cuando ha cargado) y window.renderAt(t).
// Si junto a la escena hay timings.json, se inyecta como window.TIM antes de cargar.
// Cada fotograma se dibuja de forma determinista para su instante: movimiento perfectamente fluido.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import puppeteer from "puppeteer-core";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const html = path.resolve(args[0]);
const fps = +opt("--fps", 30), W = +opt("--w", 1080), H = +opt("--h", 1920);
const stills = opt("--stills", null);
const escala = +opt("--escala", 1), MB = Math.max(1, +opt("--mb", 1));
const rango = opt("--rango", null)?.split(",").map(Number);
const out = stills ? null : path.resolve(args[1]);
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";

const browser = await puppeteer.launch({
  executablePath: CHROME,
  args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files",
         "--disable-web-security", "--hide-scrollbars", "--font-render-hinting=none"],
});
const page = await browser.newPage();
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warn") console.log("[escena]", m.text()); });
page.on("pageerror", (e) => console.log("[escena error]", e.message));
await page.setViewport({ width: W, height: H, deviceScaleFactor: escala });
const tim = path.join(path.dirname(html), "timings.json");
if (fs.existsSync(tim)) await page.evaluateOnNewDocument(`window.TIM = ${fs.readFileSync(tim, "utf8")};`);
await page.evaluateOnNewDocument(`window.MB = ${stills ? 1 : MB};`); // la escena puede ahorrar antialias y toques si va a promediar N submuestras (cine_noche.js)
await page.goto("file://" + html);
await page.waitForFunction("window.listo === true", { timeout: 60000 });
await page.evaluate("document.fonts.ready");
const dur = await page.evaluate("window.DURACION");

if (stills) {
  const dir = path.resolve(opt("--out", path.join(path.dirname(html), "stills")));
  fs.mkdirSync(dir, { recursive: true });
  for (const s of stills.split(",").map(Number)) {
    await page.evaluate((t) => window.renderAt(t), s);
    await page.screenshot({ path: path.join(dir, `t${s.toFixed(2)}.png`) });
  }
  console.log("stills ->", dir);
} else {
  const tmp = out.replace(/\.mp4$/, ".tmp.mp4");
  const mezcla = MB > 1 ? ["-vf", `tmix=frames=${MB},select='eq(mod(n\\,${MB})\\,${MB - 1})',setpts=N/${fps}/TB`] : [];
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps * MB), "-c:v", "mjpeg",
    "-i", "-", ...mezcla, "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(fps), tmp],
    { stdio: ["pipe", "inherit", "inherit"] });
  const ini = rango ? rango[0] : 0, fin = rango ? Math.min(rango[1], dur) : dur;
  const N = Math.round((fin - ini) * fps), t0 = Date.now();
  for (let f = 0; f < N; f++) {
    for (let k = 0; k < MB; k++) {
      await page.evaluate((t) => window.renderAt(t), ini + f / fps + (k / MB) * (0.5 / fps));
      const buf = await page.screenshot({ type: "jpeg", quality: 92, optimizeForSpeed: true });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    }
    if (f % 90 === 0) console.log(`fotograma ${f}/${N}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  ff.stdin.end();
  const code = await new Promise((r) => ff.on("close", r));
  if (code !== 0) { console.error("ffmpeg falló"); process.exit(1); }
  fs.renameSync(tmp, out);
  console.log(`listo: ${out}  ${N} fotogramas en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
await browser.close();
