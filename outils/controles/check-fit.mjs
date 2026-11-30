// Vérifie que chaque fenêtre de projet tient dans l'écran, sans défilement, à plusieurs tailles.
import { launch } from "./cdp.mjs";
const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const sizes = [[1916, 836], [1440, 900], [1366, 768], [1280, 720]];
for (const [width, height] of sizes) {
  const page = await launch({ width, height, profile: dir + "profile-check" });
  try {
    for (let i = 0; i < 20; i++) {
      try { await page.goto("http://localhost:3100/", 5000); break; } catch { await page.sleep(500); }
    }
    for (const id of ["cometstudio", "luminaa"]) {
      await page.eval(`document.querySelector('[aria-controls=${id}]').click()`);
      await page.sleep(2200);
      const r = await page.eval(`(() => { const p = document.getElementById('${id}'); const v = p.querySelector('.panel__player').getBoundingClientRect(); const c = p.querySelector('.panel__close').getBoundingClientRect(); return JSON.stringify({ defile: p.scrollHeight > p.clientHeight + 1, fenetre: p.clientWidth + 'x' + p.clientHeight, video: Math.round(v.width) + 'x' + Math.round(v.height), fermer: c.bottom <= innerHeight }); })()`);
      console.log(`${width}x${height} ${id}`, r);
      if (width === 1916) await page.shot(dir + `out/09-${id}-${width}.png`);
      await page.eval(`document.querySelector('[aria-controls=${id}]').click()`);
      await page.sleep(1500);
    }
  } finally {
    await page.close();
  }
}
