// ===== Datos de contacto =====
// Cuando tengas el WhatsApp del emprendimiento, ponelo acá (con 549 + característica + número, sin espacios).
// Ejemplo: "5493411234567". Si queda vacío, los pedidos se mandan por Instagram.
const CONTACTO = {
  whatsapp: "5493415593078",
  instagram: "lucilia.emprendimientos",
  tiktok: "https://www.tiktok.com/@lucilia.emprendim",
  // Alias de Mercado Pago para que el cliente transfiera el total del pedido
  aliasPago: "Lu.843.mp"
};

// ===== Publicación (lo usa el panel admin.html) =====
// Cuando subas la página a GitHub, pegá acá la dirección del proyecto.
// Ejemplo: "https://github.com/tu-usuario/lucilia-emprendimientos"
// Así el botón "Abrir la página para subirlo" lleva directo a la carpeta correcta.
const PUBLICAR = {
  repositorio: "https://github.com/juanpacopedro123456789-alt/lucilia-emprendimientos-web"
};

function linkPedido(texto) {
  if (CONTACTO.whatsapp) return `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`;
  // En el celular, ig.me abre directo el chat en la app de Instagram.
  // En la compu, ig.me suele fallar (error 429), así que abrimos el perfil.
  const esCelular = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (esCelular) return `https://ig.me/m/${CONTACTO.instagram}`;
  return `https://www.instagram.com/${CONTACTO.instagram}/`;
}
