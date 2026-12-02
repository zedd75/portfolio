// Capture la fenêtre Luminaa et la page Contact (contrôle des textes).
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const page = await launch({ width: 1600, height: 900, profile: dir + "profile-check" });
try {
  for (let i = 0; i < 20; i++) {
    try { await page.goto("http://localhost:3100/", 1000); break; } catch { await page.sleep(500); }
  }
  await page.sleep(9000);
  await page.eval(`document.querySelector('button[aria-controls="luminaa"]').click()`);
  await page.sleep(4000);
  await page.shot(dir + "out/99-luminaa-ia.png");
  await page.goto("http://localhost:3100/contact", 4000);
  await page.shot(dir + "out/99-contact-texte.png");
} finally {
  await page.close();
}
