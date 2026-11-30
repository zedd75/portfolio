// Vérifie le rendu du soleil Luminaa : vue d'ensemble, puis zoom après clic.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const page = await launch({ width: 1440, height: 900, profile: dir + "profile-check" });
try {
  await page.goto("http://localhost:3100/?debug", 7000);
  console.log("rendu :", await page.eval("document.querySelector('.fps')?.textContent"));
  await page.shot(dir + "out/01-loin.png");
  await page.eval("document.querySelector('.hero__links--projects button').click()");
  await page.sleep(6000);
  await page.shot(dir + "out/02-zoom.png");
  console.log("rendu :", await page.eval("document.querySelector('.fps')?.textContent"));
  /* Même vue sans la fenêtre, pour juger l'étoile seule. */
  await page.eval("document.querySelector('.panel').style.display='none'");
  await page.sleep(500);
  await page.shot(dir + "out/03-zoom-seul.png");
} finally {
  await page.close();
}
