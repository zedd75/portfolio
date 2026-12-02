// Captures de l'image fixe (mode sans animation) à plusieurs tailles d'écran, avec la position des noms et de l'étoile dessinée.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const sizes = [
  ["1916x836", 1916, 836],
  ["1440x900", 1440, 900],
  ["1280x720", 1280, 720],
  ["couche-844x390", 844, 390],
];
for (const [name, width, height] of sizes) {
  const page = await launch({ width, height, profile: dir + "profile-check" });
  try {
    for (let i = 0; i < 20; i++) {
      try { await page.goto("http://localhost:3100/?debug&still", 6500); break; } catch { await page.sleep(500); }
    }
    await page.sleep(800);
    await page.shot(dir + `out/fixe-noms-${name}.png`);
    /* Noms : coin haut gauche. Étoile dessinée par le site : son centre. */
    const labels = await page.eval(`JSON.stringify([...document.querySelectorAll('.still-scene .scene-label, .still-scene .still-star')].map((e) => {
      const r = e.getBoundingClientRect();
      return e.classList.contains('still-star')
        ? 'étoile (centre) ' + Math.round(r.x + r.width / 2) + ',' + Math.round(r.y + r.height / 2)
        : e.textContent + ' ' + Math.round(r.x) + ',' + Math.round(r.y);
    }))`);
    console.log(name, labels);
  } finally {
    await page.close();
  }
}
