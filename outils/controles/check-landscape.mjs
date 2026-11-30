// Téléphone tenu couché (paysage) : fenêtres de projets, taille de la vidéo et « Agrandir ».
// Les tailles reprennent des écrans courants, barres du navigateur déduites.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const sizes = [
  { name: "750x334", width: 750, height: 334 }, // iPhone 12-15 couché, barres de Chrome affichées
  { name: "844x390", width: 844, height: 390 }, // même téléphone, plein écran
  { name: "667x300", width: 667, height: 300 }, // petit iPhone (SE) couché, barres affichées
  { name: "932x400", width: 932, height: 400 }, // grand téléphone couché
];
const projects = ["cometstudio", "luminaa"];

/* Mesures dans la page : vidéo, fenêtre, débordements horizontaux. */
const MEASURE = (id) => `(() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  const panel = document.getElementById('${id}');
  const overlay = document.querySelector('[role=dialog][aria-modal=true]');
  return JSON.stringify({
    fenetre: r(panel),
    video: r(panel?.querySelector('video')),
    grand: overlay ? r(overlay.querySelector('video')) : null,
    pageTropLarge: document.documentElement.scrollWidth > innerWidth,
  });
})()`;

const only = process.argv[2];
for (const size of sizes.filter((s) => !only || s.name === only)) {
  const page = await launch({ width: size.width, height: size.height, profile: dir + "profile-check" });
  try {
    await page.send("Emulation.setDeviceMetricsOverride", {
      width: size.width, height: size.height, deviceScaleFactor: 3, mobile: true,
      screenWidth: size.width, screenHeight: size.height,
      screenOrientation: { type: "landscapePrimary", angle: 90 },
    });
    await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    for (let i = 0; i < 20; i++) {
      try { await page.goto("http://localhost:3100/", 8000); break; } catch { await page.sleep(500); }
    }
    await page.sleep(2500);
    for (const id of projects) {
      await page.eval(`document.querySelector('[aria-controls=${id}]').click()`);
      await page.sleep(2500);
      console.log(`${size.name} ${id} ouvert :`, await page.eval(MEASURE(id)));
      await page.shot(dir + `out/80-couche-${size.name}-${id}.png`);
      await page.eval(`document.querySelector('#${id} [aria-label="Agrandir la vidéo"]')?.click()`);
      await page.sleep(800);
      console.log(`${size.name} ${id} agrandi :`, await page.eval(MEASURE(id)));
      await page.shot(dir + `out/81-couche-${size.name}-${id}-grand.png`);
      /* Échap referme le grand format, puis la fenêtre. */
      await page.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      await page.sleep(300);
      await page.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
      await page.sleep(1500);
    }
  } finally {
    await page.close();
  }
}
