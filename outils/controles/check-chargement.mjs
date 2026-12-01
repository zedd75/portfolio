// Vérifie l'écran de chargement à chaque visite, sans mémoire : un ancien verdict « fixe »
// enregistré est effacé et la 3D revient ; au rechargement, l'écran de chargement repasse.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { launch } from "./cdp.mjs";

const url = "http://localhost:3100/";
const page = await launch({ width: 1600, height: 900, profile: mkdtempSync(path.join(tmpdir(), "chargement-")) });
const state = `JSON.stringify({ ecranChargement: !!document.querySelector('.loader'), image: !!document.querySelector('.still-scene'), anime: !!document.querySelector('.stage__canvas canvas'), memoire: localStorage.getItem('rendu-comete'), session: sessionStorage.getItem('chargement-vu') })`;
try {
  for (let i = 0; i < 20; i++) {
    try { await page.goto(url, 800); break; } catch { await page.sleep(500); }
  }
  /* Simule un visiteur qui avait l'ancienne mémoire « image fixe » (14 jours) et l'ancien « déjà vu ». */
  await page.eval(`localStorage.setItem('rendu-comete', JSON.stringify({ mode: 'fixe', at: Date.now() })); sessionStorage.setItem('chargement-vu', '1')`);
  for (const visite of ["visite 1 (ancienne mémoire)", "visite 2 (rechargement)"]) {
    await page.goto(url, 300);
    console.log(visite, "au début :", await page.eval(state));
    await page.sleep(9000);
    console.log(visite, "après 9 s :", await page.eval(state));
  }
} finally {
  await page.close();
}
