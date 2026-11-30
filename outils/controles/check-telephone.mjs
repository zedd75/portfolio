// Tour complet du site sur téléphone, en hauteur et couché : accueil, chaque fenêtre de projet
// (zoom sur l'objet, bas de la fenêtre atteignable, bouton Fermer visible), parcours.
// Signale les débordements horizontaux et les éléments hors de l'écran.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const sizes = [
  { name: "390x664", width: 390, height: 664, landscape: false },
  { name: "750x334", width: 750, height: 334, landscape: true },
];
const projects = ["cometstudio", "seogeo", "immo", "luminaa"];

const CHECK = (id) => `(() => {
  const panel = document.getElementById('${id}');
  panel.scrollTop = panel.scrollHeight;
  const b = panel.getBoundingClientRect();
  const close = panel.querySelector('.panel__close')?.getBoundingClientRect();
  return JSON.stringify({
    fenetre: Math.round(b.width) + 'x' + Math.round(b.height),
    dansEcran: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight,
    fermerVisible: !!close && close.bottom <= innerHeight && close.top >= 0,
    debordeX: panel.scrollWidth > panel.clientWidth + 1,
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
      screenOrientation: size.landscape ? { type: "landscapePrimary", angle: 90 } : { type: "portraitPrimary", angle: 0 },
    });
    await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    for (let i = 0; i < 20; i++) {
      try { await page.goto("http://localhost:3100/", 8000); break; } catch { await page.sleep(500); }
    }
    await page.sleep(3000);
    console.log(`${size.name} accueil : page trop large =`, await page.eval("document.documentElement.scrollWidth > innerWidth"));
    await page.shot(dir + `out/90-tel-${size.name}-accueil.png`);
    for (const id of projects) {
      await page.eval(`document.querySelector('[aria-controls=${id}]').click()`);
      await page.sleep(3500);
      await page.shot(dir + `out/91-tel-${size.name}-${id}-haut.png`);
      console.log(`${size.name} ${id} :`, await page.eval(CHECK(id)));
      await page.sleep(400);
      await page.shot(dir + `out/92-tel-${size.name}-${id}-bas.png`);
      await page.eval(`document.querySelector('#${id} .panel__close').click()`);
      await page.sleep(2500);
    }
    /* Parcours : on descend jusqu'au milieu de la section. */
    await page.eval("document.getElementById('parcours').scrollIntoView(); scrollBy(0, innerHeight)");
    await page.sleep(1200);
    console.log(`${size.name} parcours : page trop large =`, await page.eval("document.documentElement.scrollWidth > innerWidth"));
    await page.shot(dir + `out/93-tel-${size.name}-parcours.png`);
  } finally {
    await page.close();
  }
}
