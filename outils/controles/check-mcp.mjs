// Vérifie les deux étoiles MCP : position dans la queue dorée, clic réel, zoom, fenêtre.
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const click = async (page, x, y) => {
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    await page.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
  }
};
const page = await launch({ width: 1916, height: 836, profile: dir + "profile-check" });
try {
  for (let i = 0; i < 20; i++) {
    try { await page.goto("http://localhost:3100/?debug", 6500); break; } catch { await page.sleep(500); }
  }
  await page.shot(dir + "out/12-mcp-vue.png");
  for (const [id, label] of [["seogeo", "Skill-MCP SEO/GEO"], ["immo", "MCP Immo"]]) {
    const at = await page.eval(`(() => { const l = [...document.querySelectorAll('.scene-label')].find((e) => e.textContent === '${label}'); const m = /translate3d\\(([\\d.-]+)px, ([\\d.-]+)px/.exec(l.style.transform); return { x: +m[1], y: +m[2] }; })()`);
    console.log(label, "à l'écran :", at);
    await click(page, at.x, at.y);
    await page.sleep(4500);
    const r = await page.eval(`(() => { const p = document.getElementById('${id}'); return JSON.stringify({ ouvert: p.dataset.open, defile: p.scrollHeight > p.clientHeight + 1, fenetre: p.clientWidth + 'x' + p.clientHeight }); })()`);
    console.log(label, r);
    await page.shot(dir + `out/12-mcp-${id}.png`);
    await page.eval(`document.querySelector('#${id} .panel__close').click()`);
    await page.sleep(3000);
  }
} finally {
  await page.close();
}
