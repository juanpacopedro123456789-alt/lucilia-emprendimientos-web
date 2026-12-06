// =====================================================
// PANEL DE PRODUCTOS · LUCILIA
// Todo se guarda en esta compu hasta que se publica.
// =====================================================
const $ = (id) => document.getElementById(id);
let productos = obtenerProductos();
let filtroCategoria = "Todas";
let editandoId = null;
let fotoActual = "";          // ruta (img/...) o foto subida (data:...)
let categoriaActual = "";
let accionConfirmada = null;

// ---------- Utilidades ----------
function avisar(texto) {
  const a = $("aviso");
  a.textContent = texto;
  a.classList.add("visible");
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => a.classList.remove("visible"), 2800);
}

function soloNumero(texto) {
  return Math.round(Number(String(texto).replace(/[^\d]/g, "")) || 0);
}

function nuevoId() {
  return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
}

function categorias() {
  return [...new Set(productos.map((p) => p.categoria).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
}

function guardar(mensaje) {
  if (!guardarProductos(productos)) {
    avisar("No se pudo guardar. Probá con una foto más chica.");
    return false;
  }
  if (mensaje) avisar(mensaje);
  pintar();
  return true;
}

function abrir(id) { $(id).showModal(); }
function cerrar(el) { el.closest("dialog").close(); }

document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-cerrar]");
  if (c) cerrar(c);
  const a = e.target.closest("[data-abrir]");
  if (a) {
    const destino = { publicar: "modalPublicar", precios: "modalPrecios", mas: "modalMas" }[a.dataset.abrir];
    if (destino === "modalPrecios") actualizarEjemplo();
    if (destino === "modalPublicar") { $("descargado").hidden = true; $("copiado").hidden = true; }
    if (destino) abrir(destino);
  }
});

// Cerrar ventanas tocando afuera
document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => {
  if (e.target === d) d.close();
}));

function confirmar(titulo, texto, boton, accion) {
  $("confirmarTitulo").textContent = titulo;
  $("confirmarTexto").textContent = texto;
  $("confirmarSi").textContent = boton;
  accionConfirmada = accion;
  abrir("modalConfirmar");
}
$("confirmarSi").addEventListener("click", () => {
  $("modalConfirmar").close();
  if (accionConfirmada) accionConfirmada();
  accionConfirmada = null;
});

// ---------- Bienvenida ----------
try { if (localStorage.getItem("lucilia_sin_bienvenida")) $("bienvenida").hidden = true; } catch (e) {}
$("cerrarBienvenida").addEventListener("click", () => {
  $("bienvenida").hidden = true;
  try { localStorage.setItem("lucilia_sin_bienvenida", "1"); } catch (e) {}
});

// ---------- Lista de productos ----------
function pintarResumen() {
  const visibles = productos.filter((p) => p.disponible !== false).length;
  const prom = productos.length ? productos.reduce((s, p) => s + Number(p.precio || 0), 0) / productos.length : 0;
  $("datoTotal").textContent = productos.length;
  $("datoVisibles").textContent = visibles;
  $("datoOcultos").textContent = productos.length - visibles;
  $("datoPromedio").textContent = formatearPrecio(prom);
  const cambios = hayCambiosSinPublicar();
  $("avisoCambios").hidden = !cambios;
  $("puntoCambios").hidden = !cambios;
}

function pintarFiltros() {
  const lista = ["Todas", ...categorias()];
  if (!lista.includes(filtroCategoria)) filtroCategoria = "Todas";
  $("filtroCategorias").innerHTML = lista.map((c) =>
    `<button class="chip${c === filtroCategoria ? " activo" : ""}" data-cat="${escaparHTML(c)}" aria-pressed="${c === filtroCategoria}">${escaparHTML(c)}</button>`
  ).join("");
}

