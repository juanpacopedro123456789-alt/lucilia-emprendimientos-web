// Revisa js/productos.js antes de publicar en Cloudflare Pages.
// Si el archivo tiene un error, la publicación se cancela y la tienda
// sigue mostrando la última versión que andaba bien.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const archivo = path.join(__dirname, "..", "js", "productos.js");
const codigo = fs.readFileSync(archivo, "utf8");
const ventana = {};

try {
  vm.runInNewContext(codigo, { window: ventana }, { filename: "js/productos.js" });
} catch (e) {
  console.error("ERROR en js/productos.js: " + e.message);
  console.error(e.stack.split("\n").slice(0, 3).join("\n"));
  process.exit(1);
}

const lista = ventana.PRODUCTOS_BASE;
if (!Array.isArray(lista) || lista.length === 0) {
  console.error("ERROR: js/productos.js no tiene la lista de productos (PRODUCTOS_BASE).");
  process.exit(1);
}

const problemas = [];
lista.forEach((p, i) => {
  const cual = `Producto ${i + 1}${p && p.nombre ? ` (${p.nombre})` : ""}`;
  if (!p || typeof p !== "object") return problemas.push(`${cual}: no es un producto válido`);
  if (!p.id) problemas.push(`${cual}: le falta el id`);
  if (!p.nombre || !String(p.nombre).trim()) problemas.push(`${cual}: le falta el nombre`);
  if (typeof p.precio !== "number" || !isFinite(p.precio) || p.precio < 0) problemas.push(`${cual}: el precio no es un número`);
  if (p.video !== undefined && typeof p.video !== "string") problemas.push(`${cual}: el link del video tiene que ir entre comillas`);
});

if (problemas.length) {
  console.error("ERROR en js/productos.js:\n- " + problemas.join("\n- "));
  process.exit(1);
}

const faltan = lista.filter((p) => /^videos\//.test(p.video || "") && !fs.existsSync(path.join(__dirname, "..", p.video)));
if (faltan.length) console.warn("Aviso: todavía no se subieron estos videos (se va a ver la foto): " + faltan.map((p) => p.video).join(", "));

console.log(`productos.js OK: ${lista.length} productos (versión ${ventana.PRODUCTOS_VERSION || "sin versión"}).`);
