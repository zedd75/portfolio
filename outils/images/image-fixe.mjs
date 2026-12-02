// Fabrique l'image fixe « paysage » (mode sans animation) à partir de l'original d'Omar (Astra, 3840 × 1920) :
// réduite à 2000 × 1000, l'étoile dorée de la queue effacée, encodée en WebP.
// Pourquoi effacer l'étoile : l'étoile du Skill-MCP SEO/GEO est dessinée par le site, plus bas à droite
// (demande d'Omar, 02/12 : sur la queue dorée, elle et son nom se perdaient). Sinon il y aurait deux étoiles.
// Usage : node outils/images/image-fixe.mjs <comete-4K.png> public/stills/comete-paysage.webp [qualité]
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const [, , source, output, quality = "88"] = process.argv;
if (!source || !output) {
  console.error("Usage : node outils/images/image-fixe.mjs <comete-4K.png> <sortie.webp> [qualité]");
  process.exit(1);
}

const WIDTH = 2000;
const HEIGHT = 1000;
/* Centre de l'étoile dorée (pixels de l'image réduite). */
const STAR = [825.5, 388.5];
/* On recopie la queue un peu plus loin, le long de son fil (elle descend doucement vers la droite). */
const CLONE = [-120, -18];

const { data, info } = await sharp(source)
  .resize(WIDTH, HEIGHT)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const out = Buffer.from(data);

const smooth = (edge0, edge1, x) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/*
 * Masque en croix aux bords adoucis : le cœur lumineux (disque) et les deux rayons fins
 * (vertical et horizontal). Seuls ces pixels sont remplacés, le reste de la queue est intact.
 */
const [cx, cy] = STAR;
for (let y = Math.floor(cy - 60); y <= cy + 60; y++) {
  for (let x = Math.floor(cx - 66); x <= cx + 66; x++) {
    const ax = Math.abs(x - cx);
    const ay = Math.abs(y - cy);
    const disk = 1 - smooth(18, 34, Math.hypot(ax, ay));
    const vertical = (1 - smooth(3, 7, ax)) * (1 - smooth(46, 56, ay));
    const horizontal = (1 - smooth(3, 7, ay)) * (1 - smooth(50, 62, ax));
    const m = Math.max(disk, vertical, horizontal);
    if (m <= 0) continue;
    const i = (y * info.width + x) * info.channels;
    const j = ((y + CLONE[1]) * info.width + (x + CLONE[0])) * info.channels;
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(data[i + c] * (1 - m) + data[j + c] * m);
  }
}

const result = await sharp(out, { raw: info }).webp({ quality: Number(quality), effort: 6 }).toFile(output);
console.log(`${output} : ${result.width} × ${result.height}, ${Math.round(result.size / 1024)} Ko`);
