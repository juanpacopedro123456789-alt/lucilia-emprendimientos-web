// ===== Datos de contacto =====
// Cuando tengas el WhatsApp del emprendimiento, ponelo acá (con 549 + característica + número, sin espacios).
// Ejemplo: "5493411234567". Si queda vacío, los pedidos se mandan por Instagram.
const CONTACTO = {
  whatsapp: "",
  instagram: "lucilia.emprendimientos",
  tiktok: "https://www.tiktok.com/@lucilia.emprendim"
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
  return `https://ig.me/m/${CONTACTO.instagram}`;
}