function tarjeta(p) {
  const visible = p.disponible !== false;
  const foto = p.imagen
    ? `<img src="${escaparHTML(miniaturaFoto(p.imagen))}" alt="" loading="lazy" decoding="async">`
    : `<span class="sin-imagen">Sin foto</span>`;
  return `
    <article class="producto${visible ? "" : " oculto"}" data-id="${escaparHTML(p.id)}">
      <div class="producto__foto" data-accion="editar" title="Editar producto">
        ${foto}
        <span class="producto__cat">${escaparHTML(p.categoria || "Sin categoría")}</span>
        ${visible ? "" : '<span class="producto__estado">Oculto</span>'}
        ${p.video ? '<span class="insignia-video"><svg class="ico-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>Video</span>' : ""}
      </div>
      <div class="producto__info">
        <div class="producto__nombre">${escaparHTML(p.nombre)}</div>
        <label class="precio-rapido">
          <span>Precio</span>
          <span class="precio-campo"><span>$</span><input type="text" inputmode="numeric" value="${Number(p.precio) || 0}" data-accion="precio" aria-label="Precio de ${escaparHTML(p.nombre)}"></span>
        </label>
        <div class="visible-fila">
          <span>${visible ? "Se muestra en la tienda" : "Oculto en la tienda"}</span>
          <label><input type="checkbox" data-accion="visible" ${visible ? "checked" : ""} aria-label="Mostrar ${escaparHTML(p.nombre)} en la tienda"><span class="interruptor"></span></label>
        </div>
        <div class="producto__acciones">
          <button class="accion accion--editar" data-accion="editar"><svg class="ico"><use href="#i-lapiz"/></svg>Editar</button>
          <button class="accion" data-accion="duplicar" title="Hacer una copia" aria-label="Hacer una copia de ${escaparHTML(p.nombre)}"><svg class="ico"><use href="#i-copia"/></svg></button>
          <button class="accion accion--borrar" data-accion="borrar" title="Borrar" aria-label="Borrar ${escaparHTML(p.nombre)}"><svg class="ico"><use href="#i-tacho"/></svg></button>
        </div>
      </div>
    </article>`;
}

function pintar() {
  pintarResumen();
  pintarFiltros();
  const texto = $("buscar").value.trim().toLowerCase();
  const lista = productos.filter((p) =>
    (filtroCategoria === "Todas" || p.categoria === filtroCategoria) &&
    (!texto || `${p.nombre} ${p.descripcion} ${p.categoria}`.toLowerCase().includes(texto))
  );
  $("productos").innerHTML = lista.map(tarjeta).join("");
  $("vacio").hidden = lista.length > 0;
}

$("filtroCategorias").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  filtroCategoria = b.dataset.cat;
  pintar();
});
$("buscar").addEventListener("input", pintar);

$("productos").addEventListener("click", (e) => {
  const el = e.target.closest("[data-accion]");
  if (!el || el.dataset.accion === "precio" || el.dataset.accion === "visible") return;
  const id = el.closest(".producto").dataset.id;
  const p = productos.find((x) => x.id === id);
  if (!p) return;
  if (el.dataset.accion === "editar") abrirEditor(p);
  if (el.dataset.accion === "duplicar") {
    productos.splice(productos.indexOf(p) + 1, 0, { ...p, id: nuevoId(), nombre: p.nombre + " (copia)" });
    guardar("Se hizo una copia del producto");
  }
  if (el.dataset.accion === "borrar") {
    confirmar("¿Borrar este producto?", `"${p.nombre}" se va a quitar de tu lista.`, "Sí, borrar", () => {
      productos = productos.filter((x) => x.id !== id);
      guardar("Producto borrado");
    });
  }
});

$("productos").addEventListener("change", (e) => {
  const el = e.target;
  const tarjetaEl = el.closest(".producto");
  if (!tarjetaEl) return;
  const p = productos.find((x) => x.id === tarjetaEl.dataset.id);
  if (!p) return;
  if (el.dataset.accion === "precio") {
    p.precio = soloNumero(el.value);
    guardar(`Precio guardado: ${formatearPrecio(p.precio)}`);
  }
  if (el.dataset.accion === "visible") {
    p.disponible = el.checked;
    guardar(el.checked ? "Ahora se muestra en la tienda" : "Producto oculto");
  }
});

// Enter en el precio rápido = guardar
$("productos").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.dataset.accion === "precio") e.target.blur();
});

// ---------- Editor ----------
const form = $("formEditor");

