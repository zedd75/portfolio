// Vérifie le lecteur vidéo : lecture, barre qui avance, déplacement dans la vidéo, pause,
// agrandissement (même instant), Échap qui réduit sans fermer la fenêtre du projet.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const page = await launch({ width: 1916, height: 836, profile: dir + "profile-check" });
const etat = () => page.eval(`(() => { const v = document.querySelector('[class*=overlay] video') || document.querySelector('#cometstudio video'); const s = (document.querySelector('[class*=overlay]') || document.getElementById('cometstudio')).querySelector('input[type=range]'); return JSON.stringify({ lecture: !v.paused, t: +v.currentTime.toFixed(1), barre: +(+s.value).toFixed(1), max: +(+s.max).toFixed(1), grand: !!document.querySelector('[class*=overlay]'), fenetre: document.getElementById('cometstudio').dataset.open }); })()`);
const clickSel = async (sel, root = "document") => {
  const p = await page.eval(`(() => { const el = ${root}.querySelector(${JSON.stringify(sel)}); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await page.send("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
};
try {
  for (let i = 0; i < 20; i++) {
    try { await page.goto("http://localhost:3100/", 5000); break; } catch { await page.sleep(500); }
  }
  await page.eval("document.querySelector('[aria-controls=cometstudio]').click()");
  await page.sleep(4000);
  console.log("1 lecture auto :", await etat());
  await page.shot(dir + "out/50-lecteur.png");
  /* Déplacement : clic aux trois quarts de la barre. */
  const bar = await page.eval(`(() => { const r = document.querySelector('#cometstudio input[type=range]').getBoundingClientRect(); return { x: r.left + r.width * 0.75, y: r.top + r.height / 2 }; })()`);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await page.send("Input.dispatchMouseEvent", { type, x: bar.x, y: bar.y, button: "left", clickCount: 1 });
  await page.sleep(800);
  console.log("2 après clic à 75 % :", await etat());
  await clickSel("button[aria-label=Pause]", "document.getElementById('cometstudio')");
  await page.sleep(600);
  console.log("3 pause :", await etat());
  await clickSel("button[aria-label='Agrandir la vidéo']", "document.getElementById('cometstudio')");
  await page.sleep(2000);
  console.log("4 agrandi :", await etat());
  await page.shot(dir + "out/51-agrandi.png");
  await page.send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await page.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await page.sleep(1200);
  console.log("5 Échap :", await etat());
} finally {
  await page.close();
}
