window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  // Cambiar a false en el Hito 4 para desactivar el atajo temporal de pruebas
  const MODO_PRUEBAS = true;

  const AudioMod = window.JuegoNavidad.Audio;
  const Sprites = window.JuegoNavidad.Sprites;
  const Historia = window.JuegoNavidad.Historia;
  const Escenas = window.JuegoNavidad.Escenas;
  const Minijuegos = window.JuegoNavidad.Minijuegos;

  const canvas = document.getElementById('juegoCanvas');
  const ctx = canvas.getContext('2d');

  // Referencias de interfaz
  const hudUbicacion = document.getElementById('ubicacion-badge');
  const btnJugar = document.getElementById('btn-jugar');
  const btnReiniciar = document.getElementById('btn-reiniciar');
  const btnMusica = document.getElementById('btn-musica');
  const btnCiudades = document.getElementById('btn-ciudades');
  const menuCiudades = document.getElementById('menu-ciudades');
  const panelPruebas = document.getElementById('panel-pruebas');
  const listaPruebas = document.getElementById('lista-pruebas');
  const btnCerrarPruebas = document.getElementById('btn-cerrar-pruebas');
  const pantallaTitulo = document.getElementById('pantalla-titulo');
  const pantallaFinHito = document.getElementById('pantalla-fin-hito');

  const panelMision = document.getElementById('panel-mision');
  const misionTexto = document.getElementById('mision-texto');

  const dialogoContenedor = document.getElementById('dialogo-contenedor');
  const dialogoBox = document.getElementById('dialogo-box');
  const dialogoRetratoWrap = document.getElementById('dialogo-retrato-wrap');
  const dialogoRetratoCanvas = document.getElementById('dialogo-retrato');
  const retratoCtx = dialogoRetratoCanvas.getContext('2d');
  const dialogoNombre = document.getElementById('dialogo-nombre');
  const dialogoSiguiente = document.getElementById('dialogo-siguiente');
  const dialogoTexto = document.getElementById('dialogo-texto');
  const dialogoTraduccion = document.getElementById('dialogo-traduccion');
  const dialogoOpciones = document.getElementById('dialogo-opciones');

  const btnIzq = document.getElementById('btn-izq');
  const btnDer = document.getElementById('btn-der');
  const btnAccion = document.getElementById('btn-accion');

  const primeraEscena = Escenas.listar()[0] || null;
  let arrastrandoCanvas = false;

  // Estado del juego
  const estado = {
    modo: 'TITULO', // TITULO | EXPLORANDO | DIALOGO | ANIMACION | MINIJUEGO | VUELO | FIN_HITO
    escenaActual: primeraEscena,
    ciudadesVisitadas: [],
    tiempo: 0,
    viewW: 480,
    camX: 0,
    camLookAhead: 0,
    zoom: 1,
    zoomFocoX: 240,
    zoomFocoY: 135,
    shake: 0,
    flash: 0,
    flashColor: '#ffffff',
    fadeEscena: 0,
    cartelCiudad: { texto: '', tiempo: 0, duracion: 2.6 },
    particulas: [],
    cinematica: null,
    extrasEscena: {},
    etiquetaMinijuego: '▶ ACCIÓN',
    jugador: {
      x: primeraEscena ? primeraEscena.inicioX : 95,
      yOffset: 0,
      rotacion: 0,
      sinSombra: false,
      oculto: false,
      dir: 1,
      vel: 98,
      velActual: 0,
      caminando: false,
      timerPaso: 0,
      llevaRegalo: true,
      posePersistente: null
    },
    teclas: {
      izq: false,
      der: false
    },
    hablados: {},
    flags: {},
    posesPersistentes: {},
    npcExtras: {},
    dialogo: {
      lista: [],
      indice: 0,
      npcActual: null,
      charsVisibles: 0,
      timerLetra: 0,
      terminadoLinea: false,
      esperandoOpcion: false,
      poseTempJavi: null,
      poseTempNpc: null,
      poseTempNpcId: null,
      noMarcarHablado: false,
      alCerrar: null,
      cinematicaLineaEjecutada: false
    },
    vuelo: {
      progreso: 0,
      destino: null,
      titulo: '',
      haciaEuropa: true
    }
  };

  function claveNpc(npc, escena) {
    const sc = escena || estado.escenaActual;
    return sc.id + ':' + npc.id;
  }

  function buscarNpcPorId(idNpc, escena) {
    const sc = escena || estado.escenaActual;
    if (!sc || !sc.npcs) return null;
    return sc.npcs.find((n) => n.id === idNpc) || null;
  }

  function obtenerExtraNpc(npc) {
    const clave = claveNpc(npc);
    if (!estado.npcExtras[clave]) {
      estado.npcExtras[clave] = {};
    }
    return estado.npcExtras[clave];
  }

  function obtenerXNpc(npc) {
    const extra = estado.npcExtras[claveNpc(npc)];
    return extra && typeof extra.x === 'number' ? extra.x : npc.x;
  }

  function npcYaHablo(npc) {
    if (!npc) return false;
    return Boolean(estado.hablados[claveNpc(npc)]);
  }

  function enfocarCamara(mundoX, dt, velocidad) {
    const sc = estado.escenaActual;
    if (!sc) return;
    const maxCam = Math.max(0, sc.anchoMundo - estado.viewW);
    const targetCam = Math.max(0, Math.min(maxCam, mundoX - estado.viewW * 0.5));
    estado.camX += (targetCam - estado.camX) * Math.min(1, dt * (velocidad || 7));
  }

  function ocultarUIAnimacion() {
    dialogoContenedor.classList.add('oculto');
    panelMision.classList.add('oculto');
    ocultarBotonAccion();
  }

  // --- PARTÍCULAS Y EFECTOS VISUALES ---
  function crearSalpicadura(x, y, cantidad) {
    for (let i = 0; i < (cantidad || 22); i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const vel = 45 + Math.random() * 95;
      estado.particulas.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 4,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel - 25,
        grav: 260,
        vida: 0.45 + Math.random() * 0.35,
        maxVida: 0.8,
        tam: Math.random() > 0.4 ? 3 : 2,
        color: Math.random() > 0.35 ? '#8ce8ff' : '#ffffff'
      });
    }
  }

  function crearChispas(x, y, color1, color2, cantidad) {
    for (let i = 0; i < (cantidad || 18); i++) {
      const ang = Math.random() * Math.PI * 2;
      const vel = 35 + Math.random() * 110;
      estado.particulas.push({
        x,
        y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        grav: 60,
        vida: 0.35 + Math.random() * 0.3,
        maxVida: 0.65,
        tam: Math.random() > 0.5 ? 3 : 2,
        color: Math.random() > 0.5 ? color1 : color2
      });
    }
  }

  function emitirPolvoPaso(x, sueloY, dir, esNieve) {
    const cant = esNieve ? 3 : 2;
    for (let i = 0; i < cant; i++) {
      estado.particulas.push({
        x: x - dir * (4 + Math.random() * 4),
        y: sueloY - 1 - Math.random() * 2,
        vx: -dir * (10 + Math.random() * 16) + (Math.random() - 0.5) * 8,
        vy: -(8 + Math.random() * 14),
        grav: esNieve ? 32 : 18,
        vida: 0.24 + Math.random() * 0.16,
        maxVida: 0.40,
        tam: Math.random() > 0.45 ? 2 : 1,
        color: esNieve ? (i === 0 ? '#ffffff' : '#bfeaff') : (i === 0 ? '#d8cfb8' : '#a89f8d')
      });
    }
  }

  function actualizarParticulas(dt) {
    for (let i = estado.particulas.length - 1; i >= 0; i--) {
      const p = estado.particulas[i];
      p.vida -= dt;
      if (p.vida <= 0) {
        estado.particulas.splice(i, 1);
        continue;
      }
      p.vy += p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  function dibujarParticulas() {
    estado.particulas.forEach((p) => {
      const alpha = Math.max(0, Math.min(1, p.vida / p.maxVida));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - estado.camX), Math.round(p.y), p.tam, p.tam);
    });
    ctx.globalAlpha = 1;
  }

  function dibujarBannerArcade(texto, y, colorBorde, colorTexto) {
    ctx.font = 'bold 11px monospace';
    const ancho = Math.max(124, Math.round(ctx.measureText(texto).width + 24));
    const bx = Math.round(estado.viewW * 0.5 - ancho * 0.5);
    ctx.fillStyle = 'rgba(13, 17, 36, 0.94)';
    ctx.fillRect(bx, y, ancho, 24);
    ctx.strokeStyle = colorBorde || '#ffd670';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 1, y + 1, ancho - 2, 22);
    ctx.fillStyle = colorTexto || '#ffd670';
    ctx.textAlign = 'center';
    ctx.fillText(texto, Math.round(estado.viewW * 0.5), y + 16);
  }

  // --- API COMPARTIDA PARA ESCENAS Y CINEMÁTICAS ---
  const apiEscena = {
    estado,
    AudioMod,
    Sprites,
    Historia,
    Escenas,
    Minijuegos,
    claveNpc,
    buscarNpcPorId,
    obtenerExtraNpc,
    obtenerXNpc,
    npcYaHablo,
    enfocarCamara,
    ocultarUIAnimacion,
    crearSalpicadura,
    crearChispas,
    dibujarBannerArcade,
    iniciarCinematica,
    finalizarCinematicaADialogo,
    finalizarCinematicaAExplorando,
    iniciarDialogoPorId,
    iniciarVuelo,
    iniciarMinijuego
  };

  // --- MENÚ DE CIUDADES YA VISITADAS (CERO SPOILERS) ---
  function registrarCiudadVisitada(idEscena) {
    if (!Escenas.obtener(idEscena)) return;
    if (!estado.ciudadesVisitadas.includes(idEscena)) {
      estado.ciudadesVisitadas.push(idEscena);
    }
    actualizarMenuCiudades();
  }

  function actualizarMenuCiudades() {
    if (estado.ciudadesVisitadas.length <= 1 || estado.modo === 'TITULO') {
      btnCiudades.classList.add('oculto');
      menuCiudades.classList.add('oculto');
      return;
    }

    btnCiudades.classList.remove('oculto');
    menuCiudades.innerHTML = '<div class="menu-titulo">Ciudades visitadas</div>';

    estado.ciudadesVisitadas.forEach((id) => {
      const sc = Escenas.obtener(id);
      if (!sc) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-ciudad-item' + (estado.escenaActual.id === id ? ' actual' : '');
      btn.textContent = sc.nombreCorto + (estado.escenaActual.id === id ? ' (aquí)' : '');
      btn.addEventListener('click', () => {
        AudioMod.iniciar();
        AudioMod.efectoUi();
        menuCiudades.classList.add('oculto');
        if (estado.escenaActual.id !== id) {
          cargarEscena(id);
        }
      });
      menuCiudades.appendChild(btn);
    });
  }

  // --- PANEL DE PRUEBAS GENERADO AUTOMÁTICAMENTE ---
  function construirPanelPruebas() {
    if (!listaPruebas) return;
    listaPruebas.innerHTML = '';

    const tituloCiudades = document.createElement('div');
    tituloCiudades.className = 'pruebas-seccion';
    tituloCiudades.textContent = '🗺️ CIUDADES Y ESCENAS';
    listaPruebas.appendChild(tituloCiudades);

    Escenas.listar().forEach((sc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-ciudad-item';
      btn.textContent = sc.etiquetaPrueba || ('Ir a ' + sc.nombreCorto);
      btn.addEventListener('click', () => {
        AudioMod.iniciar();
        AudioMod.efectoUi();
        Minijuegos.detener();
        panelPruebas.classList.add('oculto');
        pantallaTitulo.classList.add('oculto');
        if (typeof sc.alReiniciarPrueba === 'function') {
          sc.alReiniciarPrueba(apiEscena);
        }
        cargarEscena(sc.id);
      });
      listaPruebas.appendChild(btn);
    });

    const tituloMini = document.createElement('div');
    tituloMini.className = 'pruebas-seccion';
    tituloMini.textContent = '🎮 MINIJUEGOS DIRECTOS';
    listaPruebas.appendChild(tituloMini);

    const accesosMinijuegos = [
      {
        id: 'tensiometro',
        escenaId: 'merida',
        etiqueta: '🩺 Tensiómetro (Mérida)',
        etiquetaBoton: '🩺 MEDIR'
      },
      {
        id: 'carterista',
        escenaId: 'torino',
        etiqueta: '🛴 Dani vs. Carterista (Torino)',
        etiquetaBoton: '🛴 IMPULSO'
      },
      {
        id: 'escarcha',
        escenaId: 'quito',
        etiqueta: '❄️ Etiqueta congelada (Quito)',
        etiquetaBoton: '❄️ RASPAR'
      }
    ];

    accesosMinijuegos.forEach((mj) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-ciudad-item btn-prueba-mini';
      btn.textContent = mj.etiqueta;
      btn.addEventListener('click', () => {
        AudioMod.iniciar();
        AudioMod.efectoUi();
        Minijuegos.detener();
        panelPruebas.classList.add('oculto');
        pantallaTitulo.classList.add('oculto');
        const escenaObj = Escenas.obtener(mj.escenaId);
        if (escenaObj) {
          cargarEscena(mj.escenaId);
        }
        iniciarMinijuego(mj.id, {
          etiquetaBoton: mj.etiquetaBoton,
          onCompletar: () => {
            estado.modo = 'EXPLORANDO';
            actualizarPanelMision();
          }
        });
      });
      listaPruebas.appendChild(btn);
    });

    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'btn-ciudad-item';
    btnReset.textContent = '↺ Reiniciar partida completa';
    btnReset.addEventListener('click', () => {
      AudioMod.iniciar();
      AudioMod.efectoUi();
      Minijuegos.detener();
      panelPruebas.classList.add('oculto');
      pantallaTitulo.classList.add('oculto');
      reiniciarPartidaCompleta();
    });
    listaPruebas.appendChild(btnReset);
  }

  // --- AJUSTE RESPONSIVE MOBILE-FIRST ---
  function actualizarDimensionesCanvas() {
    const esMovilVertical = window.innerWidth <= 768 && window.innerHeight > window.innerWidth;
    const nuevoW = esMovilVertical ? 320 : 480;
    if (canvas.width !== nuevoW || canvas.height !== 270) {
      canvas.width = nuevoW;
      canvas.height = 270;
    }
    ctx.imageSmoothingEnabled = false;
    retratoCtx.imageSmoothingEnabled = false;
    estado.viewW = nuevoW;

    if (estado.escenaActual) {
      const maxCam = Math.max(0, estado.escenaActual.anchoMundo - estado.viewW);
      estado.camX = Math.max(0, Math.min(maxCam, estado.jugador.x - estado.viewW * 0.44));
    }
  }

  window.addEventListener('resize', actualizarDimensionesCanvas);
  window.addEventListener('orientationchange', actualizarDimensionesCanvas);

  function obtenerCoordenadasCanvas(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * estado.viewW;
    const y = ((e.clientY - rect.top) / rect.height) * 270;
    return { x, y };
  }

  function obtenerAccionContextual() {
    const sc = estado.escenaActual;
    if (!sc || typeof sc.obtenerAccionContextual !== 'function') return null;
    return sc.obtenerAccionContextual(apiEscena) || null;
  }

  function elegirInteraccionExplorando() {
    const npc = obtenerNpcCercano();
    if (npc && !npcYaHablo(npc)) {
      return { tipo: 'npc_nuevo', npc };
    }
    if (cercaDelPortal()) {
      return { tipo: 'portal' };
    }
    const ctxAcc = obtenerAccionContextual();
    if (ctxAcc && npc) {
      if (typeof ctxAcc.x === 'number') {
        const distCtx = Math.abs(estado.jugador.x - ctxAcc.x);
        const distNpc = Math.abs(estado.jugador.x - obtenerXNpc(npc));
        if (distNpc < distCtx) {
          return { tipo: 'npc_repetir', npc };
        }
      }
      return { tipo: 'contextual', accion: ctxAcc };
    }
    if (ctxAcc) {
      return { tipo: 'contextual', accion: ctxAcc };
    }
    if (npc) {
      return { tipo: 'npc_repetir', npc };
    }
    return null;
  }

  function actualizarPanelMision() {
    if (estado.modo !== 'EXPLORANDO') {
      panelMision.classList.add('oculto');
      return;
    }
    panelMision.classList.remove('oculto');

    const inter = elegirInteraccionExplorando();
    if (inter && inter.tipo === 'npc_nuevo') {
      const etiquetaNpc = inter.npc.nombreGrupo || inter.npc.nombre;
      misionTexto.textContent = 'Estás frente a ' + etiquetaNpc + '. Toca HABLAR para conversar.';
      return;
    }
    if (inter && inter.tipo === 'portal') {
      misionTexto.textContent = 'Llegaste al punto de viaje. Toca VIAJAR para tomar el avión.';
      return;
    }
    if (inter && inter.tipo === 'contextual' && inter.accion.mensajeMision) {
      misionTexto.textContent = inter.accion.mensajeMision;
      return;
    }
    if (inter && inter.tipo === 'npc_repetir') {
      misionTexto.textContent = 'Estás frente a ' + inter.npc.nombre + '. Toca ¿ALGO MÁS? para conversar.';
      return;
    }
    if (escenaListaParaViajar()) {
      misionTexto.textContent = '¡Ya tienes la pista! Camina hacia la derecha (▶) hasta el cartel de vuelo.';
      return;
    }
    const sc = estado.escenaActual;
    const pendiente = sc.npcs.find((n) => n.requerido && !estado.hablados[claveNpc(n, sc)]);
    if (pendiente) {
      const dirTxt = obtenerXNpc(pendiente) >= estado.jugador.x ? 'a la derecha (▶)' : 'a la izquierda (◀)';
      const destinoNombre = pendiente.nombreGrupo || pendiente.nombre;
      misionTexto.textContent = 'Sigue ' + dirTxt + ' y habla con ' + destinoNombre + ' (tiene un "!" arriba).';
    } else {
      misionTexto.textContent = 'Explora la ciudad con ◀ ▶.';
    }
  }

  function ocultarBotonAccion() {
    btnAccion.classList.remove('destacado', 'secundario');
    btnAccion.classList.add('invisible');
    btnAccion.textContent = '';
  }

  function resetearJugadorVisual() {
    estado.jugador.yOffset = 0;
    estado.jugador.rotacion = 0;
    estado.jugador.sinSombra = false;
    estado.jugador.oculto = false;
    estado.jugador.caminando = false;
    estado.jugador.posePersistente = null;
  }

  function reiniciarPartidaCompleta() {
    estado.hablados = {};
    estado.flags = {};
    estado.posesPersistentes = {};
    estado.npcExtras = {};
    estado.ciudadesVisitadas = [];
    estado.jugador.llevaRegalo = true;
    resetearJugadorVisual();
    const inicial = Escenas.listar()[0];
    if (inicial) cargarEscena(inicial.id);
  }

  function cargarEscena(idEscena) {
    const sc = Escenas.obtener(idEscena);
    if (!sc) return;

    Minijuegos.detener();
    menuCiudades.classList.add('oculto');
    estado.escenaActual = sc;
    estado.jugador.x = sc.inicioX;
    estado.jugador.dir = 1;
    estado.jugador.velActual = 0;
    estado.jugador.llevaRegalo = true;
    estado.camLookAhead = 12;
    resetearJugadorVisual();
    estado.cinematica = null;
    estado.particulas = [];
    estado.extrasEscena = {};
    estado.zoom = 1;
    estado.zoomFocoX = estado.viewW * 0.5;
    estado.zoomFocoY = 135;
    estado.shake = 0;
    estado.flash = 0;
    estado.fadeEscena = 1;
    estado.cartelCiudad = { texto: sc.tituloHud || sc.nombreCorto || '', tiempo: 0, duracion: 2.5 };
    estado.modo = 'EXPLORANDO';

    registrarCiudadVisitada(idEscena);
    AudioMod.setVolumenDialogo(false);
    if (typeof AudioMod.efectoLlegada === 'function') {
      AudioMod.efectoLlegada();
    }

    actualizarDimensionesCanvas();
    hudUbicacion.textContent = sc.tituloHud;
    pantallaFinHito.classList.add('oculto');
    dialogoContenedor.classList.add('oculto');
    dialogoContenedor.classList.remove('con-opciones');
    dialogoOpciones.classList.add('oculto');
    ocultarBotonAccion();

    if (typeof sc.alEntrar === 'function' && sc.alEntrar(apiEscena) === true) {
      return;
    }

    const tema = typeof sc.musicaNormal === 'function' ? sc.musicaNormal(apiEscena) : sc.id;
    AudioMod.cambiarMusica(tema);
    actualizarPanelMision();
  }

  function escenaListaParaViajar() {
    const sc = estado.escenaActual;
    if (!sc) return false;
    return sc.npcs.every((npc) => !npc.requerido || estado.hablados[claveNpc(npc, sc)]);
  }

  function obtenerNpcCercano() {
    const sc = estado.escenaActual;
    if (!sc) return null;
    let mejor = null;
    let distMin = 62;
    sc.npcs.forEach((npc) => {
      const extra = estado.npcExtras[claveNpc(npc, sc)];
      if (extra && extra.oculto) return;
      const d = Math.abs(estado.jugador.x - obtenerXNpc(npc));
      if (d < distMin) {
        distMin = d;
        mejor = npc;
      }
    });
    return mejor;
  }

  function cercaDelPortal() {
    if (!escenaListaParaViajar()) return false;
    return Math.abs(estado.jugador.x - estado.escenaActual.portalX) < 52;
  }

  // --- GESTOR GENÉRICO DE CINEMÁTICAS DE ESCENA ---
  function iniciarCinematica(nombre, payload) {
    const sc = estado.escenaActual;
    const def = sc && sc.cinematicas && sc.cinematicas[nombre];
    if (!def || typeof def.iniciar !== 'function') return false;

    const datos = def.iniciar(apiEscena, payload);
    if (!datos) return false;

    datos.tipo = nombre;
    datos.t = 0;
    estado.cinematica = datos;
    estado.modo = 'ANIMACION';
    return true;
  }

  function actualizarCinematica(dt) {
    const c = estado.cinematica;
    if (!c) return;
    c.t += dt;

    const sc = estado.escenaActual;
    const def = sc && sc.cinematicas && sc.cinematicas[c.tipo];
    if (def && typeof def.actualizar === 'function') {
      def.actualizar(c, dt, apiEscena);
    }
  }

  function finalizarCinematicaADialogo(avanzarSiguienteLinea) {
    estado.cinematica = null;
    estado.modo = 'DIALOGO';
    AudioMod.setVolumenDialogo(true);
    dialogoContenedor.classList.remove('oculto');
    if (avanzarSiguienteLinea) {
      estado.dialogo.indice++;
      estado.dialogo.cinematicaLineaEjecutada = false;
      if (estado.dialogo.indice < estado.dialogo.lista.length) {
        mostrarLineaActual();
      } else {
        cerrarDialogo();
      }
    } else {
      mostrarLineaActual();
    }
  }

  function finalizarCinematicaAExplorando() {
    estado.cinematica = null;
    estado.modo = 'EXPLORANDO';
    actualizarPanelMision();
  }

  function iniciarMinijuego(nombre, opts) {
    const cfg = opts || {};
    estado.etiquetaMinijuego = cfg.etiquetaBoton || '▶ ACCIÓN';
    estado.modo = 'MINIJUEGO';
    panelMision.classList.add('oculto');
    dialogoContenedor.classList.add('oculto');
    Minijuegos.iniciar(nombre, cfg);
  }

  // --- EFECTOS DE HISTORIA / DECISIONES ---
  function aplicarEfecto(efecto) {
    if (!efecto) return false;

    if (efecto.musica) {
      AudioMod.cambiarMusica(efecto.musica);
    }

    if (efecto.sonido) {
      const argSonido = efecto.sonido === 'paso' ? Boolean(estado.escenaActual.pasosNieve) : undefined;
      AudioMod.reproducirEfecto(efecto.sonido, argSonido);
    }

    if (efecto.flag) {
      estado.flags[efecto.flag] = efecto.valorFlag !== undefined ? efecto.valorFlag : true;
    }
    if (efecto.flagsExtra) {
      Object.keys(efecto.flagsExtra).forEach((k) => {
        estado.flags[k] = efecto.flagsExtra[k];
      });
    }

    if (Array.isArray(efecto.marcarGrupo)) {
      efecto.marcarGrupo.forEach((idNpc) => {
        const npcObj = buscarNpcPorId(idNpc);
        if (npcObj) {
          estado.hablados[claveNpc(npcObj)] = true;
        }
      });
    }

    if (efecto.extrasEscena) {
      Object.assign(estado.extrasEscena, efecto.extrasEscena);
    }

    if (typeof efecto.llevaRegalo === 'boolean') {
      estado.jugador.llevaRegalo = efecto.llevaRegalo;
    }

    if (efecto.fijarPoseJavi !== undefined) {
      estado.jugador.posePersistente = efecto.fijarPoseJavi;
    }

    if (efecto.fijarPoseNpc !== undefined && estado.dialogo.npcActual) {
      estado.posesPersistentes[claveNpc(estado.dialogo.npcActual)] = efecto.fijarPoseNpc;
    }

    if (efecto.alCerrar) {
      estado.dialogo.alCerrar = efecto.alCerrar;
    }

    if (efecto.evento) {
      const sc = estado.escenaActual;
      const fn = sc && sc.eventos && sc.eventos[efecto.evento];
      if (typeof fn === 'function') {
        return Boolean(fn(apiEscena, efecto));
      }
    }

    return false;
  }

  // --- SISTEMA DE DIÁLOGOS CON RETRATOS, POSES Y DECISIONES ---
  function abrirSecuenciaDialogo(lineas, npc) {
    if (!lineas || !lineas.length) return;

    AudioMod.setVolumenDialogo(true);
    menuCiudades.classList.add('oculto');
    estado.modo = 'DIALOGO';
    estado.teclas.izq = false;
    estado.teclas.der = false;
    estado.jugador.caminando = false;

    if (npc) {
      const npcX = obtenerXNpc(npc);
      estado.jugador.dir = npcX >= estado.jugador.x ? 1 : -1;
      npc.dir = estado.jugador.x >= npcX ? 1 : -1;
    }

    estado.dialogo.lista = lineas;
    estado.dialogo.indice = 0;
    estado.dialogo.npcActual = npc || null;
    estado.dialogo.esperandoOpcion = false;
    estado.dialogo.poseTempJavi = null;
    estado.dialogo.poseTempNpc = null;
    estado.dialogo.poseTempNpcId = null;
    estado.dialogo.noMarcarHablado = lineas.some((l) => Boolean(l.noMarcarHablado));
    estado.dialogo.alCerrar = null;
    estado.dialogo.cinematicaLineaEjecutada = false;

    panelMision.classList.add('oculto');
    dialogoContenedor.classList.remove('oculto');
    mostrarLineaActual();
  }

  function iniciarDialogo(npc) {
    const yaHablo = npcYaHablo(npc);
    const lineas = npc.dialogoId
      ? Historia.obtenerDialogo(npc.dialogoId, estado.flags, yaHablo)
      : (npc.dialogo ? npc.dialogo.slice() : []);
    if (!lineas.length) return;
    AudioMod.efectoUi();
    abrirSecuenciaDialogo(lineas, npc);
  }

  function iniciarDialogoPorId(dialogoId, npc) {
    const lineas = Historia.obtenerDialogo(dialogoId, estado.flags, false);
    if (!lineas.length) return;
    abrirSecuenciaDialogo(lineas, npc);
  }

  function mostrarLineaActual() {
    const linea = estado.dialogo.lista[estado.dialogo.indice];
    if (!linea) return;

    if (linea.cinematicaAntes && !estado.dialogo.cinematicaLineaEjecutada) {
      estado.dialogo.cinematicaLineaEjecutada = true;
      if (iniciarCinematica(linea.cinematicaAntes, estado.dialogo.npcActual)) {
        return;
      }
    }

    dialogoNombre.textContent = linea.quien;
    dialogoTexto.textContent = '';
    estado.dialogo.charsVisibles = 0;
    estado.dialogo.timerLetra = 0;
    estado.dialogo.terminadoLinea = false;
    estado.dialogo.esperandoOpcion = false;

    estado.dialogo.poseTempJavi = linea.poseJavi || (linea.retrato === 'javi' && linea.pose ? linea.pose : null);
    estado.dialogo.poseTempNpc = linea.poseNpc || (linea.retrato !== 'javi' && linea.pose ? linea.pose : null);
    const npcQueHabla = linea.retrato && linea.retrato !== 'javi' ? buscarNpcPorId(linea.retrato) : null;
    estado.dialogo.poseTempNpcId = npcQueHabla ? npcQueHabla.id : (estado.dialogo.npcActual ? estado.dialogo.npcActual.id : null);

    if (npcQueHabla) {
      const nx = obtenerXNpc(npcQueHabla);
      estado.jugador.dir = nx >= estado.jugador.x ? 1 : -1;
      npcQueHabla.dir = estado.jugador.x >= nx ? 1 : -1;
    }

    const idRetrato = linea.retrato !== undefined ? linea.retrato : linea.voz;
    if (idRetrato && idRetrato !== 'narrador') {
      dialogoRetratoWrap.classList.remove('oculto');
      dibujarRetratoActual();
    } else {
      dialogoRetratoWrap.classList.add('oculto');
    }

    if (linea.traduccion) {
      dialogoTraduccion.textContent = linea.traduccion;
      dialogoTraduccion.classList.remove('oculto');
    } else {
      dialogoTraduccion.classList.add('oculto');
    }

    dialogoOpciones.innerHTML = '';
    dialogoOpciones.classList.add('oculto');
    dialogoContenedor.classList.remove('con-opciones');
    dialogoSiguiente.textContent = 'TOCA PARA SEGUIR ▾';

    if (linea.efecto) {
      aplicarEfecto(linea.efecto);
    }
  }

  function mostrarOpcionesDeLinea(linea) {
    estado.dialogo.esperandoOpcion = true;
    dialogoSiguiente.textContent = 'TOCA LA OPCIÓN ▾';
    dialogoOpciones.innerHTML = '';

    linea.opciones.forEach((op, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-opcion';
      btn.textContent = op.texto;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        seleccionarOpcion(idx);
      });
      dialogoOpciones.appendChild(btn);
    });

    dialogoContenedor.classList.add('con-opciones');
    dialogoOpciones.classList.remove('oculto');
  }

  function seleccionarOpcion(indiceOpcion) {
    if (estado.modo !== 'DIALOGO' || !estado.dialogo.esperandoOpcion) return;
    const linea = estado.dialogo.lista[estado.dialogo.indice];
    if (!linea || !linea.opciones || !linea.opciones[indiceOpcion]) return;

    const elegida = linea.opciones[indiceOpcion];
    AudioMod.iniciar();

    if (elegida.siguiente && elegida.siguiente.length) {
      estado.dialogo.lista.splice(estado.dialogo.indice + 1, 0, ...elegida.siguiente);
    }

    estado.dialogo.esperandoOpcion = false;
    dialogoOpciones.innerHTML = '';
    dialogoOpciones.classList.add('oculto');
    dialogoContenedor.classList.remove('con-opciones');

    const inicioCinematica = elegida.efecto ? aplicarEfecto(elegida.efecto) : false;
    if (inicioCinematica) return;

    estado.dialogo.indice++;
    estado.dialogo.cinematicaLineaEjecutada = false;
    if (estado.dialogo.indice < estado.dialogo.lista.length) {
      mostrarLineaActual();
    } else {
      cerrarDialogo();
    }
  }

  function finalizarLineaActual() {
    const linea = estado.dialogo.lista[estado.dialogo.indice];
    estado.dialogo.charsVisibles = linea.texto.length;
    dialogoTexto.textContent = linea.texto;
    estado.dialogo.terminadoLinea = true;

    if (linea.opciones && linea.opciones.length) {
      mostrarOpcionesDeLinea(linea);
    }
  }

  function avanzarDialogo() {
    if (estado.modo !== 'DIALOGO') return;
    if (estado.dialogo.esperandoOpcion) return;

    if (!estado.dialogo.terminadoLinea) {
      finalizarLineaActual();
      return;
    }

    AudioMod.efectoUi();
    estado.dialogo.indice++;
    estado.dialogo.cinematicaLineaEjecutada = false;
    if (estado.dialogo.indice < estado.dialogo.lista.length) {
      mostrarLineaActual();
    } else {
      cerrarDialogo();
    }
  }

  function cerrarDialogo() {
    const sc = estado.escenaActual;
    const npc = estado.dialogo.npcActual;
    const alCerrar = estado.dialogo.alCerrar;
    const antesListo = escenaListaParaViajar();

    if (npc && !estado.dialogo.noMarcarHablado) {
      estado.hablados[claveNpc(npc, sc)] = true;
    }
    if (!antesListo && escenaListaParaViajar() && !alCerrar) {
      AudioMod.efectoPista();
    }

    AudioMod.setVolumenDialogo(false);
    dialogoContenedor.classList.add('oculto');
    dialogoContenedor.classList.remove('con-opciones');
    dialogoOpciones.classList.add('oculto');
    estado.dialogo.npcActual = null;
    estado.dialogo.poseTempJavi = null;
    estado.dialogo.poseTempNpc = null;
    estado.dialogo.poseTempNpcId = null;
    estado.dialogo.esperandoOpcion = false;
    estado.dialogo.noMarcarHablado = false;
    estado.dialogo.alCerrar = null;
    estado.dialogo.cinematicaLineaEjecutada = false;

    if (typeof sc.alCerrarDialogo === 'function') {
      sc.alCerrarDialogo(apiEscena);
    }

    if (alCerrar && sc.alCerrarAcciones && typeof sc.alCerrarAcciones[alCerrar] === 'function') {
      if (sc.alCerrarAcciones[alCerrar](apiEscena, npc) === true) {
        return;
      }
    }

    estado.modo = 'EXPLORANDO';
    actualizarPanelMision();
  }

  function dibujarRetratoActual() {
    if (estado.modo !== 'DIALOGO') return;
    const linea = estado.dialogo.lista[estado.dialogo.indice];
    if (!linea) return;
    const idRetrato = linea.retrato !== undefined ? linea.retrato : linea.voz;
    if (!idRetrato || idRetrato === 'narrador') return;

    Sprites.dibujarRetrato(retratoCtx, idRetrato, {
      emocion: linea.emocion || 'normal',
      hablando: !estado.dialogo.terminadoLinea,
      tiempo: estado.tiempo
    });
  }

  // --- TRANSICIÓN DE VUELO ---
  function iniciarVuelo(destino, titulo, haciaEuropa) {
    estado.modo = 'VUELO';
    estado.vuelo.progreso = 0;
    estado.vuelo.destino = destino;
    estado.vuelo.titulo = titulo;
    estado.vuelo.haciaEuropa = haciaEuropa !== undefined
      ? Boolean(haciaEuropa)
      : Boolean(estado.escenaActual && estado.escenaActual.vueloHaciaEuropa !== false);
    menuCiudades.classList.add('oculto');
    panelMision.classList.add('oculto');
    ocultarBotonAccion();
    AudioMod.setVolumenDialogo(false);
    AudioMod.cambiarMusica('silencio');
    AudioMod.efectoVuelo();
  }

  function ejecutarAccionPrincipal() {
    AudioMod.iniciar();
    if (estado.modo === 'MINIJUEGO') {
      Minijuegos.accion();
      return;
    }
    if (estado.modo === 'DIALOGO') {
      avanzarDialogo();
      return;
    }
    if (estado.modo !== 'EXPLORANDO') return;

    const inter = elegirInteraccionExplorando();
    if (!inter) return;

    if (inter.tipo === 'npc_nuevo' || inter.tipo === 'npc_repetir') {
      iniciarDialogo(inter.npc);
      return;
    }
    if (inter.tipo === 'portal') {
      iniciarVuelo(
        estado.escenaActual.destinoSiguiente,
        estado.escenaActual.vueloTexto,
        estado.escenaActual.vueloHaciaEuropa
      );
      return;
    }
    if (inter.tipo === 'contextual' && typeof inter.accion.ejecutar === 'function') {
      inter.accion.ejecutar(apiEscena);
    }
  }

  // --- ACTUALIZACIÓN POR FRAME ---
  function actualizar(dt) {
    estado.tiempo += dt;
    if (estado.shake > 0) estado.shake = Math.max(0, estado.shake - dt);
    if (estado.flash > 0) estado.flash = Math.max(0, estado.flash - dt);
    if (estado.fadeEscena > 0) estado.fadeEscena = Math.max(0, estado.fadeEscena - dt * 2.2);
    if (estado.cartelCiudad && estado.cartelCiudad.texto && estado.cartelCiudad.tiempo < estado.cartelCiudad.duracion) {
      estado.cartelCiudad.tiempo += dt;
    }
    actualizarParticulas(dt);

    const sc = estado.escenaActual;
    if (!sc) return;

    if (estado.modo === 'TITULO') {
      if (typeof sc.alActualizar === 'function') {
        sc.alActualizar(dt, apiEscena);
      }
      const maxCam = Math.max(0, sc.anchoMundo - estado.viewW);
      estado.camX = (Math.sin(estado.tiempo * 0.25) * 0.5 + 0.5) * maxCam * 0.55;
      ocultarBotonAccion();
      return;
    }

    if (estado.modo === 'ANIMACION') {
      actualizarCinematica(dt);
      return;
    }

    if (estado.modo === 'MINIJUEGO') {
      Minijuegos.actualizar(dt);
      const btnEst = Minijuegos.obtenerEstadoBoton();
      if (btnEst && btnEst.visible === false) {
        ocultarBotonAccion();
      } else {
        const esDestacado = !btnEst || btnEst.destacado !== false;
        btnAccion.classList.remove('invisible', esDestacado ? 'secundario' : 'destacado');
        btnAccion.classList.add(esDestacado ? 'destacado' : 'secundario');
        btnAccion.textContent = (btnEst && btnEst.etiqueta) || estado.etiquetaMinijuego;
      }
      return;
    }

    if (estado.modo === 'EXPLORANDO') {
      const j = estado.jugador;
      let mov = 0;
      if (estado.teclas.izq) mov -= 1;
      if (estado.teclas.der) mov += 1;

      const velObj = mov * j.vel;
      j.velActual += (velObj - j.velActual) * Math.min(1, dt * 16);
      if (Math.abs(j.velActual) < 2 && mov === 0) j.velActual = 0;

      if (Math.abs(j.velActual) > 1) {
        j.x += j.velActual * dt;
      }

      if (mov !== 0) {
        j.dir = mov;
        j.caminando = true;
        j.timerPaso += dt;
        if (j.timerPaso > 0.24) {
          j.timerPaso = 0;
          AudioMod.efectoPaso(Boolean(sc.pasosNieve));
          emitirPolvoPaso(j.x, sc.sueloY, j.dir, Boolean(sc.pasosNieve));
        }
      } else {
        j.caminando = false;
        j.timerPaso = Math.min(j.timerPaso, 0.16);
      }

      const maxX = sc.anchoMundo - 32;
      j.x = Math.max(26, Math.min(maxX, j.x));

      if (typeof sc.alActualizar === 'function') {
        sc.alActualizar(dt, apiEscena);
      }

      const lookObj = j.dir * (estado.viewW <= 340 ? 12 : 20);
      estado.camLookAhead += (lookObj - estado.camLookAhead) * Math.min(1, dt * 3.8);
      const maxCam = Math.max(0, sc.anchoMundo - estado.viewW);
      const targetCam = Math.max(0, Math.min(maxCam, j.x + estado.camLookAhead - estado.viewW * 0.46));
      estado.camX += (targetCam - estado.camX) * Math.min(1, dt * 6.5);

      const inter = elegirInteraccionExplorando();
      if (inter && inter.tipo === 'npc_nuevo') {
        btnAccion.classList.remove('secundario', 'invisible');
        btnAccion.classList.add('destacado');
        btnAccion.textContent = '💬 HABLAR';
      } else if (inter && inter.tipo === 'portal') {
        btnAccion.classList.remove('secundario', 'invisible');
        btnAccion.classList.add('destacado');
        btnAccion.textContent = '✈ VIAJAR';
      } else if (inter && inter.tipo === 'contextual') {
        btnAccion.classList.remove('invisible', inter.accion.secundario ? 'destacado' : 'secundario');
        btnAccion.classList.add(inter.accion.secundario ? 'secundario' : 'destacado');
        btnAccion.textContent = inter.accion.etiqueta || '▶ ACCIÓN';
      } else if (inter && inter.tipo === 'npc_repetir') {
        btnAccion.classList.remove('destacado', 'invisible');
        btnAccion.classList.add('secundario');
        btnAccion.textContent = '💬 ¿ALGO MÁS?';
      } else {
        ocultarBotonAccion();
      }

      actualizarPanelMision();
    } else if (estado.modo === 'DIALOGO') {
      if (typeof sc.alActualizar === 'function') {
        sc.alActualizar(dt, apiEscena);
      }

      const focoPersonalizado = typeof sc.obtenerObjetivoCamaraDialogo === 'function'
        ? sc.obtenerObjetivoCamaraDialogo(apiEscena)
        : null;

      if (typeof focoPersonalizado === 'number') {
        enfocarCamara(focoPersonalizado, dt, 6);
      } else if (estado.dialogo.npcActual) {
        const puntoMedio = (estado.jugador.x + obtenerXNpc(estado.dialogo.npcActual)) * 0.5;
        enfocarCamara(puntoMedio, dt, 6);
      }

      if (estado.dialogo.esperandoOpcion) {
        ocultarBotonAccion();
      } else {
        btnAccion.classList.remove('secundario', 'invisible');
        btnAccion.classList.add('destacado');
        btnAccion.textContent = 'SIGUIENTE ▸';
      }

      if (!estado.dialogo.terminadoLinea) {
        const linea = estado.dialogo.lista[estado.dialogo.indice];
        const velTexto = linea.voz === 'luci' ? 0.022 : 0.029;
        estado.dialogo.timerLetra += dt;
        while (estado.dialogo.timerLetra >= velTexto && !estado.dialogo.terminadoLinea) {
          estado.dialogo.timerLetra -= velTexto;
          estado.dialogo.charsVisibles++;
          const charActual = linea.texto[estado.dialogo.charsVisibles - 1];
          if (charActual && charActual !== ' ' && estado.dialogo.charsVisibles % 3 === 1) {
            const esUltimos = estado.dialogo.charsVisibles > linea.texto.length - 8;
            let tono = null;
            if (esUltimos && linea.texto.indexOf('?') !== -1) tono = 'pregunta';
            else if (linea.texto.indexOf('!') !== -1) tono = 'exclamacion';
            AudioMod.hablarSilaba(linea.voz, tono);
          }
          if (charActual === ',' || charActual === ';' || charActual === ':') {
            estado.dialogo.timerLetra -= 0.08;
          } else if (charActual === '.' || charActual === '!' || charActual === '?' || charActual === '…') {
            const sig = linea.texto[estado.dialogo.charsVisibles];
            if (sig && sig !== '.' && sig !== '!' && sig !== '?') {
              estado.dialogo.timerLetra -= 0.16;
            }
          }
          if (estado.dialogo.charsVisibles >= linea.texto.length) {
            finalizarLineaActual();
          }
        }
        if (!estado.dialogo.terminadoLinea) {
          dialogoTexto.textContent = linea.texto.slice(0, estado.dialogo.charsVisibles);
        }
      }
    } else if (estado.modo === 'VUELO') {
      ocultarBotonAccion();
      estado.vuelo.progreso += dt * 0.42;
      if (estado.vuelo.progreso >= 1) {
        if (Escenas.obtener(estado.vuelo.destino)) {
          cargarEscena(estado.vuelo.destino);
        } else {
          estado.modo = 'FIN_HITO';
          AudioMod.cambiarMusica('titulo');
          AudioMod.efectoPista();
          pantallaFinHito.classList.remove('oculto');
        }
      }
    } else {
      ocultarBotonAccion();
    }
  }

  // --- DIBUJADO ---
  function dibujar() {
    ctx.clearRect(0, 0, estado.viewW, 270);

    if (estado.modo === 'VUELO') {
      dibujarPantallaVuelo();
      return;
    }

    const sc = estado.escenaActual;
    if (!sc) return;

    ctx.save();
    if (estado.shake > 0) {
      const fuerza = Math.min(1, estado.shake * 4) * 4;
      ctx.translate(
        Math.round((Math.random() - 0.5) * fuerza * 2),
        Math.round((Math.random() - 0.5) * fuerza * 2)
      );
    }

    if (estado.zoom > 1.001) {
      const z = estado.zoom;
      const halfW = estado.viewW * 0.5;
      const halfH = 135;
      const rawFx = estado.zoomFocoX - estado.camX;
      const rawFy = estado.zoomFocoY;
      const minFx = halfW / z;
      const maxFx = estado.viewW - minFx;
      const minFy = halfH / z;
      const maxFy = 270 - minFy;
      const fx = Math.max(minFx, Math.min(maxFx, rawFx));
      const fy = Math.max(minFy, Math.min(maxFy, rawFy));
      ctx.translate(halfW, halfH);
      ctx.scale(z, z);
      ctx.translate(-fx, -fy);
    }

    const listo = escenaListaParaViajar();
    sc.dibujarFondo(ctx, estado.camX, estado.tiempo, listo && estado.modo !== 'TITULO', estado.extrasEscena);

    if (typeof sc.alDibujarDetras === 'function') {
      sc.alDibujarDetras(ctx, apiEscena);
    }

    sc.npcs.forEach((npc) => {
      const clave = claveNpc(npc, sc);
      const extra = estado.npcExtras[clave] || {};
      if (extra.oculto) return;
      const yaHablo = Boolean(estado.hablados[clave]);
      const aplicaPoseTemp = estado.modo === 'DIALOGO' &&
        estado.dialogo.poseTempNpc &&
        estado.dialogo.poseTempNpcId === npc.id;

      const poseActual =
        (aplicaPoseTemp && estado.dialogo.poseTempNpc) ||
        estado.posesPersistentes[clave] ||
        npc.poseBase ||
        'normal';

      const npcX = typeof extra.x === 'number' ? extra.x : npc.x;
      const npcY = sc.sueloY + (extra.yOffset || 0);

      Sprites.dibujarPersonaje(ctx, npc.id, npcX - estado.camX, npcY, {
        dir: npc.dir,
        tiempo: estado.tiempo,
        pose: poseActual,
        llevaRegalo: Boolean(extra.llevaRegalo),
        enFuente: Boolean(extra.enFuente),
        rotacion: extra.rotacion || 0,
        sinSombra: Boolean(extra.sinSombra),
        indicador: estado.modo !== 'TITULO' && estado.modo !== 'ANIMACION' && estado.modo !== 'MINIJUEGO' && !yaHablo && npc.requerido
          ? '!'
          : null
      });
    });

    if (!estado.jugador.oculto) {
      const poseJavi =
        (estado.modo === 'DIALOGO' && estado.dialogo.poseTempJavi) ||
        (estado.jugador.caminando ? 'caminando' : estado.jugador.posePersistente || 'normal');

      Sprites.dibujarPersonaje(
        ctx,
        'javi',
        estado.jugador.x - estado.camX,
        sc.sueloY + estado.jugador.yOffset,
        {
          dir: estado.jugador.dir,
          caminando: estado.jugador.caminando,
          tiempo: estado.tiempo,
          pose: poseJavi,
          llevaRegalo: estado.jugador.llevaRegalo,
          rotacion: estado.jugador.rotacion,
          sinSombra: estado.jugador.sinSombra
        }
      );
    }

    if (typeof sc.alDibujarMundo === 'function') {
      sc.alDibujarMundo(ctx, apiEscena);
    }

    if (estado.modo === 'EXPLORANDO' && typeof Sprites.dibujarEtiquetaCercano === 'function') {
      const inter = elegirInteraccionExplorando();
      if (inter && (inter.tipo === 'npc_nuevo' || inter.tipo === 'npc_repetir') && inter.npc) {
        const fichaNpc = Sprites.obtenerFicha(inter.npc.id);
        const alt = (fichaNpc && fichaNpc.altura ? fichaNpc.altura : 23) * Sprites.U;
        const nx = obtenerXNpc(inter.npc) - estado.camX;
        const extraY = (estado.npcExtras[claveNpc(inter.npc, sc)] && estado.npcExtras[claveNpc(inter.npc, sc)].yOffset) || 0;
        const baseY = sc.sueloY + extraY - alt - (inter.tipo === 'npc_nuevo' && inter.npc.requerido ? 32 : 17);
        Sprites.dibujarEtiquetaCercano(ctx, nx, baseY, inter.npc.nombreGrupo || inter.npc.nombre, estado.tiempo);
      }
    }

    dibujarParticulas();
    ctx.restore();

    if (typeof Escenas.dibujarAtmosfera === 'function' && estado.modo !== 'MINIJUEGO') {
      Escenas.dibujarAtmosfera(ctx, estado.viewW, 270, estado.tiempo, sc);
    }

    if (typeof sc.alDibujarOverlay === 'function') {
      sc.alDibujarOverlay(ctx, apiEscena);
    }

    if (estado.modo === 'MINIJUEGO') {
      Minijuegos.dibujar(ctx, estado.viewW, 270, estado.tiempo);
    }

    if (estado.flash > 0) {
      ctx.fillStyle = estado.flashColor;
      ctx.globalAlpha = Math.min(0.65, estado.flash * 2.5);
      ctx.fillRect(0, 0, estado.viewW, 270);
      ctx.globalAlpha = 1;
    }

    if (estado.modo === 'DIALOGO') {
      dibujarRetratoActual();
    }

    if (estado.modo === 'EXPLORANDO' && estado.cartelCiudad && estado.cartelCiudad.texto && estado.cartelCiudad.tiempo < estado.cartelCiudad.duracion) {
      const c = estado.cartelCiudad;
      let alpha = 1;
      if (c.tiempo < 0.35) alpha = c.tiempo / 0.35;
      else if (c.tiempo > c.duracion - 0.55) alpha = Math.max(0, (c.duracion - c.tiempo) / 0.55);
      const yDesl = Math.round((1 - Math.min(1, c.tiempo / 0.35)) * -10);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 11px monospace';
      const tw = Math.max(146, Math.round(ctx.measureText(c.texto).width + 30));
      const bx = Math.round(estado.viewW * 0.5 - tw * 0.5);
      const by = 14 + yDesl;
      ctx.fillStyle = 'rgba(11, 15, 32, 0.90)';
      ctx.fillRect(bx, by, tw, 24);
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, tw - 1, 23);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(bx + 3, by + 3, 2, 18);
      ctx.fillRect(bx + tw - 5, by + 3, 2, 18);
      ctx.fillStyle = '#fff5d1';
      ctx.textAlign = 'center';
      ctx.fillText(c.texto, Math.round(estado.viewW * 0.5), by + 16);
      ctx.restore();
    }

    if (estado.modo === 'EXPLORANDO' && listo && !cercaDelPortal()) {
      const pulso = Math.sin(estado.tiempo * 5) * 3;
      const bx = estado.viewW - 130;
      ctx.fillStyle = 'rgba(13, 17, 34, 0.88)';
      ctx.fillRect(bx, 10, 120, 20);
      ctx.strokeStyle = '#ffd670';
      ctx.strokeRect(bx + 0.5, 10.5, 119, 19);
      ctx.fillStyle = '#ffd670';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CAMINA A LA DERECHA ' + (pulso > 0 ? '➜' : '➔'), bx + 60, 23);
    }

    if (estado.fadeEscena > 0) {
      ctx.save();
      ctx.fillStyle = '#070914';
      ctx.globalAlpha = estado.fadeEscena;
      ctx.fillRect(0, 0, estado.viewW, 270);
      ctx.restore();
    }
  }

  function dibujarPantallaVuelo() {
    const w = estado.viewW;
    const p = Math.max(0, Math.min(1, estado.vuelo.progreso));
    const t = estado.tiempo;

    const mar = ctx.createLinearGradient(0, 0, 0, 270);
    mar.addColorStop(0, '#09142b');
    mar.addColorStop(0.55, '#102447');
    mar.addColorStop(1, '#081226');
    ctx.fillStyle = mar;
    ctx.fillRect(0, 0, w, 270);

    ctx.fillStyle = 'rgba(124, 198, 255, 0.08)';
    for (let gx = 0; gx < w; gx += 32) ctx.fillRect(gx, 0, 1, 270);
    for (let gy = 0; gy < 270; gy += 32) ctx.fillRect(0, gy, w, 1);

    Escenas.dibujarEstrellas(ctx, t, 205);

    const ax0 = Math.round(w * 0.05);
    ctx.fillStyle = '#183d4a';
    ctx.fillRect(ax0, 92, Math.round(w * 0.16), 22);
    ctx.fillRect(ax0 + 14, 114, Math.round(w * 0.18), 32);
    ctx.fillRect(ax0 + 22, 146, Math.round(w * 0.19), 52);
    ctx.fillRect(ax0 + 30, 198, Math.round(w * 0.11), 36);
    ctx.fillStyle = '#255a6b';
    ctx.fillRect(ax0 + 2, 94, Math.round(w * 0.14), 16);
    ctx.fillRect(ax0 + 16, 116, Math.round(w * 0.15), 26);
    ctx.fillRect(ax0 + 24, 148, Math.round(w * 0.16), 44);
    ctx.fillRect(ax0 + 32, 196, Math.round(w * 0.08), 30);

    const ex0 = Math.round(w * 0.64);
    ctx.fillStyle = '#183d4a';
    ctx.fillRect(ex0 + 14, 48, Math.round(w * 0.24), 26);
    ctx.fillRect(ex0, 74, Math.round(w * 0.29), 42);
    ctx.fillRect(ex0 + 10, 116, Math.round(w * 0.22), 26);
    ctx.fillStyle = '#255a6b';
    ctx.fillRect(ex0 + 16, 50, Math.round(w * 0.21), 20);
    ctx.fillRect(ex0 + 2, 76, Math.round(w * 0.26), 36);
    ctx.fillRect(ex0 + 12, 114, Math.round(w * 0.18), 22);

    const lucesMapa = [
      [ax0 + 34, 152], [ax0 + 46, 168], [ax0 + 38, 182], [ax0 + 24, 128],
      [ex0 + 28, 86], [ex0 + 48, 96], [ex0 + 62, 78], [ex0 + 36, 110]
    ];
    lucesMapa.forEach(([lx, ly], idx) => {
      if (Math.sin(t * 4 + idx * 1.4) > -0.3) {
        ctx.fillStyle = '#ffe599';
        ctx.fillRect(Math.round(lx), Math.round(ly), 2, 2);
      }
    });

    for (let i = 0; i < 5; i++) {
      const nx = Math.round((((i * 115 + t * (10 + i * 2)) % (w + 60)) + (w + 60)) % (w + 60) - 30);
      const ny = 42 + i * 32;
      ctx.fillStyle = 'rgba(210, 232, 255, 0.14)';
      ctx.fillRect(nx, ny, 26, 6);
      ctx.fillRect(nx + 5, ny - 3, 14, 3);
    }

    const haciaEuropa = estado.vuelo.haciaEuropa;
    const x1 = haciaEuropa ? w * 0.22 : w * 0.78;
    const y1 = haciaEuropa ? 156 : 92;
    const x2 = haciaEuropa ? w * 0.78 : w * 0.22;
    const y2 = haciaEuropa ? 92 : 162;
    const cx = w * 0.5;
    const cy = 36;

    ctx.strokeStyle = 'rgba(255, 214, 112, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    const pasosEstela = 24;
    for (let i = 0; i <= pasosEstela; i++) {
      const tp = (i / pasosEstela) * p;
      const invT = 1 - tp;
      const sx = invT * invT * x1 + 2 * invT * tp * cx + tp * tp * x2;
      const sy = invT * invT * y1 + 2 * invT * tp * cy + tp * tp * y2;
      const esReciente = i > pasosEstela - 6;
      ctx.fillStyle = esReciente ? 'rgba(255, 245, 200, 0.9)' : 'rgba(255, 214, 112, 0.65)';
      ctx.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, esReciente ? 3 : 2, esReciente ? 3 : 2);
    }

    const pulsoDest = 4 + Math.sin(t * 7) * 2;
    ctx.fillStyle = 'rgba(108, 224, 177, 0.28)';
    ctx.beginPath();
    ctx.arc(x2, y2, pulsoDest + 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ff5964';
    ctx.fillRect(Math.round(x1 - 3), Math.round(y1 - 3), 6, 6);
    ctx.fillStyle = '#6ce0b1';
    ctx.fillRect(Math.round(x2 - 3), Math.round(y2 - 3), 6, 6);

    const inv = 1 - p;
    const ax = inv * inv * x1 + 2 * inv * p * cx + p * p * x2;
    const ay = inv * inv * y1 + 2 * inv * p * cy + p * p * y2;
    const dx = 2 * inv * (cx - x1) + 2 * p * (x2 - cx);
    const dy = 2 * inv * (cy - y1) + 2 * p * (y2 - cy);
    const angulo = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(Math.round(ax), Math.round(ay));
    ctx.rotate(angulo);
    Sprites.dibujarAvion(ctx, 0, 0);
    ctx.restore();

    const bx = Math.round(w * 0.5 - 120);
    ctx.fillStyle = 'rgba(11, 16, 36, 0.92)';
    ctx.fillRect(bx, 218, 240, 38);
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, 218.5, 239, 37);

    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('✈ ' + estado.vuelo.titulo, w * 0.5, 235);

    ctx.fillStyle = '#1f294d';
    ctx.fillRect(bx + 18, 244, 204, 5);
    ctx.fillStyle = '#5ce1b8';
    ctx.fillRect(bx + 18, 244, Math.round(204 * p), 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx + 18 + Math.max(0, Math.round(204 * p) - 3), 244, 3, 5);
  }

  // --- CONTROLES (TÁCTIL + TECLADO) ---
  function vincularBotonDireccion(btn, clave) {
    const activar = (e) => {
      e.preventDefault();
      AudioMod.iniciar();
      estado.teclas[clave] = true;
      btn.classList.add('activo');
      if (estado.modo === 'MINIJUEGO') {
        Minijuegos.mover(clave === 'izq' ? -1 : 1);
      }
    };
    const desactivar = (e) => {
      if (e) e.preventDefault();
      estado.teclas[clave] = false;
      btn.classList.remove('activo');
    };

    btn.addEventListener('pointerdown', activar);
    btn.addEventListener('pointerup', desactivar);
    btn.addEventListener('pointerleave', desactivar);
    btn.addEventListener('pointercancel', desactivar);
  }

  vincularBotonDireccion(btnIzq, 'izq');
  vincularBotonDireccion(btnDer, 'der');

  btnAccion.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    ejecutarAccionPrincipal();
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (estado.modo === 'MINIJUEGO') {
      e.preventDefault();
      AudioMod.iniciar();
      arrastrandoCanvas = true;
      const pos = obtenerCoordenadasCanvas(e);
      Minijuegos.toque(pos.x, pos.y, estado.viewW, 270);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (estado.modo === 'MINIJUEGO' && arrastrandoCanvas) {
      e.preventDefault();
      const pos = obtenerCoordenadasCanvas(e);
      Minijuegos.arrastre(pos.x, pos.y, estado.viewW, 270);
    }
  });

  const finalizarToqueCanvas = () => {
    if (arrastrandoCanvas) {
      arrastrandoCanvas = false;
      if (estado.modo === 'MINIJUEGO') {
        Minijuegos.soltar();
      }
    }
  };
  window.addEventListener('pointerup', finalizarToqueCanvas);
  window.addEventListener('pointercancel', finalizarToqueCanvas);

  dialogoBox.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    avanzarDialogo();
  });

  // --- ATAJO TEMPORAL OCULTO DE PRUEBAS (Shift+T o 3 toques en título superior) ---
  function abrirPanelPruebas() {
    if (!MODO_PRUEBAS) return;
    AudioMod.iniciar();
    AudioMod.efectoUi();
    menuCiudades.classList.add('oculto');
    construirPanelPruebas();
    panelPruebas.classList.remove('oculto');
  }

  let toquesBadge = 0;
  let timerToquesBadge = null;
  hudUbicacion.addEventListener('pointerdown', () => {
    if (!MODO_PRUEBAS) return;
    toquesBadge++;
    clearTimeout(timerToquesBadge);
    if (toquesBadge >= 3) {
      toquesBadge = 0;
      abrirPanelPruebas();
    } else {
      timerToquesBadge = setTimeout(() => {
        toquesBadge = 0;
      }, 650);
    }
  });

  if (btnCerrarPruebas) {
    btnCerrarPruebas.addEventListener('click', () => {
      panelPruebas.classList.add('oculto');
    });
  }

  window.addEventListener('keydown', (e) => {
    if (MODO_PRUEBAS && e.shiftKey && (e.key === 'T' || e.key === 't')) {
      e.preventDefault();
      if (panelPruebas.classList.contains('oculto')) {
        abrirPanelPruebas();
      } else {
        panelPruebas.classList.add('oculto');
      }
      return;
    }

    if (estado.modo === 'MINIJUEGO') {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        if (!e.repeat) {
          AudioMod.iniciar();
          Minijuegos.mover(-1);
        }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        if (!e.repeat) {
          AudioMod.iniciar();
          Minijuegos.mover(1);
        }
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        AudioMod.iniciar();
        Minijuegos.accion();
      }
      return;
    }

    if (estado.modo === 'DIALOGO' && estado.dialogo.esperandoOpcion) {
      if (e.key === '1') seleccionarOpcion(0);
      if (e.key === '2') seleccionarOpcion(1);
      if (e.key === '3') seleccionarOpcion(2);
      if ((e.key === ' ' || e.key === 'Enter') && estado.dialogo.lista[estado.dialogo.indice].opciones.length === 1) {
        e.preventDefault();
        seleccionarOpcion(0);
      }
      return;
    }

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') estado.teclas.izq = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') estado.teclas.der = true;
    if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      ejecutarAccionPrincipal();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') estado.teclas.izq = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') estado.teclas.der = false;
  });

  btnJugar.addEventListener('click', () => {
    AudioMod.iniciar();
    AudioMod.efectoInicio();
    pantallaTitulo.classList.add('oculto');
    const inicial = Escenas.listar()[0];
    if (inicial) cargarEscena(inicial.id);
  });

  btnReiniciar.addEventListener('click', () => {
    AudioMod.iniciar();
    AudioMod.efectoInicio();
    reiniciarPartidaCompleta();
  });

  btnMusica.addEventListener('click', () => {
    AudioMod.iniciar();
    const activo = AudioMod.alternarSonido();
    btnMusica.textContent = activo ? '🔊 ON' : '🔇 OFF';
    if (activo) AudioMod.efectoUi();
  });

  btnCiudades.addEventListener('click', (e) => {
    e.stopPropagation();
    AudioMod.iniciar();
    AudioMod.efectoUi();
    menuCiudades.classList.toggle('oculto');
  });

  document.addEventListener('pointerdown', (e) => {
    if (!menuCiudades.classList.contains('oculto') && !menuCiudades.contains(e.target) && e.target !== btnCiudades) {
      menuCiudades.classList.add('oculto');
    }
  });

  // Inicialización y bucle principal
  construirPanelPruebas();
  actualizarDimensionesCanvas();
  let ultimo = performance.now();
  function loop(ahora) {
    const dt = Math.min(0.05, (ahora - ultimo) / 1000);
    ultimo = ahora;
    actualizar(dt);
    dibujar();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();