function mostrarFoto(src) {
  fotoActual = src || "";
  const hay = !!fotoActual;
  $("fotoElegida").hidden = !hay;
  $("zonaVacia").hidden = hay;
  $("zonaCambiar").hidden = !hay;
  if (hay) $("fotoElegida").src = miniaturaFoto(fotoActual);
  $("previaFoto").style.backgroundImage = hay ? `url("${miniaturaFoto(fotoActual).replace(/"/g, "%22")}")` : "";
  document.querySelectorAll("#misFotos button").forEach((b) => b.classList.toggle("elegida", b.dataset.ruta === fotoActual));
  limpiarError("imagen");
}

function pintarMisFotos() {
  const rutas = [...new Set([
    ...FOTOS_DISPONIBLES.map((k) => `img/lucilia-${k}.webp`),
    ...productos.map((p) => p.imagen).filter(Boolean),
  ])];
  $("misFotos").innerHTML = rutas.map((r) =>
    `<button type="button" data-ruta="${escaparHTML(r)}" aria-label="Elegir esta foto"><img src="${escaparHTML(miniaturaFoto(r))}" alt="" loading="lazy"></button>`
  ).join("");
}

$("misFotos").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) mostrarFoto(b.dataset.ruta);
});

function pintarChipsCategoria() {
  const lista = categorias();
  const esNueva = categoriaActual && !lista.includes(categoriaActual);
  $("chipsCategoria").innerHTML =
    lista.map((c) => `<button type="button" class="chip${c === categoriaActual ? " activo" : ""}" data-cat="${escaparHTML(c)}">${escaparHTML(c)}</button>`).join("") +
    `<button type="button" class="chip chip--nuevo${esNueva || !$("categoriaNueva").hidden ? " activo" : ""}" data-cat="__nueva">+ Nueva categoría</button>`;
}

$("chipsCategoria").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  if (b.dataset.cat === "__nueva") {
    $("categoriaNueva").hidden = false;
    categoriaActual = $("categoriaNueva").value.trim();
    $("categoriaNueva").focus();
  } else {
    $("categoriaNueva").hidden = true;
    categoriaActual = b.dataset.cat;
  }
  pintarChipsCategoria();
  limpiarError("categoria");
  actualizarPrevia();
});
$("categoriaNueva").addEventListener("input", (e) => {
  categoriaActual = e.target.value.trim();
  limpiarError("categoria");
  actualizarPrevia();
});

function actualizarPrevia() {
  const precio = soloNumero(form.precio.value);
  $("precioMuestra").textContent = formatearPrecio(precio);
  $("previaPrecio").textContent = formatearPrecio(precio);
  $("previaNombre").textContent = form.nombre.value.trim() || "Nombre del producto";
  $("previaDesc").textContent = form.descripcion.value.trim();
  $("previaCat").textContent = categoriaActual || "Categoría";
  $("previaOculto").hidden = form.disponible.checked;
  $("previaVideo").hidden = !leerVideo(form.video.value);
}
form.addEventListener("input", (e) => {
  if (e.target.name && e.target.name !== "video") limpiarError(e.target.name);
  actualizarPrevia();
});

// ---------- Video del producto (link de Instagram, TikTok o YouTube) ----------
let videoMostrado = null;
function mostrarVideoPrevia() {
  const info = leerVideo(form.video.value.trim());
  if (!info) {
    $("videoPrevia").hidden = true;
    $("videoPreviaMarco").innerHTML = "";
    videoMostrado = null;
    return;
  }
  if (videoMostrado === info.embed) return;
  videoMostrado = info.embed;
  const marco = $("videoPreviaMarco");
  marco.classList.toggle("vertical", info.vertical);
  marco.innerHTML = htmlVideo(info, false).replace("autoplay=1", "autoplay=0");
  $("videoPrevia").hidden = false;
}
form.video.addEventListener("input", () => {
  const problema = problemaVideo(form.video.value);
  if (problema && form.video.value.trim().length > 12) mostrarError("video", problema);
  else limpiarError("video");
  mostrarVideoPrevia();
});
form.video.addEventListener("change", () => {
  const problema = problemaVideo(form.video.value);
  if (problema) mostrarError("video", problema);
});
$("videoQuitar").addEventListener("click", () => {
  form.video.value = "";
  limpiarError("video");
  mostrarVideoPrevia();
  actualizarPrevia();
});

