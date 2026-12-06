// Funciones compartidas por la tienda y el panel
const CLAVE_PRODUCTOS = "lucilia_productos";

// Lee los productos. Si en esta compu hay cambios guardados desde el panel
// y corresponden a la versión actual de productos.js, usa esos.
// Si productos.js es más nuevo, descarta lo guardado y usa el archivo.
function obtenerProductos() {
  const base = (window.PRODUCTOS_BASE || []).map((p) => ({ ...p }));
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_PRODUCTOS) || "null");
    if (guardado && guardado.version === window.PRODUCTOS_VERSION && Array.isArray(guardado.lista)) {
      return guardado.lista;
    }
  } catch (e) { /* si falla, usamos la lista base */ }
  return base;
}

function guardarProductos(lista) {
  try {
    localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify({ version: window.PRODUCTOS_VERSION, lista }));
    return true;
  } catch (e) { return false; }
}

function hayCambiosSinPublicar() {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE_PRODUCTOS) || "null");
    return !!(g && g.version === window.PRODUCTOS_VERSION);
  } catch (e) { return false; }
}

// Formato de precio: $3.400
function formatearPrecio(valor) {
  return "$" + Math.round(Number(valor) || 0).toLocaleString("es-AR");
}

// Versión liviana de las fotos de la carpeta img/ (para miniaturas)
function miniaturaFoto(ruta) {
  return /^img\/lucilia-/.test(ruta || "") ? ruta.replace(/^img\//, "img/chicas/") : ruta;
}

function escaparHTML(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---------- Videos de productos ----------
// Acepta links de Instagram (Reels o publicaciones), TikTok, YouTube (también Shorts)
// o un archivo de video (.mp4 / .webm). Devuelve cómo mostrarlo, o null si no sirve.
function leerVideo(link) {
  const url = String(link || "").trim();
  if (!url) return null;
  let m;
  if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i))) {
    const vertical = /shorts\//i.test(url);
    return { tipo: "youtube", vertical, embed: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&playsinline=1`, miniatura: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
  }
  if ((m = url.match(/instagram\.com\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]+)/i))) {
    const tipo = m[1].toLowerCase() === "p" ? "p" : "reel";
    return { tipo: "instagram", vertical: true, embed: `https://www.instagram.com/${tipo}/${m[2]}/embed/` };
  }
  if ((m = url.match(/tiktok\.com\/.*\/video\/(\d+)/i))) {
    return { tipo: "tiktok", vertical: true, embed: `https://www.tiktok.com/embed/v2/${m[1]}` };
  }
  if (/^videos\/[\w.-]+\.(mp4|webm)$/i.test(url)) {
    return { tipo: "archivo", vertical: false, embed: url, propio: true };
  }
  if (/^https:\/\/\S+\.(mp4|webm|mov)(\?\S*)?$/i.test(url)) {
    return { tipo: "archivo", vertical: false, embed: url };
  }
  return null;
}

// Mensaje claro cuando el link no sirve
function problemaVideo(link) {
  const url = String(link || "").trim();
  if (!url) return "";
  if (/vm\.tiktok\.com|vt\.tiktok\.com|tiktok\.com\/t\//i.test(url)) return "Ese es un link corto de TikTok. Abrilo en la compu y copiá el link largo (el que dice /video/ y un número).";
  if (/instagram\.com\/stories/i.test(url)) return "Las historias de Instagram no se pueden mostrar. Usá el link de un Reel o de una publicación.";
  return leerVideo(url) ? "" : "Ese link no es de un video. Pegá el link de un Reel de Instagram, de TikTok o de YouTube.";
}

// Arma el reproductor (iframe o video) para un link válido
function htmlVideo(info, conSonido) {
  if (!info) return "";
  if (info.tipo === "archivo") {
    return `<video src="${escaparHTML(info.embed)}" controls playsinline ${conSonido ? "autoplay" : "muted"} preload="metadata"></video>`;
  }
  return `<iframe src="${escaparHTML(info.embed)}" title="Video del producto" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}
