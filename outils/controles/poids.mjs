// Mesure le poids téléchargé à la première visite (navigateur neuf, carte graphique, mode animé).
// Un seul chargement : ne jamais lancer en boucle sur le site en ligne (protection Vercel).
// node outils/controles/poids.mjs [adresse]
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { launch } from "./cdp.mjs";

const url = process.argv[2] ?? "https://omarbenachour.vercel.app/";
const page = await launch({ width: 1600, height: 900, profile: mkdtempSync(path.join(tmpdir(), "poids-")) });
const sizes = new Map();
const types = new Map();
page.on("Network.responseReceived", (p) => types.set(p.requestId, p.type));
page.on("Network.loadingFinished", (p) => sizes.set(p.requestId, p.encodedDataLength));
try {
  await page.send("Network.enable");
  await page.send("Network.setCacheDisabled", { cacheDisabled: true });
  await page.goto(url, 15000);
  const mode = await page.eval(`document.querySelector('.still-scene') ? 'image fixe' : 'animé'`);
  const byType = {};
  let total = 0;
  for (const [id, n] of sizes) {
    total += n;
    const t = types.get(id) ?? "Other";
    byType[t] = (byType[t] ?? 0) + n;
  }
  const ko = (n) => Math.round(n / 1024);
  console.log(`mode : ${mode} — total : ${ko(total)} Ko`);
  for (const [t, n] of Object.entries(byType).sort((a, b) => b[1] - a[1])) console.log(`  ${t} : ${ko(n)} Ko`);
} finally {
  await page.close();
}
