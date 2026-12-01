// Allège le noyau de comète fourni en .glb (modèle d'Astra) pour le site :
// 1. ne garde que la géométrie et l'image de couleur (la lumière est calculée par notre shader) ;
// 2. retire l'arrière du rocher : le noyau fait toujours face à la caméra, son dos n'est jamais vu ;
// 3. range les sommets en entiers courts (extension standard KHR_mesh_quantization, lue par three.js).
// Usage : node outils/modeles/allege-noyau.mjs <source.glb> public/models/noyau-comete.glb
import { readFileSync, writeFileSync } from "node:fs";

const [source, target] = process.argv.slice(2);
const glb = readFileSync(source);
const jsonLength = glb.readUInt32LE(12);
const json = JSON.parse(glb.toString("utf8", 20, 20 + jsonLength));
const bin = glb.subarray(20 + jsonLength + 8);

const view = (accessorIndex, Type, size) => {
  const accessor = json.accessors[accessorIndex];
  const bufferView = json.bufferViews[accessor.bufferView];
  const offset = (bufferView.byteOffset || 0) + (accessor.byteOffset || 0);
  return new Type(bin.buffer.slice(bin.byteOffset + offset, bin.byteOffset + offset + accessor.count * size * Type.BYTES_PER_ELEMENT));
};
const primitive = json.meshes[0].primitives[0];
const positions = view(primitive.attributes.POSITION, Float32Array, 3);
const normals = view(primitive.attributes.NORMAL, Float32Array, 3);
const uvs = view(primitive.attributes.TEXCOORD_0, Float32Array, 2);
const indices = view(primitive.indices, Uint16Array, 1);
const image = json.images[json.materials[0].pbrMetallicRoughness.baseColorTexture.index];
const imageView = json.bufferViews[image.bufferView];
const imageBytes = bin.subarray(imageView.byteOffset || 0, (imageView.byteOffset || 0) + imageView.byteLength);

/* Centre et échelle : le rocher tient dans [-1, 1] (on le remet à la taille voulue dans la scène). */
const count = positions.length / 3;
const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < count; i++) for (let k = 0; k < 3; k++) {
  min[k] = Math.min(min[k], positions[i * 3 + k]);
  max[k] = Math.max(max[k], positions[i * 3 + k]);
}
const center = min.map((m, k) => (m + max[k]) / 2);
const half = Math.max(...max.map((m, k) => (m - min[k]) / 2));
const unit = (i, k) => (positions[i * 3 + k] - center[k]) / half;

/* Triangles gardés : ceux qui ont au moins un sommet devant (z > -0,25), avec une marge pour la
   silhouette et la légère oscillation du noyau. */
const kept = [];
for (let t = 0; t < indices.length; t += 3) {
  const tri = [indices[t], indices[t + 1], indices[t + 2]];
  if (tri.some((i) => unit(i, 2) > -0.25)) kept.push(...tri);
}
const remap = new Map();
const order = [];
const newIndices = new Uint16Array(kept.length);
kept.forEach((i, n) => {
  if (!remap.has(i)) { remap.set(i, order.length); order.push(i); }
  newIndices[n] = remap.get(i);
});

/* Entiers courts : position int16 (4 composantes pour l'alignement), normale int8, UV uint16. */
const vertexCount = order.length;
const pos = new Int16Array(vertexCount * 4);
const nor = new Int8Array(vertexCount * 4);
const uv = new Uint16Array(vertexCount * 2);
const clamp = (v) => Math.max(-1, Math.min(1, v));
order.forEach((i, n) => {
  for (let k = 0; k < 3; k++) {
    pos[n * 4 + k] = Math.round(clamp(unit(i, k)) * 32767);
    nor[n * 4 + k] = Math.round(clamp(normals[i * 3 + k]) * 127);
  }
  uv[n * 2] = Math.round(Math.max(0, Math.min(1, uvs[i * 2])) * 65535);
  uv[n * 2 + 1] = Math.round(Math.max(0, Math.min(1, uvs[i * 2 + 1])) * 65535);
});

const bounds = (pick) => [0, 1, 2].map((k) => {
  let v = pos[k];
  for (let n = 1; n < vertexCount; n++) v = pick(v, pos[n * 4 + k]);
  return v;
});

const chunks = [pos, nor, uv, newIndices, imageBytes].map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength));
const views = [];
let offset = 0;
for (const [n, chunk] of chunks.entries()) {
  views.push({ buffer: 0, byteOffset: offset, byteLength: chunk.length, ...(n < 3 ? { target: 34962, byteStride: [8, 4, 4][n] } : n === 3 ? { target: 34963 } : {}) });
  offset += chunk.length;
  offset = Math.ceil(offset / 4) * 4;
}
const body = Buffer.alloc(offset);
chunks.forEach((chunk, n) => chunk.copy(body, views[n].byteOffset));

const out = {
  asset: { version: "2.0", generator: "Portfolio · allege-noyau.mjs" },
  extensionsUsed: ["KHR_mesh_quantization"],
  extensionsRequired: ["KHR_mesh_quantization"],
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ name: "Noyau", mesh: 0 }],
  meshes: [{ name: "Noyau", primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, indices: 3, material: 0 }] }],
  materials: [{ name: "Roche et glace", pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0 } }],
  textures: [{ source: 0 }],
  images: [{ bufferView: 4, mimeType: image.mimeType }],
  accessors: [
    /* Pour un accessor « normalized », min et max s'écrivent en entiers bruts (règle glTF). */
    { bufferView: 0, componentType: 5122, normalized: true, count: vertexCount, type: "VEC3", min: bounds(Math.min), max: bounds(Math.max) },
    { bufferView: 1, componentType: 5120, normalized: true, count: vertexCount, type: "VEC3" },
    { bufferView: 2, componentType: 5123, normalized: true, count: vertexCount, type: "VEC2" },
    { bufferView: 3, componentType: 5123, count: newIndices.length, type: "SCALAR" },
  ],
  bufferViews: views,
  buffers: [{ byteLength: body.length }],
};
let text = Buffer.from(JSON.stringify(out));
text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
const header = Buffer.alloc(12);
header.write("glTF", 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(12 + 8 + text.length + 8 + body.length, 8);
const chunkHeader = (length, type) => { const h = Buffer.alloc(8); h.writeUInt32LE(length, 0); h.write(type, 4); return h; };
writeFileSync(target, Buffer.concat([header, chunkHeader(text.length, "JSON"), text, chunkHeader(body.length, "BIN\0"), body]));
console.log(`${count} → ${vertexCount} sommets, ${indices.length / 3} → ${newIndices.length / 3} triangles ;`,
  `${glb.length} → ${12 + 8 + text.length + 8 + body.length} octets ; rapport largeur/hauteur/profondeur`,
  max.map((m, k) => ((m - min[k]) / 2 / half).toFixed(2)).join(" / "));