function abrirEditor(p) {
  editandoId = p ? p.id : null;
  form.reset();
  const d = p || { nombre: "", categoria: "", precio: "", descripcion: "", imagen: "", disponible: true };
  $("editorTitulo").textContent = p ? "Editar producto" : "Agregar producto";
  form.nombre.value = d.nombre;
  form.precio.value = d.precio === "" ? "" : Number(d.precio) || 0;
  form.descripcion.value = d.descripcion || "";
  form.disponible.checked = d.disponible !== false;
  form.video.value = d.video || "";
  videoMostrado = null;
  categoriaActual = d.categoria || "";
  $("categoriaNueva").hidden = true;
  $("categoriaNueva").value = "";
  form.querySelectorAll(".error").forEach((x) => (x.textContent = ""));
  form.querySelectorAll(".con-error").forEach((x) => x.classList.remove("con-error"));
  pintarMisFotos();
  mostrarFoto(d.imagen);
  pintarChipsCategoria();
  actualizarPrevia();
  mostrarVideoPrevia();
  abrir("modalEditor");
}
$("btnNuevo").addEventListener("click", () => abrirEditor(null));

function mostrarError(campo, texto) {
  const el = form.querySelector(`[data-error="${campo}"]`);
  el.textContent = texto;
  el.closest(".campo").classList.add("con-error");
}
function limpiarError(campo) {
  const el = form.querySelector(`[data-error="${campo}"]`);
  if (!el) return;
  el.textContent = "";
  el.closest(".campo").classList.remove("con-error");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = form.nombre.value.trim();
  const precio = soloNumero(form.precio.value);
  let ok = true;
  if (!nombre) { mostrarError("nombre", "Escribí el nombre del producto."); ok = false; }
  if (!categoriaActual) { mostrarError("categoria", "Elegí una categoría o creá una nueva."); ok = false; }
  if (!precio) { mostrarError("precio", "Escribí el precio (solo números)."); ok = false; }
  const video = form.video.value.trim();
  const problema = problemaVideo(video);
  if (problema) { mostrarError("video", problema); ok = false; }
  if (!ok) {
    const primero = form.querySelector(".con-error");
    if (primero) primero.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const datos = {
    nombre,
    categoria: categoriaActual,
    precio,
    descripcion: form.descripcion.value.trim(),
    imagen: fotoActual,
    video,
    disponible: form.disponible.checked,
  };
  if (!datos.video) delete datos.video;
  if (editandoId) {
    const existente = productos.find((p) => p.id === editandoId);
    Object.assign(existente, datos);
    if (!datos.video) delete existente.video;
    if (guardar("Cambios guardados")) $("modalEditor").close();
  } else {
    productos.unshift({ id: nuevoId(), ...datos });
    if (guardar("Producto agregado")) {
      $("modalEditor").close();
      filtroCategoria = "Todas";
      $("buscar").value = "";
      pintar();
      window.scrollTo({ top: $("productos").offsetTop - 90, behavior: "smooth" });
    }
  }
});

// ---------- Subir foto (tocando o arrastrando) ----------
async function procesarFoto(archivo) {
  if (!archivo || !archivo.type.startsWith("image/")) {
    avisar("Ese archivo no es una foto");
    return;
  }
  try {
    const bmp = await createImageBitmap(archivo);
    const escala = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * escala);
    c.height = Math.round(bmp.height * escala);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    // Safari (iPhone) no guarda en WebP: en ese caso se usa JPG, que también es liviano
    let foto = c.toDataURL("image/webp", 0.8);
    if (!foto.startsWith("data:image/webp")) foto = c.toDataURL("image/jpeg", 0.82);
    mostrarFoto(foto);
  } catch (err) {
    avisar("No se pudo abrir la foto. Probá con otra.");
  }
}
$("archivoFoto").addEventListener("change", (e) => {
  procesarFoto(e.target.files[0]);
  e.target.value = "";
});
const zona = $("zonaFoto");
["dragenter", "dragover"].forEach((ev) => zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.add("arrastrando"); }));
["dragleave", "drop"].forEach((ev) => zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.remove("arrastrando"); }));
zona.addEventListener("drop", (e) => procesarFoto(e.dataTransfer.files[0]));

