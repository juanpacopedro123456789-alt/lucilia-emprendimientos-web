// =====================================================
// FOTOS DE LUCILIA
// Lista de las fotos que hay en la carpeta img/ (el panel la usa para
// elegir la foto de cada producto). Si agregás una foto nueva a img/,
// sumala acá con el mismo formato.
// =====================================================
const FOTOS_DISPONIBLES = [
  "bandejas-grandes", "bandejas-ovaladas-chicas", "bandejas-redondas",
  "box-para-pintar", "flor-de-loto", "florero-y-portavela", "floreros",
  "kit-bichitos-magicos", "letras-de-yeso", "macetitas",
  "porta-sahumerios-con-flor", "porta-sahumerios-mano-de-fatima",
  "set-tag-aromatico", "set-team-verde-lila", "tag-aromaticos"
];

// Si una foto no carga, se oculta y se muestra un fondo de color en su lugar
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName !== "IMG") return;
  // Si falta la versión liviana (img/chicas/), prueba con la grande
  if (img.src.includes("/img/chicas/") && !img.dataset.reintento) {
    img.dataset.reintento = "1";
    img.src = img.src.replace("/img/chicas/", "/img/");
    return;
  }
  img.style.visibility = "hidden";
  if (img.parentElement) img.parentElement.classList.add("sin-foto");
}, true);
