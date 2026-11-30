// Simule un téléphone (écran 390×844, tactile) sur la carte graphique d'Omar :
// la scène doit être animée, en qualité « téléphone ».
import { launch } from "./cdp.mjs";

const dir = new URL(".", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
const page = await launch({ width: 390, height: 844, profile: dir + "profile-check" });
try {
  await page.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 3, mobile: true, screenWidth: 390, screenHeight: 844 });
  await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await page.send("Emulation.setEmulatedMedia", { features: [{ name: "pointer", value: "coarse" }, { name: "hover", value: "none" }, { name: "prefers-reduced-motion", value: "no-preference" }] });
  for (let i = 0; i < 20; i++) {
    try { await page.goto("http://localhost:3100/?debug", 8000); break; } catch { await page.sleep(500); }
  }
  console.log("pointeur grossier :", await page.eval(`matchMedia('(pointer: coarse)').matches`));
  console.log("compteur :", await page.eval(`document.querySelector('.fps')?.textContent`));
  await page.shot(dir + "out/60-telephone.png");
  await page.sleep(5000);
  console.log("compteur 5 s plus tard :", await page.eval(`document.querySelector('.fps')?.textContent`));
  await page.shot(dir + "out/61-telephone-cadrage.png");
  /* Un clic sur le logo ouvre CometStudio : la comète doit rester visible au-dessus de la fenêtre. */
  await page.eval("document.querySelector('[aria-controls=cometstudio]').click()");
  await page.sleep(4000);
  await page.shot(dir + "out/62-telephone-cometstudio.png");
} finally {
  await page.close();
}
