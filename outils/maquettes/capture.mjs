// Capture une maquette locale : node outils/maquettes/capture.mjs <fichier.html> <sortie.png> [largeur] [hauteur] [ancre]
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launch } from "../controles/cdp.mjs";
const [file, out, w = "1600", h = "1000", hash = ""] = process.argv.slice(2);
const profile = fileURLToPath(new URL("../controles/profile-check", import.meta.url));
const page = await launch({ width: +w, height: +h, profile });
try {
  await page.goto(pathToFileURL(resolve(file)).href + (hash ? "#" + hash : ""), 2500);
  await page.shot(out);
} finally {
  await page.close();
}
