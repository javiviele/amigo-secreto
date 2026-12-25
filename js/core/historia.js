window.JuegoNavidad = window.JuegoNavidad || {};

window.JuegoNavidad.Historia = (function () {
  const DIALOGOS = {};
  const REPETICIONES = {};

  function registrarDialogos(mapa) {
    if (mapa) Object.assign(DIALOGOS, mapa);
  }

  function registrarRepeticiones(mapa) {
    if (mapa) Object.assign(REPETICIONES, mapa);
  }

  function obtenerDialogo(dialogoId, flags, yaHablo) {
    const mapa = yaHablo && REPETICIONES[dialogoId] ? REPETICIONES : DIALOGOS;
    const origen = mapa[dialogoId];
    if (!origen) return [];
    if (typeof origen === 'function') {
      return origen(flags || {}, DIALOGOS).slice();
    }
    return origen.slice();
  }

  return {
    registrarDialogos,
    registrarRepeticiones,
    obtenerDialogo
  };
})();