// ---------- Subir o bajar precios ----------
const formPrecios = $("formPrecios");
function nuevoPrecio(precio, pct, sentido) {
  return Math.max(0, Math.round((precio * (1 + (sentido * pct) / 100)) / 10) * 10);
}
function actualizarEjemplo() {
  const pct = soloNumero(formPrecios.porcentaje.value);
  const sentido = Number(formPrecios.sentido.value);
  const base = productos[0] ? Number(productos[0].precio) || 3000 : 3000;
  $("ejemploPrecios").textContent = pct
    ? `Ejemplo: un producto de ${formatearPrecio(base)} pasaría a ${formatearPrecio(nuevoPrecio(base, pct, sentido))}.`
    : "Escribí un porcentaje, por ejemplo 10.";
}
formPrecios.addEventListener("input", actualizarEjemplo);
formPrecios.addEventListener("submit", (e) => {
  e.preventDefault();
  const pct = soloNumero(formPrecios.porcentaje.value);
  const sentido = Number(formPrecios.sentido.value);
  if (!pct || (sentido < 0 && pct >= 100)) { avisar("Escribí un porcentaje válido"); return; }
  productos.forEach((p) => { p.precio = nuevoPrecio(Number(p.precio) || 0, pct, sentido); });
  $("modalPrecios").close();
  guardar(`Listo: precios ${sentido > 0 ? "subidos" : "bajados"} un ${pct}%`);
});

// ---------- Publicar ----------
// Se pega directo en js/productos.js en GitHub, así el nombre del archivo
// nunca cambia (al descargar, el navegador lo renombra a "productos (1).js").
if (typeof PUBLICAR !== "undefined" && PUBLICAR.repositorio) {
  $("btnAbrirGithub").href = PUBLICAR.repositorio.replace(/\/$/, "") + "/edit/main/js/productos.js";
}
function contenidoProductos() {
  const version = new Date().toISOString().slice(0, 19);
  return `// =====================================================
// LISTA DE PRODUCTOS DE LUCILIA EMPRENDIMIENTOS
// Generado desde el panel el ${new Date().toLocaleString("es-AR")}
// =====================================================
window.PRODUCTOS_VERSION = "${version}";
window.PRODUCTOS_BASE = ${JSON.stringify(productos, null, 2)};
`;
}
async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch (e) {
    const t = document.createElement("textarea");
    t.value = texto;
    t.setAttribute("readonly", "");
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    t.remove();
    return ok;
  }
}
$("btnCopiarProductos").addEventListener("click", async () => {
  const ok = await copiarTexto(contenidoProductos());
  if (ok) {
    $("copiado").hidden = false;
    avisar("Productos copiados. Ahora seguí con el paso 2.");
  } else {
    avisar("No se pudo copiar. Usá la opción de descargar el archivo.");
  }
});
$("btnDescargar").addEventListener("click", () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([contenidoProductos()], { type: "text/javascript" }));
  a.download = "productos.js";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $("descargado").hidden = false;
  avisar("Archivo descargado. Mandalo por WhatsApp para que lo suban.");
});

// ---------- Más opciones ----------
$("btnImportar").addEventListener("click", () => $("archivoImportar").click());
$("archivoImportar").addEventListener("change", async (e) => {
  const archivo = e.target.files[0];
  e.target.value = "";
  if (!archivo) return;
  try {
    const texto = await archivo.text();
    const lista = JSON.parse(texto.slice(texto.indexOf("["), texto.lastIndexOf("]") + 1));
    if (!Array.isArray(lista)) throw new Error();
    productos = lista.map((p) => ({ ...p, id: p.id || nuevoId() }));
    $("modalMas").close();
    guardar(`Se cargaron ${productos.length} productos`);
  } catch (err) {
    avisar("Ese archivo no es una lista de productos válida");
  }
});
$("btnRestaurar").addEventListener("click", () => {
  $("modalMas").close();
  confirmar("¿Deshacer todos los cambios?", "Se van a perder los cambios que no publicaste y vas a volver a la lista que está en tu página ahora.", "Sí, deshacer", () => {
    try { localStorage.removeItem(CLAVE_PRODUCTOS); } catch (e) {}
    productos = obtenerProductos();
    pintar();
    avisar("Listo, volviste a la lista publicada");
  });
});

pintar();
