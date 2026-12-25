window.JuegoNavidad = window.JuegoNavidad || {};

window.JuegoNavidad.Minijuegos = (function () {
  const registro = {};
  let actual = null;
  let nombreActual = null;

  function registrar(nombre, modulo) {
    if (!nombre || !modulo) return;
    registro[nombre] = modulo;
  }

  function iniciar(nombre, opts) {
    const mod = registro[nombre];
    if (!mod || typeof mod.iniciar !== 'function') return false;
    actual = mod;
    nombreActual = nombre;
    mod.iniciar(opts || {});
    return true;
  }

  function detener() {
    if (actual && typeof actual.detener === 'function') {
      actual.detener();
    }
    actual = null;
    nombreActual = null;
  }

  function estaActivo() {
    return Boolean(actual);
  }

  function obtenerNombreActivo() {
    return nombreActual;
  }

  function accion() {
    if (actual && typeof actual.accion === 'function') {
      actual.accion();
    }
  }

  function mover(dir) {
    if (actual && typeof actual.mover === 'function') {
      actual.mover(dir);
    }
  }

  function toque(x, y, viewW, viewH) {
    if (!actual) return;
    if (typeof actual.toque === 'function') {
      actual.toque(x, y, viewW, viewH);
    } else if (typeof actual.accion === 'function') {
      actual.accion();
    }
  }

  function arrastre(x, y, viewW, viewH) {
    if (actual && typeof actual.arrastre === 'function') {
      actual.arrastre(x, y, viewW, viewH);
    }
  }

  function soltar() {
    if (actual && typeof actual.soltar === 'function') {
      actual.soltar();
    }
  }

  function obtenerEstadoBoton() {
    if (actual && typeof actual.obtenerEstadoBoton === 'function') {
      return actual.obtenerEstadoBoton();
    }
    return null;
  }

  function actualizar(dt) {
    if (actual && typeof actual.actualizar === 'function') {
      actual.actualizar(dt);
    }
  }

  function dibujar(ctx, viewW, viewH, tiempo) {
    if (actual && typeof actual.dibujar === 'function') {
      actual.dibujar(ctx, viewW, viewH, tiempo);
    }
  }

  return {
    registrar,
    iniciar,
    detener,
    estaActivo,
    obtenerNombreActivo,
    accion,
    mover,
    toque,
    arrastre,
    soltar,
    obtenerEstadoBoton,
    actualizar,
    dibujar
  };
})();