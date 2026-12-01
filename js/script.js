/* =========================================================
   Propuesta de pintura · interacciones (JavaScript sin librerías)
   El contenido está en el HTML: si el script falla, se sigue leyendo.
   ========================================================= */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const HORAS = { de_dia: "Mediodía", atardecer: "Atardecer", de_noche: "Noche" };
  const rutaRender = (opcion, hora) => `img/Opcion_0${opcion}_${hora}.jpg`;

  /* ---------- Grupos de botones (selección única) ---------- */
  function selector(grupo, alCambiar) {
    const botones = $$(`[data-grupo="${grupo}"] button`);
    botones.forEach((boton) => {
      boton.addEventListener("click", () => {
        botones.forEach((b) => b.setAttribute("aria-pressed", String(b === boton)));
        alCambiar(boton.dataset.valor);
      });
    });
  }

  /* ---------- 1. Visor de portada: opción + hora ---------- */
  const estado = { opcion: "1", hora: "de_dia" };
  const visorImg = $("#visor-img");
  const visorPie = $("#visor-pie");

  function actualizarVisor() {
    const ruta = rutaRender(estado.opcion, estado.hora);
    const texto = `Opción ${estado.opcion} · ${HORAS[estado.hora]}`;
    visorImg.classList.add("cargando");
    const previa = new Image();
    previa.onload = previa.onerror = () => {
      // Ignora cargas antiguas si el usuario ya eligió otra imagen
      if (ruta !== rutaRender(estado.opcion, estado.hora)) return;
      visorImg.src = ruta;
      visorImg.alt = `Render de la ${texto}`;
      visorPie.textContent = texto;
      visorImg.classList.remove("cargando");
    };
    previa.src = ruta;
  }
  selector("opcion", (v) => { estado.opcion = v; actualizarVisor(); });
  selector("hora", (v) => { estado.hora = v; actualizarVisor(); });

  /* ---------- 2. Comparador deslizante ---------- */
  const comparador = $("#comparador");
  $("input", comparador).addEventListener("input", (e) => {
    comparador.style.setProperty("--corte", `${e.target.value}%`);
  });
  selector("comparar", (hora) => {
    $("#cmp-1").src = rutaRender(1, hora);
    $("#cmp-2").src = rutaRender(2, hora);
  });

  /* ---------- 3. Ubicación en Tacna: cambia las recomendaciones ---------- */
  selector("zona", (zona) => {
    $$("[data-zona]").forEach((el) => { el.hidden = el.dataset.zona !== zona; });
  });

  /* ---------- 4. Calculadora de galones ---------- */
  // rendimiento: m² por galón y por mano. Duralatex: 25 m²/gal con 2 manos = 50 por mano.
  const PRODUCTOS = {
    duralatex:     { rendimiento: 50, manos: 2 },
    sellador:      { rendimiento: 24, manos: 2 },
    anticorrosivo: { rendimiento: 60, manos: 2 }
  };
  const formulario = $("#calculadora");

  function calcular() {
    const area = parseFloat($("#calc-area").value);
    const margen = parseFloat($("#calc-margen").value) || 0;
    const salida = $("#calc-resultado");
    if (!(area > 0)) {
      salida.textContent = "Ingrese el área para estimar los galones.";
      return;
    }
    const p = PRODUCTOS[$("#calc-producto").value];
    const galones = (area * p.manos / p.rendimiento) * (1 + Math.max(margen, 0) / 100);
    const compra = Math.ceil(galones - 1e-9);
    salida.textContent =
      `Estimado: ${galones.toLocaleString("es-PE", { maximumFractionDigits: 2 })} gal ` +
      `(${p.manos} manos). Comprar: ${compra} ${compra === 1 ? "galón" : "galones"}.`;
  }
  formulario.addEventListener("input", calcular);
  formulario.addEventListener("submit", (e) => e.preventDefault());

  /* ---------- 5. Copiar códigos de color ---------- */
  const toast = $("#toast");
  let temporizador;
  function avisar(mensaje) {
    toast.textContent = mensaje;
    toast.classList.add("visible");
    clearTimeout(temporizador);
    temporizador = setTimeout(() => toast.classList.remove("visible"), 2200);
  }
  // Método alternativo para navegadores que bloquean el portapapeles en archivos locales
  function copiarAlternativo(texto) {
    const area = document.createElement("textarea");
    area.value = texto;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let copiado = false;
    try { copiado = document.execCommand("copy"); } catch (e) { copiado = false; }
    area.remove();
    return copiado;
  }

  $$("[data-copiar]").forEach((boton) => {
    boton.addEventListener("click", async () => {
      const codigo = boton.dataset.copiar;
      let copiado;
      try {
        await navigator.clipboard.writeText(codigo);
        copiado = true;
      } catch (e) {
        copiado = copiarAlternativo(codigo);
      }
      avisar(copiado ? `Código ${codigo} copiado` : `No se pudo copiar. Anote: ${codigo}`);
    });
  });

  /* ---------- 6. Ampliar imágenes ---------- */
  const dialogo = $("#lightbox");
  $$(".ampliar").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (typeof dialogo.showModal !== "function") {
        window.open(boton.dataset.grande, "_blank");
        return;
      }
      $("#lightbox-img").src = boton.dataset.grande;
      $("#lightbox-img").alt = boton.dataset.titulo;
      $("#lightbox-titulo").textContent = boton.dataset.titulo;
      dialogo.showModal();
    });
  });
  $("#lightbox-cerrar").addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", (e) => { if (e.target === dialogo) dialogo.close(); });

  /* ---------- 7. Menú móvil y sección activa ---------- */
  const menu = $("#menu");
  const menuBoton = $(".menu-boton");
  function abrirMenu(abierto) {
    menu.classList.toggle("abierto", abierto);
    menuBoton.setAttribute("aria-expanded", String(abierto));
  }
  menuBoton.addEventListener("click", () => abrirMenu(!menu.classList.contains("abierto")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") abrirMenu(false); });

  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        $$("a", menu).forEach((a) => {
          a.setAttribute("aria-current", String(a.hash === `#${entrada.target.id}`));
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    $$("main > section").forEach((s) => observador.observe(s));
  }

  /* ---------- 8. Imprimir ---------- */
  $("#imprimir").addEventListener("click", () => {
    // Las imágenes diferidas deben cargarse antes de imprimir
    $$('img[loading="lazy"]').forEach((img) => { img.loading = "eager"; });
    const pendientes = $$("main img").filter((i) => !i.complete)
      .map((i) => new Promise((ok) => { i.onload = i.onerror = ok; }));
    Promise.all(pendientes).then(() => window.print());
  });
})();
