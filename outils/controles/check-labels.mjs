// Noms des projets dans la 3D, sur téléphone (debout et couché) : capture à plusieurs tailles
// d'écran et liste des chevauchements des noms entre eux, avec le logo CometStudio et avec
// le texte de l'accroche ; signale aussi ce qui sort de l'écran.
// Les tailles reprennent des écrans courants, barres du navigateur déduites.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const sizes = [
  { name: "390x664", width: 390, height: 664 }, // iPhone 12-15, barres de Chrome affichées
  { name: "390x844", width: 390, height: 844 }, // même téléphone, plein écran
  { name: "375x560", width: 375, height: 560 }, // petit iPhone (SE), barres affichées
  { name: "430x800", width: 430, height: 800 }, // grand téléphone
  { name: "750x334", width: 750, height: 334, landscape: true }, // iPhone couché, barres affichées
  { name: "844x390", width: 844, height: 390, landscape: true }, // iPhone couché, plein écran
  { name: "667x300", width: 667, height: 300, landscape: true }, // petit iPhone couché
  { name: "932x400", width: 932, height: 400, landscape: true }, // grand téléphone couché
];

/* Rectangles à l'écran de chaque nom et du logo, calculés dans la page. */
const MEASURE = `(() => {
  const box = (el, scene) => {
    const r = el.getBoundingClientRect();
    return { name: (el.textContent || el.alt).trim().slice(0, 24), scene, x: r.left, y: r.top, w: r.width, h: r.height };
  };
  /* Pour le texte, on mesure les lignes réelles (pas le bloc entier, plus large que le texte). */
  const text = (el) => { const range = document.createRange(); range.selectNodeContents(el); const r = range.getBoundingClientRect(); return { name: el.textContent.trim().slice(0, 24), scene: false, x: r.left, y: r.top, w: r.width, h: r.height }; };
  const boxes = [
    ...[...document.querySelectorAll('.scene-label, .scene-logo img')].map((el) => box(el, true)),
    ...[...document.querySelectorAll('.hero__kicker, .hero__title, .hero__role, .hero__links a, .hero__links button, .hero__label')].map(text),
  ];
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
      screenOrientation: size.landscape ? { type: "landscapePrimary", angle: 90 } : { type: "portraitPrimary", angle: 0 },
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
        if ((boxes[i].scene || boxes[j].scene) && overlap(boxes[i], boxes[j]) > 0) hits.push(`${boxes[i].name} / ${boxes[j].name}`);
    const outside = boxes.filter((b) => b.x < 0 || b.x + b.w > size.width || b.y < 0).map((b) => b.name);
    console.log(`${size.name} : chevauchements = ${hits.length ? hits.join(", ") : "aucun"}` +
      (outside.length ? ` ; hors écran = ${outside.join(", ")}` : ""));
    await page.shot(dir + `out/70-noms-${size.name}.png`);
  } finally {
    await page.close();
  }
}
