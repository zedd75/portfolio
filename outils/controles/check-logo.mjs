// Vérifie le logo CometStudio au-dessus de la comète : rendu animé et fixe, clic sur le logo, clic sur le noyau.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const click = async (page, x, y) => {
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    await page.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
  }
};
for (const [mode, query] of [["anime", "?debug"], ["fixe", "?debug&still"]]) {
  const page = await launch({ width: 1916, height: 836, profile: dir + "profile-check" });
  try {
    for (let i = 0; i < 20; i++) {
      try { await page.goto("http://localhost:3100/" + query, 6500); break; } catch { await page.sleep(500); }
    }
    await page.shot(dir + `out/10-logo-${mode}.png`);
    const box = await page.eval(`JSON.stringify((() => { const r = document.querySelector('.scene-logo img').getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; })())`);
    console.log(mode, "logo", box);
    const b = JSON.parse(box);
    await click(page, b.x + b.w / 2, b.y + b.h / 2);
    await page.sleep(1500);
    console.log(mode, "clic logo → ouvert :", await page.eval(`document.getElementById('cometstudio').dataset.open`));
    await page.eval(`document.querySelector('#cometstudio .panel__close').click()`);
    await page.sleep(2500);
    if (mode === "anime") {
      /* Le noyau est sous le logo : un clic dans la scène 3D doit aussi ouvrir. */
      const nb = JSON.parse(await page.eval(`JSON.stringify((() => { const r = document.querySelector('.scene-logo img').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.bottom + 70 }; })())`));
      await click(page, nb.x, nb.y);
      await page.sleep(1500);
      console.log(mode, "clic noyau → ouvert :", await page.eval(`document.getElementById('cometstudio').dataset.open`));
    }
  } finally {
    await page.close();
  }
}
