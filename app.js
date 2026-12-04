import { consultarPermiso, obtenerPosicion, evaluarPrecision, explicarError } from "./geo-helper.js";

const porId = id => document.getElementById(id);
const vistas = ["previo", "espera", "manual", "resultado"];
let solicitud = 0;

function mostrar(id) {
  vistas.forEach(nombre => { porId(nombre).hidden = nombre !== id; });
  porId(id).querySelector("h2").focus();
}

function consultarEstado() {
  const textos = {
    granted: "Permiso concedido. Solo consultaremos al confirmar.",
    denied: "Permiso bloqueado. Puedes cambiarlo en ajustes o elegir una zona.",
    prompt: "El navegador puede solicitar permiso al confirmar.",
    desconocido: "El navegador no informa el estado del permiso."
  };
  consultarPermiso().then(estado => {
    porId("permiso").textContent = textos[estado] || textos.desconocido;
  }).catch(() => { porId("permiso").textContent = textos.desconocido; });
}

function limpiar() {
  // Una respuesta tardía no debe sustituir una zona que ya eligió el usuario.
  solicitud++;
  ["lat", "lon", "hora", "radio", "diagnostico", "detalle", "motivo", "fuente"]
    .forEach(id => { porId(id).textContent = ""; });
  porId("formulario").reset();
  ajustarZona();
}

function inicio() {
  limpiar();
  porId("alta").checked = false;
  mostrar("previo");
  consultarEstado();
}

function abrirManual(mensaje) {
  limpiar();
  porId("motivo").textContent = mensaje || "Puedes indicar tu zona sin dar acceso a la ubicación. No se calcularán coordenadas.";
  mostrar("manual");
}

function mostrarLectura(posicion) {
  const { latitude, longitude, accuracy } = posicion.coords;
  porId("fuente").textContent = "LECTURA DEL DISPOSITIVO";
  porId("diagnostico").textContent = evaluarPrecision(accuracy);
  porId("datos").hidden = false;
  porId("lat").textContent = latitude.toFixed(6) + "°";
  porId("lon").textContent = longitude.toFixed(6) + "°";
  porId("hora").textContent = new Date(posicion.timestamp).toLocaleString("es-MX");
  const valido = Number.isFinite(accuracy) && accuracy >= 0;
  porId("radio").textContent = valido ? "Radio estimado de " +
    accuracy.toLocaleString("es-MX", { maximumFractionDigits: 3 }) + " m" : "Radio no disponible";
  porId("detalle").textContent = !valido ? "El navegador no indicó el margen de error." :
    accuracy <= 50 ? "El margen es pequeño, compatible con una lectura GPS. La fuente exacta se desconoce." :
    "Usa esta posición como referencia general. El Wi-Fi, la IP o una señal GPS débil pueden producir este margen.";
  mostrar("resultado");
}

porId("medir").addEventListener("click", function () {
  const turno = ++solicitud;
  const alta = porId("alta").checked;
  // No esperar una consulta de permisos antes de solicitar la posición en iOS.
  const lectura = obtenerPosicion({ enableHighAccuracy: alta, timeout: alta ? 20000 : 12000, maximumAge: 0 });
  mostrar("espera");
  lectura.then(posicion => {
    if (turno === solicitud) mostrarLectura(posicion);
  }).catch(error => {
    if (turno === solicitud) abrirManual(explicarError(error));
  });
});

function ajustarZona() {
  const otra = porId("zona").value === "otra";
  porId("personalizada").hidden = !otra;
  porId("nombre").required = otra;
  porId("nombre").disabled = !otra;
  porId("nombre").setCustomValidity("");
}
porId("zona").addEventListener("change", ajustarZona);
porId("nombre").addEventListener("input", () => porId("nombre").setCustomValidity(""));
porId("formulario").addEventListener("submit", function (evento) {
  evento.preventDefault();
  const zona = porId("zona").value;
  const texto = zona === "otra" ? porId("nombre").value.trim() : zona;
  if (!texto) {
    porId("nombre").setCustomValidity("Escribe el nombre de la zona.");
    porId("nombre").reportValidity();
    return;
  }
  porId("fuente").textContent = "ZONA MANUAL";
  porId("diagnostico").textContent = texto;
  porId("datos").hidden = true;
  porId("detalle").textContent = "Zona elegida por ti. No hay coordenadas ni margen de precisión para esta selección.";
  mostrar("resultado");
});

["elegir", "omitir", "cambiar"].forEach(id => porId(id).addEventListener("click", () => abrirManual()));
document.querySelectorAll(".volver").forEach(boton => boton.addEventListener("click", inicio));
window.addEventListener("pagehide", limpiar);
window.addEventListener("pageshow", evento => { if (evento.persisted) inicio(); });
ajustarZona();
consultarEstado();

if ("serviceWorker" in navigator && window.isSecureContext) {
  navigator.serviceWorker.register("./sw.js").catch(error => {
    console.warn("La interfaz sin conexión no está disponible.", error);
  });
}
