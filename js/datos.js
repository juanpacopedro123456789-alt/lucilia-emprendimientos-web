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
