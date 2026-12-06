// ===== Lucilia Emprendimientos — interacciones =====
const $ = (id) => document.getElementById(id);

function avisar(texto) {
  const a = $("aviso");
  a.textContent = texto;
  a.classList.add("visible");
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => a.classList.remove("visible"), 3800);
}

// Abre el chat de pedido. Sin WhatsApp configurado, copia el mensaje y abre Instagram.
function abrirPedido(texto) {
  if (CONTACTO.whatsapp) {
    window.open(linkPedido(texto), "_blank", "noopener");
    return;
  }
  // Primero empieza a copiar (con la página todavía activa) y en el mismo clic
  // abre Instagram, así el navegador no bloquea la pestaña nueva.
  const copiado = copiarPedido(texto);
  window.open(linkPedido(texto), "_blank", "noopener");
  const esCelular = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const aviso = esCelular
    ? "Copiamos tu pedido. Pegalo en el chat de Instagram"
    : "Copiamos tu pedido. Tocá \"Enviar mensaje\" en Instagram y pegalo";
  copiado.then((ok) => { if (ok) avisar(aviso); });
}
async function copiarPedido(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch (e) {
    const t = document.createElement("textarea");
    t.value = texto;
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

// ---------- Catálogo ----------
const productos = obtenerProductos().filter((p) => p.disponible !== false);
const contenedor = $("productos");
const filtros = $("filtros");
let categoriaActual = "Todos";

function tarjeta(p, i) {
  return `
    <article class="producto" style="animation-delay:${Math.min(i, 8) * 50}ms">
      <div class="producto__foto" data-ampliar="${i}">
        <img src="${escaparHTML(miniaturaFoto(p.imagen))}" alt="${escaparHTML(p.nombre)}" loading="lazy" decoding="async" width="600" height="600">
        <span class="producto__cat">${escaparHTML(p.categoria)}</span>
        ${leerVideo(p.video)?.propio ? `<video class="producto__clip" data-clip="${escaparHTML(p.video)}" muted loop playsinline preload="none" aria-hidden="true"></video>` : ""}
        ${leerVideo(p.video) ? `<button type="button" class="producto__video" data-video="${escaparHTML(p.id)}" aria-label="Ver video de ${escaparHTML(p.nombre)}"><svg class="ico-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>Ver video</span></button>` : ""}
      </div>
      <div class="producto__info">
        <h3>${escaparHTML(p.nombre)}</h3>
        <p>${escaparHTML(p.descripcion)}</p>
        <div class="producto__pie">
          <span class="precio">${formatearPrecio(p.precio)}</span>
          <button class="btn btn--acento btn--chico" data-pedir="${escaparHTML(p.id)}">Agregar</button>
        </div>
      </div>
    </article>`;
}

function listaFiltrada() {
  return categoriaActual === "Todos" ? productos : productos.filter((p) => p.categoria === categoriaActual);
}

function mostrarProductos() {
  const lista = listaFiltrada();
  contenedor.innerHTML = lista.map(tarjeta).join("");
  activarClips();
  $("vacio").hidden = lista.length > 0;
}

function armarFiltros() {
  const categorias = ["Todos", ...new Set(productos.map((p) => p.categoria).filter(Boolean))];
  filtros.innerHTML = categorias.map((c) =>
    `<button role="tab" class="filtro${c === categoriaActual ? " activo" : ""}" aria-selected="${c === categoriaActual}" data-cat="${escaparHTML(c)}">${escaparHTML(c)}</button>`
  ).join("");
}

function elegirCategoria(cat) {
  categoriaActual = productos.some((p) => p.categoria === cat) ? cat : "Todos";
  armarFiltros();
  mostrarProductos();
}

filtros.addEventListener("click", (e) => {
  const b = e.target.closest(".filtro");
  if (b) elegirCategoria(b.dataset.cat);
});

contenedor.addEventListener("click", (e) => {
  const pedir = e.target.closest("[data-pedir]");
  if (pedir) {
    const p = productos.find((x) => x.id === pedir.dataset.pedir);
    cambiarCantidad(p.id, 1);
    avisar(`${p.nombre} agregado a tu pedido`);
    return;
  }
  const conVideo = e.target.closest("[data-video]");
  if (conVideo) {
    const p = productos.find((x) => x.id === conVideo.dataset.video);
    if (p) abrirVideo(p);
    return;
  }
  const foto = e.target.closest("[data-ampliar]");
  if (foto) {
    const imgs = [...contenedor.querySelectorAll(".producto__foto img")];
    abrirVisor(imgs, Number(foto.dataset.ampliar));
  }
});

document.querySelectorAll("[data-ir-categoria]").forEach((a) =>
  a.addEventListener("click", () => elegirCategoria(a.dataset.irCategoria))
);

armarFiltros();
mostrarProductos();

// ---------- Visor de fotos ----------
const visor = $("visor");
const visorImg = $("visorImg");
let visorFotos = [];
let visorActual = 0;

function mostrarFoto(i) {
  visorActual = (i + visorFotos.length) % visorFotos.length;
  const img = visorFotos[visorActual];
  visorImg.referrerPolicy = "no-referrer";
  // En el visor se muestra la foto en tamaño grande
  visorImg.src = (img.currentSrc || img.src).replace("/img/chicas/", "/img/");
  visorImg.alt = img.alt;
}
function abrirVisor(fotos, i) {
  visorFotos = fotos.filter((f) => f.style.visibility !== "hidden");
  if (!visorFotos.length) return;
  mostrarFoto(Math.max(0, visorFotos.indexOf(fotos[i])));
  visor.hidden = false;
  document.body.style.overflow = "hidden";
  $("visorCerrar").focus();
}
function cerrarVisor() {
  visor.hidden = true;
  document.body.style.overflow = "";
}
const fotosGaleria = [...document.querySelectorAll("#galeriaGrid img")];
fotosGaleria.forEach((img, i) => img.parentElement.addEventListener("click", () => abrirVisor(fotosGaleria, i)));
$("visorCerrar").addEventListener("click", cerrarVisor);
$("visorAnt").addEventListener("click", () => mostrarFoto(visorActual - 1));
$("visorSig").addEventListener("click", () => mostrarFoto(visorActual + 1));
visor.addEventListener("click", (e) => { if (e.target === visor) cerrarVisor(); });
document.addEventListener("keydown", (e) => {
  if (visor.hidden) return;
  if (e.key === "Escape") cerrarVisor();
  if (e.key === "ArrowLeft") mostrarFoto(visorActual - 1);
  if (e.key === "ArrowRight") mostrarFoto(visorActual + 1);
});

// ---------- Preguntas: una abierta a la vez ----------
const preguntas = document.querySelectorAll(".faq details");
preguntas.forEach((d) => d.addEventListener("toggle", () => {
  if (d.open) preguntas.forEach((o) => { if (o !== d) o.open = false; });
}));

// ---------- Pedido: elegir cada producto con su cantidad ----------
const pedido = {};               // { idProducto: cantidad }
const listaPedido = $("elegirLista");

function pintarListaPedido() {
  listaPedido.innerHTML = productos.map((p) => {
    const cant = pedido[p.id] || 0;
    return `
      <div class="item${cant ? " elegido" : ""}" data-id="${escaparHTML(p.id)}">
        <img src="${escaparHTML(miniaturaFoto(p.imagen))}" alt="" loading="lazy" decoding="async" width="48" height="48">
        <div class="item__texto"><strong>${escaparHTML(p.nombre)}</strong><span>${formatearPrecio(p.precio)}</span></div>
        <div class="cantidad">
          <button type="button" data-cambio="-1" aria-label="Quitar uno de ${escaparHTML(p.nombre)}">−</button>
          <output aria-live="polite">${cant}</output>
          <button type="button" data-cambio="1" aria-label="Agregar uno de ${escaparHTML(p.nombre)}">+</button>
        </div>
      </div>`;
  }).join("");
  actualizarTotales();
}

function actualizarTotales() {
  let total = 0, unidades = 0;
  for (const [id, cant] of Object.entries(pedido)) {
    const p = productos.find((x) => x.id === id);
    if (p) { total += cant * Number(p.precio || 0); unidades += cant; }
  }
  $("totalPedido").textContent = formatearPrecio(total);
  const badge = $("flotanteCant");
  badge.textContent = unidades;
  badge.hidden = unidades === 0;
}

function cambiarCantidad(id, cambio) {
  pedido[id] = Math.max(0, Math.min(99, (pedido[id] || 0) + cambio));
  if (!pedido[id]) delete pedido[id];
  const fila = listaPedido.querySelector(`[data-id="${CSS.escape(id)}"]`);
  if (fila) {
    fila.querySelector("output").textContent = pedido[id] || 0;
    fila.classList.toggle("elegido", !!pedido[id]);
  }
  actualizarTotales();
}

listaPedido.addEventListener("click", (e) => {
  const b = e.target.closest("[data-cambio]");
  if (b) cambiarCantidad(b.closest(".item").dataset.id, Number(b.dataset.cambio));
});

pintarListaPedido();

$("formulario").addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  const elegidos = Object.entries(pedido)
    .map(([id, cant]) => ({ p: productos.find((x) => x.id === id), cant }))
    .filter((x) => x.p);
  if (!elegidos.length && !String(d.get("mensaje")).trim()) {
    avisar("Elegí al menos un producto o escribinos un mensaje");
    return;
  }
  let total = 0;
  const lineas = ["¡Hola Lucilia!", `Soy ${d.get("nombre")}. Quiero hacer este pedido:`, ""];
  elegidos.forEach(({ p, cant }) => {
    const sub = cant * Number(p.precio || 0);
    total += sub;
    lineas.push(`• ${cant} x ${p.nombre} (${formatearPrecio(p.precio)} c/u) = ${formatearPrecio(sub)}`);
  });
  if (elegidos.length) lineas.push("", `Total: ${formatearPrecio(total)}`);
  if (elegidos.length && CONTACTO.aliasPago) {
    lineas.push(`Pago: transferencia por Mercado Pago al alias ${CONTACTO.aliasPago}. Te mando el comprobante por acá.`);
  }
  if (String(d.get("mensaje")).trim()) lineas.push("", `Mensaje: ${d.get("mensaje")}`);
  const texto = lineas.join("\n");
  if (elegidos.length && CONTACTO.aliasPago) mostrarPago(total, texto);
  else abrirPedido(texto);
});

// ---------- Pago por transferencia (Mercado Pago) ----------
const pago = $("pago");
let textoPendiente = "";
function mostrarPago(total, texto) {
  textoPendiente = texto;
  $("pagoTotal").textContent = formatearPrecio(total);
  $("pagoAlias").textContent = CONTACTO.aliasPago;
  $("pagoCopiado").hidden = true;
  pago.hidden = false;
  document.body.style.overflow = "hidden";
  $("pagoEnviar").focus();
}
function cerrarPago() {
  pago.hidden = true;
  document.body.style.overflow = "";
}
$("pagoCopiar").addEventListener("click", async () => {
  const ok = await copiarPedido(CONTACTO.aliasPago);
  $("pagoCopiado").hidden = !ok;
  avisar(ok ? "Alias copiado. Pegalo en Mercado Pago para transferir" : "No se pudo copiar. Anotá el alias: " + CONTACTO.aliasPago);
});
$("pagoEnviar").addEventListener("click", () => {
  abrirPedido(textoPendiente);
  cerrarPago();
});
$("pagoCerrar").addEventListener("click", cerrarPago);
pago.addEventListener("click", (e) => { if (e.target === pago) cerrarPago(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pago.hidden) cerrarPago(); });

// Botón flotante: lleva al formulario del pedido
$("flotante").addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("contacto").scrollIntoView({ behavior: "smooth" });
});

// ---------- Navegación ----------
const nav = $("nav");
const alScroll = () => nav.classList.toggle("con-fondo", window.scrollY > 24);
window.addEventListener("scroll", alScroll, { passive: true });
alScroll();

const menu = $("menu");
const menuBoton = $("menuBoton");
const cerrarMenu = () => { menu.classList.remove("abierto"); menuBoton.setAttribute("aria-expanded", "false"); };
menuBoton.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  menuBoton.setAttribute("aria-expanded", String(abierto));
});
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", cerrarMenu));

const enlaces = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
const observadorSecciones = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) enlaces.forEach((a) => a.classList.toggle("activo", a.getAttribute("href") === "#" + en.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
enlaces.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) observadorSecciones.observe(s); });

// ---------- Animaciones al aparecer ----------
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("visible"); observador.unobserve(en.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".revelar").forEach((el) => observador.observe(el));

$("anio").textContent = new Date().getFullYear();

// ---------- Vista previa en movimiento (videos propios) ----------
// Cada video arranca solo, sin sonido, cuando la tarjeta se ve en pantalla.
// Si el archivo todavía no está subido, queda la foto.
const observadorClips = "IntersectionObserver" in window ? new IntersectionObserver((entradas) => {
  entradas.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      if (!v.src) v.src = v.dataset.clip;
      v.play().catch(() => {});
    } else if (!v.paused) v.pause();
  });
}, { rootMargin: "120px" }) : null;
function activarClips() {
  const ahorroDatos = navigator.connection && navigator.connection.saveData;
  contenedor.querySelectorAll(".producto__clip").forEach((v) => {
    v.addEventListener("playing", () => v.classList.add("andando"), { once: true });
    v.addEventListener("error", () => v.remove(), { once: true });
    if (ahorroDatos || !observadorClips) return;
    observadorClips.observe(v);
  });
}

// ---------- Visor de videos ----------
const videoVisor = $("videoVisor");
function abrirVideo(p) {
  const info = leerVideo(p.video);
  if (!info) return;
  $("videoTitulo").textContent = p.nombre;
  $("videoPrecio").textContent = formatearPrecio(p.precio);
  const marco = $("videoMarco");
  marco.classList.toggle("vertical", info.vertical);
  marco.classList.toggle("archivo", info.tipo === "archivo");
  marco.innerHTML = htmlVideo(info, true);
  const vid = marco.querySelector("video");
  if (vid) vid.addEventListener("error", () => {
    marco.innerHTML = '<p class="video-visor__error">Este video todavía no está disponible. Probá en un ratito.</p>';
  }, { once: true });
  $("videoPedir").dataset.id = p.id;
  videoVisor.hidden = false;
  document.body.style.overflow = "hidden";
}
function cerrarVideo() {
  videoVisor.hidden = true;
  $("videoMarco").innerHTML = ""; // corta el sonido
  document.body.style.overflow = "";
}
$("videoCerrar").addEventListener("click", cerrarVideo);
videoVisor.addEventListener("click", (e) => { if (e.target === videoVisor) cerrarVideo(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !videoVisor.hidden) cerrarVideo(); });
$("videoPedir").addEventListener("click", () => {
  const p = productos.find((x) => x.id === $("videoPedir").dataset.id);
  if (!p) return;
  cambiarCantidad(p.id, 1);
  avisar(`${p.nombre} agregado a tu pedido`);
  cerrarVideo();
});
