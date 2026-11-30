// Vérifie la section Parcours : texte dans le HTML, ligne qui se trace au défilement, rendu à plusieurs hauteurs.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const page = await launch({ width: 1916, height: 836, profile: dir + "profile-check" });
try {
  for (let i = 0; i < 20; i++) {
    try { await page.goto("http://localhost:3100/", 5000); break; } catch { await page.sleep(500); }
  }
  const top = await page.eval(`document.getElementById('parcours').getBoundingClientRect().top + scrollY`);
  const height = await page.eval(`document.getElementById('parcours').offsetHeight`);
  console.log("parcours : début", Math.round(top), "hauteur", height);
  for (const [name, y] of [["a-transition", top - 500], ["b-debut", top - 60], ["c-milieu", top + height * 0.4], ["d-fin", top + height - 836]]) {
    await page.eval(`scrollTo(0, ${Math.round(y)})`);
    await page.sleep(1200);
    const line = await page.eval(`getComputedStyle(document.querySelector('#parcours span[aria-hidden]')).transform`);
    console.log(name, "ligne :", line);
    await page.shot(dir + `out/11-parcours-${name}.png`);
  }
} finally {
  await page.close();
}
