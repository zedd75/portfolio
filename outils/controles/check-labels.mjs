// Noms des projets dans la 3D, sur téléphone : capture à plusieurs tailles d'écran
// et liste des chevauchements entre étiquettes (et avec le logo CometStudio).
// Les tailles reprennent des écrans courants, barres du navigateur déduites.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const sizes = [
  { name: "390x664", width: 390, height: 664 }, // iPhone 12-15, barres de Chrome affichées
  { name: "390x844", width: 390, height: 844 }, // même téléphone, plein écran
  { name: "375x560", width: 375, height: 560 }, // petit iPhone (SE), barres affichées
  { name: "430x800", width: 430, height: 800 }, // grand téléphone
];

/* Rectangles à l'écran de chaque nom et du logo, calculés dans la page. */
const MEASURE = `(() => {
  const boxes = [...document.querySelectorAll('.scene-label, .scene-logo img')].map((el) => {
    const r = el.getBoundingClientRect();
    return { name: el.textContent || el.alt, x: r.left, y: r.top, w: r.width, h: r.height };
  });
  return JSON.stringify(boxes);
})()`;

const overlap = (a, b) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/* Option : node check-labels.mjs 390x664 pour ne tester qu'une taille (réglage plus rapide). */
const only = process.argv[2];
for (const size of sizes.filter((s) => !only || s.name === only)) {
  const page = await launch({ width: size.width, height: size.height, profile: dir + "profile-check" });
  try {
    await page.send("Emulation.setDeviceMetricsOverride", {
      width: size.width, height: size.height, deviceScaleFactor: 3, mobile: true,
      screenWidth: size.width, screenHeight: size.height,
    });
    await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    for (let i = 0; i < 20; i++) {
      try { await page.goto("http://localhost:3100/", 8000); break; } catch { await page.sleep(500); }
    }
    await page.sleep(4000);
    const boxes = JSON.parse(await page.eval(MEASURE));
    const hits = [];
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++)
        if (overlap(boxes[i], boxes[j]) > 0) hits.push(`${boxes[i].name} / ${boxes[j].name}`);
    const outside = boxes.filter((b) => b.x < 0 || b.x + b.w > size.width).map((b) => b.name);
    console.log(`${size.name} : chevauchements = ${hits.length ? hits.join(", ") : "aucun"}` +
      (outside.length ? ` ; hors écran = ${outside.join(", ")}` : ""));
    await page.shot(dir + `out/70-noms-${size.name}.png`);
  } finally {
    await page.close();
  }
}
