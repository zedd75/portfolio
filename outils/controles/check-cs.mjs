// Vérifie la comète CometStudio : clic dans la scène, zoom, fenêtre, vidéo, tenue à l'écran.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
for (const [width, height] of [[1916, 836], [1366, 768]]) {
  const page = await launch({ width, height, profile: dir + "profile-check" });
  try {
    for (let i = 0; i < 20; i++) {
      try { await page.goto("http://localhost:3100/?debug", 6000); break; } catch { await page.sleep(500); }
    }
    /* Vrai clic de souris sur le noyau de la comète (position projetée à l'écran). */
    const at = await page.eval(`(() => { const l = [...document.querySelectorAll('.scene-label')].find((e) => e.textContent === 'CometStudio'); const m = /translate3d\\(([\\d.]+)px, ([\\d.]+)px/.exec(l.style.transform); return { x: +m[1], y: +m[2] }; })()`);
    for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
      await page.send("Input.dispatchMouseEvent", { type, x: at.x, y: at.y, button: "left", clickCount: 1 });
    }
    await page.sleep(5000);
    const r = await page.eval(`(() => { const p = document.getElementById('cometstudio'); const v = p.querySelector('video'); return JSON.stringify({ ouvert: p.dataset.open, video: !v.paused, defile: p.scrollHeight > p.clientHeight + 1, fenetre: p.clientWidth + 'x' + p.clientHeight, lecteur: Math.round(p.querySelector('.panel__player').getBoundingClientRect().width), liens: [...p.querySelectorAll('.panel__link')].map((a) => a.href) }); })()`);
    console.log(`${width}x${height}`, r);
    await page.shot(dir + `out/08-cometstudio-${width}.png`);
  } finally {
    await page.close();
  }
}
