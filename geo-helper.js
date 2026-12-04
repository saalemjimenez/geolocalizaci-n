// Módulo independiente de la interfaz. Consultar el permiso nunca pide coordenadas.
export function consultarPermiso() {
  return new Promise(function (resolve, reject) {
    if (!navigator.permissions || !navigator.permissions.query) {
      resolve("desconocido");
      return;
    }
    navigator.permissions.query({ name: "geolocation" })
      .then(function (permiso) { resolve(permiso.state); })
      .catch(reject);
  }).catch(function () {
    // Algunos navegadores permiten la ubicación pero no consultar su estado.
    return "desconocido";
  });
}

// El ejecutor de Promise corre inmediatamente, dentro del clic de confirmación.
export function obtenerPosicion(opciones) {
  return new Promise(function (resolve, reject) {
    if (!window.isSecureContext) {
      reject(new Error("Abre la aplicación mediante HTTPS o localhost."));
      return;
    }
    if (!navigator.geolocation || !navigator.geolocation.getCurrentPosition) {
      reject(new Error("Este navegador no ofrece geolocalización."));
      return;
    }
    const ajustes = Object.assign({
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 0
    }, opciones);
    navigator.geolocation.getCurrentPosition(resolve, reject, ajustes);
  });
}

// Umbral didáctico. La API informa un radio, pero no identifica el sensor.
export function evaluarPrecision(metros) {
  if (!Number.isFinite(metros) || metros < 0) return "Sin dato de precisión";
  return metros <= 50 ? "Alta precisión" : "Ubicación aproximada";
}

export function explicarError(error) {
  switch (error.code) {
    case 1: return "Permiso denegado. Puedes elegir una zona o revisar el permiso de ubicación en los ajustes del navegador y del dispositivo.";
    case 2: return "Ubicación no disponible. Revisa los servicios de ubicación o elige una zona.";
    case 3: return "Se agotó el tiempo de espera. Elige una zona o vuelve a intentar con el modo normal.";
    default: return error.message || "No se pudo obtener la ubicación. Elige una zona.";
  }
}
