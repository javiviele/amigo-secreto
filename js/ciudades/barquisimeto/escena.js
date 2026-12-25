window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const Escenas = window.JuegoNavidad.Escenas;
  const GatosMod = window.JuegoNavidad.BarquisimetoGatos;

  const SUELO_Y = 220;
  const ANCHO_MUNDO = 720;
  const SORELYS_X = 304;

  const LUCIERNAGAS = Array.from({ length: 16 }, (_, i) => ({
    x: (i * 57 + 25) % ANCHO_MUNDO,
    y: 162 + ((i * 23) % 48),
    fase: i * 1.1
  }));

  // Muebles agrupados alrededor de Sorelys para que todos los gatos estén en zona visible
  const SUPERFICIES = [
    { id: 'banco',    x: 215, minX: 201, maxX: 229, y: 205, anchoAptoPanza: true },
    { id: 'rascador', x: 264, minX: 263, maxX: 265, y: 202, anchoAptoPanza: false },
    { id: 'cajas',    x: 360, minX: 353, maxX: 367, y: 206, anchoAptoPanza: false },
    { id: 'muro',     x: 436, minX: 422, maxX: 450, y: 204, anchoAptoPanza: true }
  ];

  let gatosEstado = null;
  let globos = [];
  let timerJuegoPareja = 2.4;
  let juegoParejaActivo = 0;
  let perseguidorId = 'dash';

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function limitarX(x) {
    return Math.max(38, Math.min(ANCHO_MUNDO - 46, x));
  }

  function obtenerSuperficie(id) {
    return SUPERFICIES.find((s) => s.id === id) || null;
  }

  function superficieOcupada(idSuperficie, ignorarId) {
    if (!gatosEstado) return false;
    return gatosEstado.some((g) => {
      if (g.id === ignorarId) return false;
      if (g.superficieId === idSuperficie) return true;
      if (g.salto && g.salto.destinoSuperficieId === idSuperficie) return true;
      return false;
    });
  }

  function crearEstadoInicialGatos() {
    const porId = {};
    GatosMod.GATOS.forEach((f) => {
      porId[f.id] = f;
    });

    const configs = [
      {
        id: 'geto',
        rol: 'juego',
        ancla: 'javi',
        offsetAncla: -28,
        x: 132,
        yBase: SUELO_Y + 2,
        dir: 1,
        preferida: 'banco',
        estado: 'sentado',
        timer: 1.2
      },
      {
        id: 'dash',
        rol: 'juego',
        ancla: 'javi',
        offsetAncla: 26,
        x: 184,
        yBase: SUELO_Y + 1,
        dir: -1,
        preferida: 'banco',
        estado: 'sentado',
        timer: 1.5
      },
      {
        id: 'taz',
        rol: 'paseador',
        ancla: 'javi',
        offsetAncla: 52,
        x: 215,
        yBase: SUELO_Y + 3,
        superficieId: 'banco',
        dir: -1,
        preferida: 'banco',
        estado: 'sentado',
        timer: 2.6
      },
      {
        id: 'koda',
        rol: 'trepador',
        ancla: 'sorelys',
        offsetAncla: -36,
        x: 264,
        yBase: SUELO_Y + 1,
        superficieId: 'rascador',
        dir: 1,
        preferida: 'rascador',
        estado: 'sentado',
        timer: 3.0
      },
      {
        id: 'nilo',
        rol: 'relajado',
        ancla: 'sorelys',
        offsetAncla: -18,
        x: 286,
        yBase: SUELO_Y + 4,
        dir: 1,
        preferida: 'banco',
        estado: 'echado',
        timer: 3.4
      },
      {
        id: 'sam',
        rol: 'paseador',
        ancla: 'javi',
        offsetAncla: -54,
        x: 244,
        yBase: SUELO_Y + 2,
        dir: -1,
        preferida: 'cajas',
        estado: 'caminando',
        destinoX: 205,
        timer: 2.2
      },
      {
        id: 'oz',
        rol: 'trepador',
        ancla: 'sorelys',
        offsetAncla: 46,
        x: 360,
        yBase: SUELO_Y + 1,
        superficieId: 'cajas',
        dir: -1,
        preferida: 'cajas',
        estado: 'sentado',
        timer: 2.8
      },
      {
        id: 'gala',
        rol: 'dormilon',
        ancla: 'sorelys',
        offsetAncla: 78,
        x: 436,
        yBase: SUELO_Y + 3,
        superficieId: 'muro',
        dir: -1,
        preferida: 'muro',
        estado: 'durmiendo',
        timer: 4.8
      }
    ];

    gatosEstado = configs.map((c, idx) => {
      const sup = c.superficieId ? obtenerSuperficie(c.superficieId) : null;
      return {
        id: c.id,
        ficha: porId[c.id],
        rol: c.rol,
        ancla: c.ancla,
        offsetAncla: c.offsetAncla,
        x: sup ? sup.x : c.x,
        y: sup ? sup.y : c.yBase,
        yBase: c.yBase,
        dir: c.dir,
        preferida: c.preferida,
        superficieId: sup ? sup.id : null,
        estado: c.estado,
        destinoX: c.destinoX || c.x,
        timer: c.timer,
        salto: null,
        vy: 0,
        cariciaTimer: 0,
        poseCaricia: 'frotando',
        indiceCaricia: 0,
        fase: idx * 0.9
      };
    });

    globos = [];
    timerJuegoPareja = 2.2;
    juegoParejaActivo = 0;
    perseguidorId = 'dash';
  }

  function asegurarGatos() {
    if (!gatosEstado) {
      crearEstadoInicialGatos();
    }
  }

  function obtenerCentroAncla(g, javiX, esTitulo) {
    if (esTitulo) {
      return SORELYS_X - 18 + g.offsetAncla * 0.85;
    }
    if (g.ancla === 'javi') {
      return javiX + g.offsetAncla;
    }
    // Los gatos de Sorelys se quedan alrededor de ella mientras Javi está cerca,
    // pero si Javi camina lejos lo alcanzan para mantenerse siempre visibles.
    if (Math.abs(javiX - SORELYS_X) > 155) {
      return javiX + g.offsetAncla * 0.7;
    }
    return SORELYS_X + g.offsetAncla;
  }

  function iniciarSalto(g, destX, destY, destSuperficieId, altura) {
    const xFinal = limitarX(destX);
    g.dir = xFinal >= g.x ? 1 : -1;
    g.superficieId = null;
    g.estado = 'saltando';
    g.salto = {
      x0: g.x,
      y0: g.y,
      x1: xFinal,
      y1: destY,
      t: 0,
      dur: 0.40,
      altura: altura || 22,
      destinoSuperficieId: destSuperficieId || null
    };
  }

  function elegirSiguienteAccionGato(g, javiX, esTitulo) {
    const centro = obtenerCentroAncla(g, javiX, esTitulo);
    const focoCam = esTitulo ? SORELYS_X - 20 : javiX;

    // Si está sobre un mueble, decide quedarse un rato más o bajar saltando
    if (g.superficieId) {
      const muyLejosDeFoco = !esTitulo && Math.abs(g.x - focoCam) > 125;
      if (!muyLejosDeFoco) {
        const r = Math.random();
        if (g.rol === 'dormilon' && r < 0.52) {
          g.estado = 'durmiendo';
          g.timer = rand(3.5, 5.5);
          return;
        }
        if (r < 0.42) {
          g.estado = Math.random() < 0.5 ? 'sentado' : 'echado';
          g.dir = focoCam >= g.x ? 1 : -1;
          g.timer = rand(2.0, 3.6);
          return;
        }
      }
      const dirBajada = focoCam >= g.x ? 1 : -1;
      const destX = limitarX(g.x + dirBajada * rand(22, 38));
      iniciarSalto(g, destX, g.yBase, null, 18);
      return;
    }

    // Si está en el suelo y hay un mueble libre cerca del grupo, intenta trepar
    const probTrepar = g.rol === 'trepador' ? 0.48 : (g.rol === 'dormilon' ? 0.30 : 0.22);
    if (Math.random() < probTrepar) {
      const candidatas = SUPERFICIES.filter((s) =>
        Math.abs(s.x - focoCam) <= 135 &&
        !superficieOcupada(s.id, g.id)
      );
      if (candidatas.length) {
        const elegida = candidatas.find((s) => s.id === g.preferida) ||
          candidatas[Math.floor(Math.random() * candidatas.length)];
        const dist = Math.abs(elegida.x - g.x);
        if (dist <= 46) {
          const destX = rand(elegida.minX, elegida.maxX);
          iniciarSalto(g, destX, elegida.y, elegida.id, 24);
          return;
        }
        g.estado = 'caminando';
        g.destinoX = limitarX(elegida.x + (g.x < elegida.x ? -24 : 24));
        g.timer = rand(2.2, 3.5);
        return;
      }
    }

    // Rutinas en el suelo alrededor de Javi o Sorelys
    const r = Math.random();
    if (g.rol === 'dormilon' && r < 0.44) {
      g.estado = 'durmiendo';
      g.timer = rand(3.5, 6.0);
      return;
    }
    if (g.rol === 'relajado' && r < 0.40) {
      g.estado = Math.random() < 0.65 ? 'echado' : 'durmiendo';
      g.timer = rand(2.8, 4.8);
      return;
    }
    if (r < 0.24) {
      g.estado = 'sentado';
      g.dir = focoCam >= g.x ? 1 : -1;
      g.timer = rand(1.4, 2.6);
      return;
    }

    let nuevoX = limitarX(centro + rand(-58, 58));
    if (Math.abs(nuevoX - g.x) < 24) {
      nuevoX = limitarX(g.x + (g.x > centro ? -38 : 38));
    }
    g.estado = 'caminando';
    g.destinoX = nuevoX;
    g.timer = rand(2.4, 4.2);
  }

  function actualizarJuegoEntreGatos(dt, javiX, esTitulo) {
    const geto = gatosEstado.find((g) => g.id === 'geto');
    const dash = gatosEstado.find((g) => g.id === 'dash');
    if (!geto || !dash) return;

    const centroJuego = esTitulo ? (SORELYS_X - 45) : javiX;
    const minPlay = limitarX(centroJuego - 92);
    const maxPlay = limitarX(centroJuego + 92);

    const ambosLibres =
      geto.cariciaTimer <= 0 &&
      dash.cariciaTimer <= 0 &&
      !geto.salto &&
      !dash.salto &&
      !geto.superficieId &&
      !dash.superficieId;

    if (juegoParejaActivo > 0) {
      juegoParejaActivo -= dt;
      if (!ambosLibres || juegoParejaActivo <= 0) {
        juegoParejaActivo = 0;
        timerJuegoPareja = rand(4.8, 8.2);
        if (geto.estado === 'corriendo') {
          geto.estado = 'sentado';
          geto.timer = rand(1.2, 2.2);
        }
        if (dash.estado === 'corriendo') {
          dash.estado = 'sentado';
          dash.timer = rand(1.2, 2.2);
        }
        return;
      }

      const caza = perseguidorId === 'dash' ? dash : geto;
      const huye = perseguidorId === 'dash' ? geto : dash;

      huye.estado = 'corriendo';
      if (
        Math.abs(huye.destinoX - huye.x) < 10 ||
        huye.destinoX < minPlay ||
        huye.destinoX > maxPlay
      ) {
        huye.destinoX = huye.x < centroJuego ? rand(centroJuego + 32, maxPlay) : rand(minPlay, centroJuego - 32);
        if (Math.random() < 0.40) {
          const pasoSalto = huye.destinoX > huye.x ? 20 : -20;
          iniciarSalto(huye, huye.x + pasoSalto, huye.yBase, null, 14);
        }
      }
      const dirH = huye.destinoX >= huye.x ? 1 : -1;
      huye.dir = dirH;
      huye.x = limitarX(huye.x + dirH * 56 * dt);

      caza.estado = 'corriendo';
      const objetivoCaza = limitarX(huye.x - dirH * 24);
      const diff = objetivoCaza - caza.x;
      if (Math.abs(diff) > 3) {
        caza.dir = diff >= 0 ? 1 : -1;
        caza.x = limitarX(caza.x + Math.sign(diff) * Math.min(Math.abs(diff), 62 * dt));
      }
      return;
    }

    timerJuegoPareja -= dt;
    if (timerJuegoPareja <= 0 && ambosLibres) {
      juegoParejaActivo = rand(3.5, 5.2);
      perseguidorId = Math.random() < 0.5 ? 'dash' : 'geto';
      const huye = perseguidorId === 'dash' ? geto : dash;
      huye.destinoX = huye.x < centroJuego ? rand(centroJuego + 30, maxPlay) : rand(minPlay, centroJuego - 30);
    }
  }

  function actualizarGatos(dt, api) {
    asegurarGatos();
    const esTitulo = !api || api.estado.modo === 'TITULO';
    const javiX = api ? api.estado.jugador.x : 155;

    actualizarJuegoEntreGatos(dt, javiX, esTitulo);

    gatosEstado.forEach((g) => {
      // 1. Reacción activa por caricia
      if (g.cariciaTimer > 0) {
        g.cariciaTimer = Math.max(0, g.cariciaTimer - dt);
        if (g.cariciaTimer === 0) {
          g.estado = 'sentado';
          g.timer = rand(0.9, 1.8);
        }
        return;
      }

      // 2. Salto parabólico en curso
      if (g.salto) {
        const s = g.salto;
        const prevY = g.y;
        s.t += dt;
        const p = Math.min(1, s.t / s.dur);
        g.x = s.x0 + (s.x1 - s.x0) * p;
        g.y = s.y0 + (s.y1 - s.y0) * p - Math.sin(p * Math.PI) * s.altura;
        g.vy = (g.y - prevY) / Math.max(0.001, dt);
        g.estado = 'saltando';
        if (p >= 1) {
          g.x = s.x1;
          g.y = s.y1;
          g.vy = 0;
          g.superficieId = s.destinoSuperficieId;
          g.salto = null;
          g.estado = g.rol === 'dormilon' && g.superficieId ? 'durmiendo' : 'sentado';
          g.timer = rand(2.0, 3.8);
        }
        return;
      }

      // 3. Mantener a todos los gatos visibles cerca de Javi si él se aleja
      if (!esTitulo) {
        const distJavi = Math.abs(g.x - javiX);
        const limiteLejos = g.ancla === 'javi' ? 118 : 132;
        if (distJavi > limiteLejos) {
          if (g.superficieId) {
            const dirBajada = javiX >= g.x ? 1 : -1;
            iniciarSalto(g, g.x + dirBajada * 24, g.yBase, null, 16);
            return;
          }
          const objetivo = limitarX(javiX + g.offsetAncla * 0.65);
          const diff = objetivo - g.x;
          const velSeguir = distJavi > 170 ? 74 : 46;
          g.dir = diff >= 0 ? 1 : -1;
          g.estado = distJavi > 170 ? 'corriendo' : 'caminando';
          g.destinoX = objetivo;
          g.x = limitarX(g.x + Math.sign(diff) * Math.min(Math.abs(diff), velSeguir * dt));
          return;
        }
      }

      // Si está jugando en pareja, lo controla actualizarJuegoEntreGatos
      if (juegoParejaActivo > 0 && (g.id === 'geto' || g.id === 'dash')) {
        return;
      }

      // 4. Caminata normal
      if (g.estado === 'caminando') {
        const vel = g.rol === 'relajado' ? 22 : 30;
        const diff = g.destinoX - g.x;
        if (Math.abs(diff) <= 2) {
          g.x = g.destinoX;
          g.estado = 'sentado';
          g.timer = rand(0.9, 1.9);
        } else {
          g.dir = diff > 0 ? 1 : -1;
          g.x = limitarX(g.x + Math.sign(diff) * Math.min(Math.abs(diff), vel * dt));
        }
        g.timer -= dt;
        if (g.timer <= 0) {
          elegirSiguienteAccionGato(g, javiX, esTitulo);
        }
        return;
      }

      // 5. Descanso / espera
      g.timer -= dt;
      if (g.timer <= 0) {
        elegirSiguienteAccionGato(g, javiX, esTitulo);
      }
    });

    // Actualizar globitos flotantes
    for (let i = globos.length - 1; i >= 0; i--) {
      globos[i].vida -= dt;
      if (globos[i].vida <= 0) {
        globos.splice(i, 1);
      }
    }
  }

  function obtenerGatoCercano(jugadorX) {
    asegurarGatos();
    let mejor = null;
    let distMin = 48;
    gatosEstado.forEach((g) => {
      if (g.salto) return;
      const d = Math.abs(jugadorX - g.x);
      if (d < distMin) {
        distMin = d;
        mejor = g;
      }
    });
    return mejor;
  }

  function agregarGlobo(quien, texto, targetTipo, targetRef, duracion, colorBorde) {
    globos = globos.filter((b) => b.quien !== quien);
    globos.push({
      quien,
      texto,
      targetTipo,
      targetRef,
      vida: duracion,
      maxVida: duracion,
      colorBorde: colorBorde || '#ffd670'
    });
  }

  function acariciarGato(g, api) {
    const f = g.ficha;
    const j = api.estado.jugador;

    j.dir = g.x >= j.x ? 1 : -1;
    g.dir = j.x >= g.x ? 1 : -1;

    if (g.id === 'geto' || g.id === 'dash') {
      juegoParejaActivo = 0;
      timerJuegoPareja = rand(5.0, 8.0);
    }

    const sup = g.superficieId ? obtenerSuperficie(g.superficieId) : null;
    let reaccion = f.reacciones[g.indiceCaricia % f.reacciones.length];
    if (sup && !sup.anchoAptoPanza && reaccion === 'panza_arriba') {
      reaccion = 'frotando';
    }

    const maullidoTxt = f.maullidos[g.indiceCaricia % f.maullidos.length];
    const fraseJavi = f.frasesJavi[g.indiceCaricia % f.frasesJavi.length];
    g.indiceCaricia++;

    g.poseCaricia = reaccion;
    g.cariciaTimer = 2.7;

    const efecto = reaccion === 'panza_arriba'
      ? 'gato_ronroneo'
      : (reaccion === 'brinco_feliz' ? 'gato_trino' : 'gato_maullido');
    api.AudioMod.reproducirEfecto(efecto, f.tono);

    api.crearChispas(g.x, g.y - 12, '#ff6b8b', '#ffd670', 10);

    agregarGlobo('gato', f.nombre + ': ' + maullidoTxt, 'gato', g, 2.4, '#ff9bb3');
    agregarGlobo('javi', fraseJavi, 'javi', null, 3.4, '#ffd670');
  }

  // --- DIBUJO DE MUEBLES Y DETALLES GATUNOS ---
  function dibujarPescaditoJuguete(ctx, x, y, tiempo) {
    const mov = juegoParejaActivo > 0 ? Math.round(Math.sin(tiempo * 10) * 1) : 0;
    ctx.fillStyle = '#121421';
    ctx.fillRect(x - 6 + mov, y - 3, 11, 5);
    ctx.fillStyle = '#dfe7f2';
    ctx.fillRect(x - 5 + mov, y - 2, 7, 3);
    ctx.fillStyle = '#3d5e94';
    ctx.fillRect(x - 4 + mov, y - 2, 1, 3);
    ctx.fillRect(x - 2 + mov, y - 2, 1, 3);
    ctx.fillRect(x + mov, y - 2, 1, 3);
    ctx.fillStyle = '#3d5e94';
    ctx.fillRect(x + 2 + mov, y - 3, 2, 5);
  }

  function dibujarBanquitoPlaza(ctx, x, y) {
    ctx.fillStyle = '#121421';
    ctx.fillRect(x - 22, y - 25, 44, 9);
    ctx.fillStyle = '#7a4530';
    ctx.fillRect(x - 21, y - 24, 42, 3);
    ctx.fillRect(x - 21, y - 20, 42, 3);
    ctx.fillStyle = '#9e5d42';
    ctx.fillRect(x - 21, y - 24, 42, 1);

    ctx.fillStyle = '#1d1c2b';
    ctx.fillRect(x - 19, y - 16, 3, 16);
    ctx.fillRect(x + 16, y - 16, 3, 16);

    ctx.fillStyle = '#121421';
    ctx.fillRect(x - 23, y - 16, 46, 5);
    ctx.fillStyle = '#8c5138';
    ctx.fillRect(x - 22, y - 15, 44, 3);
    ctx.fillStyle = '#b56e4e';
    ctx.fillRect(x - 22, y - 15, 44, 1);
  }

  function dibujarRascadorFlor(ctx, x, y) {
    ctx.fillStyle = '#121421';
    ctx.fillRect(x - 8, y - 5, 16, 5);
    ctx.fillStyle = '#e8c446';
    ctx.fillRect(x - 7, y - 4, 14, 3);
    ctx.fillStyle = '#b89428';
    ctx.fillRect(x - 7, y - 2, 14, 1);

    ctx.fillStyle = '#121421';
    ctx.fillRect(x - 2, y - 16, 4, 12);
    ctx.fillStyle = '#d9c2a3';
    ctx.fillRect(x - 1, y - 15, 2, 11);

    ctx.fillStyle = '#121421';
    ctx.fillRect(x - 8, y - 19, 16, 4);
    ctx.fillStyle = '#f2b8d0';
    ctx.fillRect(x - 7, y - 18, 14, 2);
    ctx.fillStyle = '#9c6ade';
    ctx.fillRect(x - 3, y - 18, 6, 2);
  }

  function dibujarPlatoGatos(ctx, x, y) {
    ctx.fillStyle = '#121421';
    ctx.fillRect(x - 5, y - 3, 10, 4);
    ctx.fillStyle = '#aeb9c7';
    ctx.fillRect(x - 4, y - 2, 8, 2);
    ctx.fillStyle = '#e3eaf2';
    ctx.fillRect(x - 3, y - 2, 4, 1);
  }

  function dibujarCajasNavidenas(ctx, x, y) {
    ctx.fillStyle = '#121421';
    ctx.fillRect(x - 12, y - 15, 24, 15);
    ctx.fillStyle = '#c93647';
    ctx.fillRect(x - 11, y - 14, 22, 13);
    ctx.fillStyle = '#992232';
    ctx.fillRect(x - 11, y - 5, 22, 4);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(x - 2, y - 14, 4, 13);
    ctx.fillRect(x - 11, y - 9, 22, 2);

    ctx.fillStyle = '#121421';
    ctx.fillRect(x + 9, y - 10, 12, 10);
    ctx.fillStyle = '#2b7a57';
    ctx.fillRect(x + 10, y - 9, 10, 8);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(x + 14, y - 9, 2, 8);
  }

  function dibujarMuritoBajo(ctx, x, y, tiempo) {
    ctx.fillStyle = '#121421';
    ctx.fillRect(x - 24, y - 17, 48, 17);
    ctx.fillStyle = '#523452';
    ctx.fillRect(x - 23, y - 14, 46, 13);
    ctx.fillStyle = '#3d2540';
    ctx.fillRect(x - 14, y - 11, 10, 3);
    ctx.fillRect(x + 2, y - 11, 10, 3);
    ctx.fillRect(x - 6, y - 6, 12, 3);

    ctx.fillStyle = '#8b688a';
    ctx.fillRect(x - 24, y - 16, 48, 3);
    ctx.fillStyle = '#b08aaf';
    ctx.fillRect(x - 23, y - 16, 46, 1);

    const cols = ['#ffd670', '#ff5964', '#7cc6ff', '#6ce0b1'];
    for (let i = 0; i < 4; i++) {
      if (Math.sin(tiempo * 4 + i * 1.4) > -0.35) {
        ctx.fillStyle = cols[i];
        ctx.fillRect(x - 16 + i * 10, y - 12, 2, 2);
      }
    }
  }

  // --- GLOBOS FLOTANTES RESPONSIVE ---
  function dividirLineas(texto, maxChars) {
    const palabras = texto.split(' ');
    const lineas = [];
    let actual = '';
    palabras.forEach((pal) => {
      const prueba = actual ? actual + ' ' + pal : pal;
      if (prueba.length > maxChars && actual) {
        lineas.push(actual);
        actual = pal;
      } else {
        actual = prueba;
      }
    });
    if (actual) lineas.push(actual);
    return lineas;
  }

  function dibujarGlobos(ctx, api) {
    if (!globos.length) return;
    const camX = api.estado.camX;
    const viewW = api.estado.viewW;

    ctx.save();
    ctx.font = 'bold 8px monospace';

    // Dibujar primero el del gato y luego el de Javi más arriba para que nunca se tapen
    const ordenados = globos.slice().sort((a, b) => (a.targetTipo === 'gato' ? -1 : 1));
    let topeGloboGato = null;

    ordenados.forEach((b) => {
      const alpha = Math.min(1, b.vida * 2.2);
      const esJavi = b.targetTipo === 'javi';
      const mundoX = esJavi ? api.estado.jugador.x : b.targetRef.x;
      let baseY = esJavi ? (SUELO_Y - 62) : (b.targetRef.y - 24);

      const lineas = dividirLineas(b.texto, viewW <= 340 ? 28 : 38);
      let maxW = 0;
      lineas.forEach((l) => {
        maxW = Math.max(maxW, Math.ceil(ctx.measureText(l).width));
      });

      const padX = 7;
      const padY = 5;
      const altoLinea = 10;
      const ancho = maxW + padX * 2;
      const alto = lineas.length * altoLinea + padY * 2 - 2;

      if (esJavi && topeGloboGato !== null && baseY > topeGloboGato - 8) {
        baseY = topeGloboGato - 8;
      }

      const screenX = Math.round(mundoX - camX);
      const bx = Math.max(6, Math.min(viewW - ancho - 6, Math.round(screenX - ancho * 0.5)));
      const by = Math.max(30, Math.round(baseY - alto));

      if (!esJavi) {
        topeGloboGato = by;
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(13, 17, 34, 0.92)';
      ctx.fillRect(bx, by, ancho, alto);
      ctx.strokeStyle = b.colorBorde;
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, ancho - 1, alto - 1);

      const picoX = Math.max(bx + 6, Math.min(bx + ancho - 8, screenX - 2));
      ctx.fillStyle = b.colorBorde;
      ctx.fillRect(picoX, by + alto, 4, 2);
      ctx.fillRect(picoX + 1, by + alto + 2, 2, 1);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      lineas.forEach((l, idx) => {
        ctx.fillText(l, bx + padX, by + padY + 7 + idx * altoLinea);
      });
    });

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function dibujarCapaGatos(ctx, api, esDetras) {
    asegurarGatos();
    const camX = api.estado.camX;
    const tiempo = api.estado.tiempo;

    const lista = gatosEstado
      .filter((g) => {
        const vaDetras = Boolean(g.superficieId || (g.salto && g.salto.destinoSuperficieId));
        return vaDetras === esDetras;
      })
      .sort((a, b) => a.y - b.y);

    lista.forEach((g) => {
      const pose = g.cariciaTimer > 0 ? g.poseCaricia : g.estado;
      GatosMod.dibujarGato(ctx, g.ficha, g.x - camX, g.y, {
        dir: g.dir,
        pose,
        tiempo,
        fase: g.fase,
        enAire: Boolean(g.salto),
        vy: g.vy
      });
    });
  }

  Escenas.registrarEscena({
    id: 'barquisimeto',
    nombreCorto: '🇻🇪 Barquisimeto',
    tituloHud: '🇻🇪 Barquisimeto, Venezuela',
    etiquetaPrueba: '🇻🇪 Ir a Barquisimeto',
    anchoMundo: ANCHO_MUNDO,
    sueloY: SUELO_Y,
    inicioX: 155,
    destinoSiguiente: 'paris',
    vueloTexto: 'Barquisimeto ➔ París',
    vueloHaciaEuropa: true,
    portalX: 635,
    portalEtiqueta: '✈ IR A PARÍS',
    npcs: [
      {
        id: 'sorelys',
        nombre: 'Sorelys',
        x: SORELYS_X,
        dir: -1,
        poseBase: 'normal',
        requerido: true,
        dialogoId: 'barquisimeto_sorelys'
      }
    ],
    alEntrar() {
      crearEstadoInicialGatos();
    },
    alActualizar(dt, api) {
      actualizarGatos(dt, api);
    },
    obtenerAccionContextual(api) {
      const gato = obtenerGatoCercano(api.estado.jugador.x);
      if (!gato) return null;
      return {
        etiqueta: '🐾 ACARICIAR',
        secundario: true,
        x: gato.x,
        mensajeMision: 'Tienes cerca a ' + gato.ficha.nombre + '. Toca ACARICIAR.',
        ejecutar(apiCtx) {
          acariciarGato(gato, apiCtx);
        }
      };
    },
    alDibujarDetras(ctx, api) {
      dibujarCapaGatos(ctx, api, true);
    },
    alDibujarMundo(ctx, api) {
      dibujarCapaGatos(ctx, api, false);
      dibujarGlobos(ctx, api);
    },
    dibujarFondo(ctx, camX, tiempo, listoParaViajar) {
      const cielo = ctx.createLinearGradient(0, 0, 0, 220);
      cielo.addColorStop(0, '#181136');
      cielo.addColorStop(0.28, '#5b2259');
      cielo.addColorStop(0.55, '#b83f52');
      cielo.addColorStop(0.78, '#eb7844');
      cielo.addColorStop(1, '#ffd073');
      ctx.fillStyle = cielo;
      ctx.fillRect(0, 0, 480, 220);

      const solX = 245 - camX * 0.05;
      const haloSol = ctx.createRadialGradient(solX, 156, 12, solX, 156, 82);
      haloSol.addColorStop(0, 'rgba(255, 244, 196, 0.72)');
      haloSol.addColorStop(0.5, 'rgba(255, 175, 92, 0.25)');
      haloSol.addColorStop(1, 'rgba(255, 175, 92, 0)');
      ctx.fillStyle = haloSol;
      ctx.beginPath();
      ctx.arc(solX, 156, 82, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff0bd';
      ctx.beginPath();
      ctx.arc(solX, 156, 24, 0, Math.PI * 2);
      ctx.fill();

      const nubeShift = Math.round(camX * 0.08 + tiempo * 2.5);
      const nubes = [
        { x: 50, y: 58, w: 68 },
        { x: 195, y: 42, w: 84 },
        { x: 355, y: 66, w: 72 },
        { x: 460, y: 48, w: 60 }
      ];
      nubes.forEach((n) => {
        const nx = ((n.x - nubeShift) % 560 + 560) % 560 - 70;
        ctx.fillStyle = 'rgba(92, 34, 84, 0.65)';
        ctx.fillRect(nx, n.y, n.w, 6);
        ctx.fillRect(nx + 10, n.y - 4, n.w - 22, 5);
        ctx.fillStyle = 'rgba(255, 186, 112, 0.65)';
        ctx.fillRect(nx + 4, n.y + 5, n.w - 8, 2);
      });

      Escenas.dibujarEstrellas(ctx, tiempo, 70);

      ctx.save();
      ctx.translate(-Math.round(camX * 0.2), 0);

      ctx.fillStyle = '#5c2652';
      ctx.beginPath();
      ctx.moveTo(0, 220);
      ctx.lineTo(0, 168);
      ctx.lineTo(120, 146);
      ctx.lineTo(260, 164);
      ctx.lineTo(410, 142);
      ctx.lineTo(590, 162);
      ctx.lineTo(720, 150);
      ctx.lineTo(720, 220);
      ctx.fill();

      ctx.fillStyle = '#3f1c42';
      ctx.beginPath();
      ctx.moveTo(0, 220);
      ctx.lineTo(0, 182);
      ctx.lineTo(170, 166);
      ctx.lineTo(310, 178);
      ctx.lineTo(480, 162);
      ctx.lineTo(720, 178);
      ctx.lineTo(720, 220);
      ctx.fill();

      const obX = 335;
      ctx.fillStyle = '#2d1433';
      ctx.fillRect(obX - 9, 82, 18, 120);
      ctx.fillRect(obX - 13, 188, 26, 16);
      ctx.fillStyle = '#693059';
      ctx.fillRect(obX - 9, 82, 3, 118);
      ctx.fillStyle = '#2d1433';
      ctx.fillRect(obX - 4, 76, 8, 6);
      ctx.fillRect(obX - 1, 66, 2, 10);
      if (Math.sin(tiempo * 4) > 0) {
        ctx.fillStyle = '#ff5964';
        ctx.fillRect(obX - 1, 64, 2, 2);
      }
      ctx.fillStyle = '#ffe28a';
      ctx.fillRect(obX - 4, 94, 8, 8);
      ctx.fillStyle = '#2d1433';
      ctx.fillRect(obX - 1, 96, 1, 3);
      ctx.fillRect(obX - 1, 98, 3, 1);
      for (let vy = 110; vy < 182; vy += 9) {
        ctx.fillStyle = '#f7b267';
        ctx.fillRect(obX - 2, vy, 4, 3);
      }

      const florX = 160;
      ctx.fillStyle = '#331638';
      ctx.fillRect(florX - 5, 178, 10, 20);
      ctx.fillRect(florX - 20, 170, 40, 10);
      ctx.fillRect(florX - 28, 162, 14, 9);
      ctx.fillRect(florX + 14, 162, 14, 9);
      ctx.fillRect(florX - 14, 154, 28, 11);
      ctx.fillRect(florX - 7, 147, 14, 8);
      ctx.fillStyle = '#b55264';
      ctx.fillRect(florX - 28, 162, 14, 1);
      ctx.fillRect(florX + 14, 162, 14, 1);
      ctx.fillRect(florX - 14, 154, 28, 1);
      ctx.fillRect(florX - 7, 147, 14, 1);
      ctx.restore();

      ctx.save();
      ctx.translate(-Math.round(camX * 0.55), 0);
      for (let bx = 18; bx < 720; bx += 112) {
        const alta = (bx / 112) % 2 === 0;
        const hCasa = alta ? 72 : 62;
        const topCasa = 220 - hCasa;

        ctx.fillStyle = '#341a38';
        ctx.fillRect(bx, topCasa, 76, hCasa);
        ctx.fillStyle = '#572646';
        ctx.fillRect(bx - 4, topCasa - 6, 84, 7);
        ctx.fillStyle = '#753456';
        ctx.fillRect(bx - 2, topCasa - 6, 80, 2);

        ctx.fillStyle = '#ffcf75';
        ctx.fillRect(bx + 11, topCasa + 16, 14, 16);
        ctx.fillRect(bx + 49, topCasa + 16, 14, 16);
        ctx.fillStyle = '#572646';
        ctx.fillRect(bx + 17, topCasa + 16, 2, 16);
        ctx.fillRect(bx + 11, topCasa + 23, 14, 2);
        ctx.fillRect(bx + 55, topCasa + 16, 2, 16);
        ctx.fillRect(bx + 49, topCasa + 23, 14, 2);

        ctx.fillStyle = '#241129';
        ctx.fillRect(bx + 31, 192, 14, 28);
        ctx.fillStyle = Math.sin(tiempo * 3 + bx) > 0 ? '#ffd670' : '#f29f58';
        ctx.fillRect(bx + 37, topCasa + 6, 2, 6);
        ctx.fillRect(bx + 35, topCasa + 8, 6, 2);

        Escenas.dibujarPalmera(ctx, bx + 94, 220, alta ? 68 : 56);
      }
      ctx.restore();

      ctx.save();
      ctx.translate(-Math.round(camX), 0);

      ctx.fillStyle = '#2a2036';
      ctx.fillRect(0, 220, this.anchoMundo, 50);
      ctx.fillStyle = '#5a446b';
      ctx.fillRect(0, 217, this.anchoMundo, 4);
      ctx.fillStyle = '#785a8a';
      ctx.fillRect(0, 217, this.anchoMundo, 1);

      ctx.fillStyle = '#3c2e4d';
      for (let sx = 0; sx < this.anchoMundo; sx += 26) {
        ctx.fillRect(sx, 226, 20, 2);
        ctx.fillRect(sx + 10, 236, 16, 2);
      }

      const faroles = [125, 345, 565];
      faroles.forEach((fx) => Escenas.dibujarFarol(ctx, fx, 220, tiempo));
      Escenas.dibujarGuirnaldaNavidena(ctx, 125, 345, 172, tiempo);
      Escenas.dibujarGuirnaldaNavidena(ctx, 345, 565, 172, tiempo);

      // Árbol navideño junto a las cajas
      const ax = 394;
      ctx.fillStyle = '#4d2f23';
      ctx.fillRect(ax - 3, 206, 6, 14);
      ctx.fillStyle = '#1b5c42';
      ctx.fillRect(ax - 14, 195, 28, 12);
      ctx.fillRect(ax - 10, 184, 20, 12);
      ctx.fillRect(ax - 6, 174, 12, 11);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(ax - 2, 169, 4, 4);
      const lucesArbol = [
        [ax - 7, 199, '#ff5964'],
        [ax + 5, 198, '#ffd670'],
        [ax - 4, 188, '#7cc6ff'],
        [ax + 3, 186, '#ff5964'],
        [ax, 179, '#ffd670']
      ];
      lucesArbol.forEach(([lx, ly, col], idx) => {
        if (Math.sin(tiempo * 4.5 + idx) > -0.3) {
          ctx.fillStyle = col;
          ctx.fillRect(lx, ly, 2, 2);
        }
      });

      // Muebles trepables y detalles gatunos agrupados alrededor de Sorelys
      dibujarPescaditoJuguete(ctx, 176, 219, tiempo);
      dibujarBanquitoPlaza(ctx, 215, 220);
      dibujarRascadorFlor(ctx, 264, 220);
      dibujarPlatoGatos(ctx, 330, 219);
      dibujarCajasNavidenas(ctx, 360, 220);
      dibujarMuritoBajo(ctx, 436, 220, tiempo);

      LUCIERNAGAS.forEach((l) => {
        const a = 0.25 + Math.sin(tiempo * 3.5 + l.fase) * 0.25;
        const fy = l.y + Math.sin(tiempo * 2 + l.fase) * 3;
        ctx.fillStyle = `rgba(255, 232, 150, ${a})`;
        ctx.fillRect(Math.round(l.x), Math.round(fy), 2, 2);
      });

      if (listoParaViajar) {
        Escenas.dibujarPortalViaje(ctx, this.portalX, 220, tiempo, this.portalEtiqueta);
      }
      ctx.restore();
    }
  });
})();