// Vérifie la police des boutons en pilule (Poppins) : fenêtre CometStudio et page Contact.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const page = await launch({ width: 1600, height: 900, profile: dir + "profile-check" });
try {
  for (let i = 0; i < 20; i++) {
    try { await page.goto("http://localhost:3100/", 1000); break; } catch { await page.sleep(500); }
  }
  /* Attend la fin de l'écran de chargement, puis clique le bouton texte « CometStudio » de l'accueil. */
  await page.sleep(9000);
  await page.eval(`[...document.querySelectorAll('button[aria-controls="cometstudio"]')][0].click()`);
  await page.sleep(4000);
  const police = await page.eval(`(() => { const p = document.getElementById('cometstudio'); const a = p.querySelector('.panel__link'); const c = p.querySelector('.panel__close'); return JSON.stringify({ ouvert: p.dataset.open, lien: getComputedStyle(a).fontFamily, fermer: getComputedStyle(c).fontFamily, chargee: document.fonts.check('500 14px ' + getComputedStyle(a).fontFamily.split(',')[0]) }); })()`);
  console.log("fenêtre", police);
  await page.shot(dir + "out/95-pilules-fenetre.png");
  await page.goto("http://localhost:3100/contact", 4000);
  const contact = await page.eval(`getComputedStyle(document.querySelector('button[type=submit]')).fontFamily`);
  console.log("contact", contact);
  await page.shot(dir + "out/96-pilules-contact.png");
} finally {
  await page.close();
}
