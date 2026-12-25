window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const AudioMod = window.JuegoNavidad.Audio;
  const Minijuegos = window.JuegoNavidad.Minijuegos;

  const TOTAL_GOLPES = 3;
  const CONTORNO = '#121421';

  const FRASES_GOLPE = [
    '¡Mamma mia!',
    '¡Ahi! ¡Qué velocidad!',
    '¡Me rindo, mamma!'
  ];

  const TEXTOS_IMPACTO = ['¡ZAS!', '¡POW!', '¡K.O.!'];

  let datos = null;
  let onCompletarCb = null;

  function iniciar(opts) {
    onCompletarCb = (opts && opts.onCompletar) || null;
    datos = {
      carrilDani: 1,
      xDaniNorm: 1, // 0, 1, 2 interpolado
      carrilLadron: 1,
      xLadronNorm: 1,
      timerCambioLadron: 1.5,
      distancia: 68, // 0 = pegado a Dani, 100 = lejos
      golpes: 0,
      velocidad: 155,
      scrollCalle: 0,
      obstaculos: [],
      timerObstaculo: 0.75,
      aturdidoTimer: 0,
      impulsoTimer: 0,
      cooldownImpulso: 0,
      golpeAnimTimer: 0,
      ladronGolpeTimer: 0,
      hitStopTimer: 0,
      shakeTimer: 0,
      flashTimer: 0,
      mensaje: 'Esquiva con ◀ ▶ o desliza y alcanza al ladrón',
      colorMensaje: '#dce2fa',
      globoLadron: null,
      globoTimer: 0,
      particulas: [],
      popups: [],
      timerChispaRueda: 0,
      swipeInicioX: null,
      swipeUsado: false,
      ultimoViewW: 320,
      completado: false,
      timerFin: 0,
      regaloVuelo: 0
    };
  }

  function detener() {
    datos = null;
    onCompletarCb = null;
  }

  function enRangoGolpe() {
    if (!datos || datos.completado) return false;
    return datos.distancia <= 22 &&
      datos.carrilDani === datos.carrilLadron &&
      datos.aturdidoTimer <= 0 &&
      datos.ladronGolpeTimer <= 0;
  }

  function crearChispasLocales(x, y, col1, col2, cant, gravExtra) {
    if (!datos) return;
    for (let i = 0; i < (cant || 14); i++) {
      const ang = Math.random() * Math.PI * 2;
      const vel = 30 + Math.random() * 98;
      datos.particulas.push({
        x,
        y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel - 15,
        grav: gravExtra !== undefined ? gravExtra : 130,
        vida: 0.34 + Math.random() * 0.26,
        maxVida: 0.6,
        tam: Math.random() > 0.45 ? 3 : 2,
        color: Math.random() > 0.5 ? col1 : col2
      });
    }
  }

  function crearPopup(texto, x, y, color) {
    if (!datos) return;
    datos.popups.push({
      texto,
      x,
      y,
      color: color || '#ffd670',
      vida: 0.78,
      maxVida: 0.78
    });
  }

  function mover(dir) {
    if (!datos || datos.completado) return;
    const nuevo = Math.max(0, Math.min(2, datos.carrilDani + (dir < 0 ? -1 : 1)));
    if (nuevo !== datos.carrilDani) {
      const cxAntes = obtenerXCarretera(datos.xDaniNorm, datos.ultimoViewW);
      datos.carrilDani = nuevo;
      crearChispasLocales(cxAntes, 228, '#ffd670', '#ffffff', 5, 60);
      AudioMod.efectoUi();
    }
  }

  function ejecutarGolpe(viewW) {
    if (!datos || datos.completado) return;

    datos.golpes++;
    datos.golpeAnimTimer = 0.30;
    datos.ladronGolpeTimer = 0.55;
    datos.hitStopTimer = 0.06;
    datos.shakeTimer = 0.26;
    datos.flashTimer = 0.14;
    datos.globoLadron = FRASES_GOLPE[Math.min(datos.golpes - 1, FRASES_GOLPE.length - 1)];
    datos.globoTimer = 1.1;

    const w = viewW || datos.ultimoViewW || 320;
    const cx = obtenerXCarretera(datos.xLadronNorm, w);
    const yLadron = Math.round(166 - datos.distancia * 0.92);
    crearChispasLocales(cx, yLadron - 8, '#ffd670', '#ff5964', 24, 150);
    crearPopup(
      TEXTOS_IMPACTO[Math.min(datos.golpes - 1, TEXTOS_IMPACTO.length - 1)],
      cx,
      yLadron - 28,
      datos.golpes >= TOTAL_GOLPES ? '#5ce1b8' : '#ffd670'
    );
    AudioMod.efectoGolpe();

    if (datos.golpes >= TOTAL_GOLPES) {
      datos.completado = true;
      datos.timerFin = 1.6;
      datos.regaloVuelo = 0;
      datos.obstaculos = [];
      datos.mensaje = '¡Dani recuperó el regalo!';
      datos.colorMensaje = '#5ce1b8';
      AudioMod.efectoPista();
    } else {
      datos.distancia = 58 + datos.golpes * 8;
      const opciones = [0, 1, 2].filter((c) => c !== datos.carrilLadron);
      datos.carrilLadron = opciones[Math.floor(Math.random() * opciones.length)];
      datos.timerCambioLadron = 1.25;
      datos.mensaje = '¡Buen golpe! Faltan ' + (TOTAL_GOLPES - datos.golpes) + ' más';
      datos.colorMensaje = '#6ce0b1';
    }
  }

  function accion() {
    if (!datos || datos.completado) return;

    if (enRangoGolpe()) {
      ejecutarGolpe(datos.ultimoViewW);
      return;
    }

    if (datos.distancia <= 24 && datos.carrilDani !== datos.carrilLadron) {
      datos.mensaje = '¡Ponte en el carril del ladrón para golpearlo!';
      datos.colorMensaje = '#ffd670';
      AudioMod.efectoUi();
      return;
    }

    // Impulso extra en monopatín cuando aún viene recortando distancia
    if (datos.aturdidoTimer <= 0 && datos.cooldownImpulso <= 0) {
      datos.impulsoTimer = 0.44;
      datos.cooldownImpulso = 0.72;
      datos.distancia = Math.max(10, datos.distancia - 9);
      datos.mensaje = '¡A toda máquina en monopatín!';
      datos.colorMensaje = '#7ce0ff';
      const cx = obtenerXCarretera(datos.xDaniNorm, datos.ultimoViewW);
      crearChispasLocales(cx, 232, '#5ce1b8', '#ffd670', 10, 40);
      crearPopup('¡TURBO!', cx, 194, '#7ce0ff');
      AudioMod.efectoOpcion();
    }
  }

  function toque(x, y, viewW) {
    if (!datos || datos.completado) return;
    datos.ultimoViewW = viewW || datos.ultimoViewW;
    datos.swipeInicioX = x;
    datos.swipeUsado = false;

    if (enRangoGolpe() && y < 185) {
      ejecutarGolpe(viewW);
      datos.swipeUsado = true;
      return;
    }

    const carrilTocado = x < viewW * 0.36 ? 0 : (x > viewW * 0.64 ? 2 : 1);
    if (carrilTocado !== datos.carrilDani) {
      const cxAntes = obtenerXCarretera(datos.xDaniNorm, viewW);
      datos.carrilDani = carrilTocado;
      crearChispasLocales(cxAntes, 228, '#ffd670', '#ffffff', 5, 60);
      AudioMod.efectoUi();
      datos.swipeUsado = true;
    } else {
      accion();
    }
  }

  function arrastre(x, y, viewW) {
    if (!datos || datos.completado || datos.swipeInicioX === null) return;
    datos.ultimoViewW = viewW || datos.ultimoViewW;
    const dx = x - datos.swipeInicioX;
    if (Math.abs(dx) >= 22) {
      mover(dx > 0 ? 1 : -1);
      datos.swipeInicioX = x;
      datos.swipeUsado = true;
    }
  }

  function soltar() {
    if (!datos) return;
    datos.swipeInicioX = null;
    datos.swipeUsado = false;
  }

  function obtenerEstadoBoton() {
    if (!datos) return { visible: false };
    if (datos.completado) {
      return { visible: false };
    }
    if (enRangoGolpe()) {
      return { visible: true, destacado: true, etiqueta: '💥 ¡GOLPEAR!' };
    }
    return {
      visible: true,
      destacado: false,
      etiqueta: datos.distancia <= 24 ? '🎯 ALINÉATE' : '🛴 IMPULSO'
    };
  }

  function generarObstaculo() {
    if (!datos) return;
    const tipos = ['cono', 'caja', 'paloma'];
    const tipo = tipos[Math.floor(Math.random() * tipos.length)];

    let carril = Math.floor(Math.random() * 3);
    const recientes = datos.obstaculos.filter((o) => o.y < 115);
    if (recientes.length >= 2) {
      const ocupados = recientes.map((o) => o.carril);
      if (!ocupados.includes(carril)) {
        return;
      }
    }

    if (Math.random() < 0.55) {
      carril = datos.carrilLadron;
    }

    datos.obstaculos.push({
      tipo,
      carril,
      y: 66,
      golpeado: false
    });
  }

  function actualizar(dt) {
    if (!datos) return;

    if (datos.flashTimer > 0) datos.flashTimer = Math.max(0, datos.flashTimer - dt);

    // Hit-stop breve al golpear al ladrón para impacto arcade
    if (datos.hitStopTimer > 0) {
      datos.hitStopTimer = Math.max(0, datos.hitStopTimer - dt);
      return;
    }

    if (datos.shakeTimer > 0) datos.shakeTimer = Math.max(0, datos.shakeTimer - dt);
    if (datos.aturdidoTimer > 0) datos.aturdidoTimer = Math.max(0, datos.aturdidoTimer - dt);
    if (datos.impulsoTimer > 0) datos.impulsoTimer = Math.max(0, datos.impulsoTimer - dt);
    if (datos.cooldownImpulso > 0) datos.cooldownImpulso = Math.max(0, datos.cooldownImpulso - dt);
    if (datos.golpeAnimTimer > 0) datos.golpeAnimTimer = Math.max(0, datos.golpeAnimTimer - dt);
    if (datos.ladronGolpeTimer > 0) datos.ladronGolpeTimer = Math.max(0, datos.ladronGolpeTimer - dt);
    if (datos.globoTimer > 0) datos.globoTimer = Math.max(0, datos.globoTimer - dt);

    for (let i = datos.particulas.length - 1; i >= 0; i--) {
      const p = datos.particulas[i];
      p.vida -= dt;
      if (p.vida <= 0) {
        datos.particulas.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.grav !== undefined ? p.grav : 120) * dt;
    }

    for (let i = datos.popups.length - 1; i >= 0; i--) {
      const pop = datos.popups[i];
      pop.vida -= dt;
      pop.y -= 26 * dt;
      if (pop.vida <= 0) {
        datos.popups.splice(i, 1);
      }
    }

    datos.xDaniNorm += (datos.carrilDani - datos.xDaniNorm) * Math.min(1, dt * 15);
    datos.xLadronNorm += (datos.carrilLadron - datos.xLadronNorm) * Math.min(1, dt * 7);

    if (datos.completado) {
      datos.regaloVuelo = Math.min(1, datos.regaloVuelo + dt * 1.8);
      datos.timerFin -= dt;
      if (datos.timerFin <= 0) {
        const cb = onCompletarCb;
        Minijuegos.detener();
        if (cb) cb();
      }
      return;
    }

    const velActual = datos.aturdidoTimer > 0
      ? 95
      : (datos.impulsoTimer > 0 ? 235 : datos.velocidad + datos.golpes * 12);

    datos.scrollCalle = (datos.scrollCalle + velActual * dt) % 36;

    // Chispas suaves de la rueda trasera durante el impulso
    if (datos.impulsoTimer > 0) {
      datos.timerChispaRueda -= dt;
      if (datos.timerChispaRueda <= 0) {
        datos.timerChispaRueda = 0.045;
        const cx = obtenerXCarretera(datos.xDaniNorm, datos.ultimoViewW);
        datos.particulas.push({
          x: cx + (Math.random() - 0.5) * 4,
          y: 230,
          vx: (Math.random() - 0.5) * 26,
          vy: 45 + Math.random() * 45,
          grav: 20,
          vida: 0.22,
          maxVida: 0.22,
          tam: 2,
          color: Math.random() > 0.5 ? '#5ce1b8' : '#ffd670'
        });
      }
    }

    if (datos.aturdidoTimer <= 0 && datos.ladronGolpeTimer <= 0) {
      const ganancia = datos.impulsoTimer > 0 ? 28 : 13.5;
      datos.distancia = Math.max(8, datos.distancia - ganancia * dt);
    }

    datos.timerCambioLadron -= dt;
    if (datos.timerCambioLadron <= 0 && datos.ladronGolpeTimer <= 0) {
      if (datos.distancia > 26) {
        const opciones = [0, 1, 2].filter((c) => c !== datos.carrilLadron);
        datos.carrilLadron = opciones[Math.floor(Math.random() * opciones.length)];
        datos.timerCambioLadron = 1.35 + Math.random() * 0.7;
      } else {
        datos.timerCambioLadron = 1.65;
      }
    }

    if (datos.distancia > 22) {
      datos.timerObstaculo -= dt;
      if (datos.timerObstaculo <= 0) {
        generarObstaculo();
        datos.timerObstaculo = Math.max(0.58, 0.96 - datos.golpes * 0.1);
      }
    }

    for (let i = datos.obstaculos.length - 1; i >= 0; i--) {
      const o = datos.obstaculos[i];
      o.y += velActual * dt;

      if (!o.golpeado && o.y >= 190 && o.y <= 224 && o.carril === datos.carrilDani) {
        o.golpeado = true;
        if (datos.aturdidoTimer <= 0) {
          datos.aturdidoTimer = 0.55;
          datos.shakeTimer = 0.22;
          datos.distancia = Math.min(82, datos.distancia + 16);
          datos.mensaje = '¡Ups! Esquiva y sigue rodando';
          datos.colorMensaje = '#ff9a8a';

          const ox = obtenerXCarretera(o.carril, datos.ultimoViewW);
          if (o.tipo === 'paloma') {
            crearChispasLocales(ox, 208, '#ffffff', '#b8c8dc', 14, 35);
          } else if (o.tipo === 'caja') {
            crearChispasLocales(ox, 208, '#bd8251', '#6e4425', 14, 160);
          } else {
            crearChispasLocales(ox, 208, '#e86825', '#ffffff', 14, 140);
          }
          crearPopup('¡AUCH!', ox, 192, '#ff8e7a');
          AudioMod.efectoTensionError();
        }
      }

      if (o.y > 276) {
        datos.obstaculos.splice(i, 1);
      }
    }

    if (enRangoGolpe()) {
      datos.mensaje = '¡LO ALCANZASTE! PULSA 💥 ¡GOLPEAR!';
      datos.colorMensaje = '#ffd670';
    }
  }

  function obtenerXCarretera(carrilNorm, viewW) {
    const anchoCalle = Math.min(viewW - 44, 222);
    const izq = (viewW - anchoCalle) * 0.5;
    const colW = anchoCalle / 3;
    return Math.round(izq + colW * (carrilNorm + 0.5));
  }

  function dibujarObstaculo(ctx, o, viewW, tiempo) {
    const x = obtenerXCarretera(o.carril, viewW);
    const y = Math.round(o.y);

    // Alerta breve en el borde superior de la calle cuando aparece un obstáculo
    if (o.y < 94) {
      const parpadeo = Math.sin(tiempo * 24) > 0;
      ctx.fillStyle = parpadeo ? '#ff5964' : '#ffd670';
      ctx.fillRect(x - 6, 70, 12, 11);
      ctx.fillStyle = '#121421';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', x, 79);
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y + 7, 10, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (o.tipo === 'cono') {
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(x - 9, y + 2, 18, 6);
      ctx.fillStyle = '#e86825';
      ctx.fillRect(x - 8, y + 3, 16, 4);
      ctx.fillRect(x - 5, y - 4, 10, 7);
      ctx.fillRect(x - 3, y - 10, 6, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 4, y - 4, 8, 3);
    } else if (o.tipo === 'caja') {
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(x - 10, y - 10, 20, 18);
      ctx.fillStyle = '#9c663b';
      ctx.fillRect(x - 9, y - 9, 18, 16);
      ctx.fillStyle = '#bd8251';
      ctx.fillRect(x - 9, y - 9, 18, 4);
      ctx.fillStyle = '#6e4425';
      ctx.fillRect(x - 9, y - 1, 18, 2);
      ctx.fillRect(x - 1, y - 9, 2, 16);
    } else {
      const ala = Math.sin(tiempo * 16 + o.y) > 0 ? -3 : 1;
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(x - 8, y - 6, 16, 11);
      ctx.fillStyle = '#9aa7b8';
      ctx.fillRect(x - 7, y - 5, 14, 9);
      ctx.fillStyle = '#cfd8e3';
      ctx.fillRect(x - 4, y - 4 + ala, 8, 4);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(x + 6, y - 3, 3, 2);
    }
  }

  function dibujarCarteristaMini(ctx, x, y, tiempo, golpeado, llevaRegalo) {
    const paso = Math.sin(tiempo * 20) * 3;
    const rx = Math.round(x);
    const ry = Math.round(y);

    ctx.save();
    ctx.translate(rx, ry);
    if (golpeado) {
      ctx.translate(Math.round(Math.sin(tiempo * 50) * 3), -4);
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-7, 2 + Math.round(paso * 0.5), 6, 12);
    ctx.fillRect(1, 2 - Math.round(paso * 0.5), 6, 12);
    ctx.fillStyle = '#1f2330';
    ctx.fillRect(-6, 3 + Math.round(paso * 0.5), 4, 10);
    ctx.fillRect(2, 3 - Math.round(paso * 0.5), 4, 10);

    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-10, -14, 20, 18);
    ctx.fillStyle = '#252938';
    ctx.fillRect(-9, -13, 18, 16);
    ctx.fillStyle = '#3b4259';
    ctx.fillRect(-9, -9, 18, 2);
    ctx.fillRect(-9, -4, 18, 2);

    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-8, -28, 16, 15);
    ctx.fillStyle = '#eabca0';
    ctx.fillRect(-7, -25, 14, 11);
    ctx.fillStyle = '#141620';
    ctx.fillRect(-8, -29, 16, 6);
    ctx.fillRect(-7, -21, 14, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -20, 2, 2);
    ctx.fillRect(2, -20, 2, 2);

    if (llevaRegalo) {
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(5, -13, 13, 12);
      ctx.fillStyle = '#e03445';
      ctx.fillRect(6, -12, 11, 10);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(10, -12, 3, 10);
      ctx.fillRect(6, -8, 11, 2);
    }

    ctx.restore();
  }

  // Dani (5-6 años) visto de espalda en su monopatín freestyle negro y dorado + casco blanco con stickers
  function dibujarDaniMonopatin(ctx, x, y, tiempo, aturdido, golpeando, impulso, conRegalo, inclinacion) {
    const balanceo = Math.sin(tiempo * 14) * 1.5;
    const rx = Math.round(x);
    const ry = Math.round(y);

    ctx.save();
    ctx.translate(rx, ry);
    if (inclinacion) {
      ctx.rotate(inclinacion);
    }
    if (aturdido && Math.floor(tiempo * 20) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    // Estela de velocidad de la rueda trasera del monopatín
    if (impulso || !aturdido) {
      ctx.fillStyle = impulso ? 'rgba(92, 225, 184, 0.72)' : 'rgba(255, 214, 112, 0.38)';
      ctx.fillRect(-2, 15, 4, impulso ? 24 : 11);
      if (impulso) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.fillRect(-1, 15, 2, 14);
      }
    }

    // Sombra
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 15, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Monopatín freestyle (tabla dorada + rueda trasera negra con rin dorado)
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-5, 9, 10, 8);
    ctx.fillStyle = '#d9a429';
    ctx.fillRect(-4, 10, 8, 5);
    ctx.fillStyle = '#ffe27a';
    ctx.fillRect(-3, 10, 6, 2);
    // Rueda trasera
    ctx.fillStyle = '#141720';
    ctx.fillRect(-2, 13, 4, 4);
    ctx.fillStyle = '#ffd644';
    ctx.fillRect(-1, 14, 2, 2);

    // Manubrio en T asomando a los lados
    ctx.fillStyle = '#10121a';
    ctx.fillRect(-12, -5, 24, 3);
    ctx.fillStyle = '#5ce1b8';
    ctx.fillRect(-12, -5, 3, 3);
    ctx.fillRect(9, -5, 3, 3);

    // Piernas oscuras + tenis skate (uno en la tabla, el otro impulsándose levemente)
    const empuje = Math.round(balanceo);
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-6, 3, 6, 9);
    ctx.fillRect(1, 3 + empuje, 6, 9);
    ctx.fillStyle = '#232836';
    ctx.fillRect(-5, 4, 4, 5);
    ctx.fillRect(2, 4 + empuje, 4, 5);
    ctx.fillStyle = '#181b24';
    ctx.fillRect(-5, 9, 4, 2);
    ctx.fillRect(2, 9 + empuje, 4, 2);
    ctx.fillStyle = '#f0f4fa';
    ctx.fillRect(-5, 11, 4, 1);
    ctx.fillRect(2, 11 + empuje, 4, 1);

    // Camiseta negra skater (espalda)
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-8, -9, 16, 13);
    ctx.fillStyle = '#1e222e';
    ctx.fillRect(-7, -8, 14, 11);
    ctx.fillStyle = '#12151f';
    ctx.fillRect(-7, -8, 3, 11);
    // Pequeño detalle gráfico en la espalda
    ctx.fillStyle = '#ffd644';
    ctx.fillRect(-3, -4, 6, 3);

    // Brazo golpeando hacia arriba
    if (golpeando) {
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(5, -22, 7, 15);
      ctx.fillStyle = '#e4b391';
      ctx.fillRect(6, -21, 5, 13);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(4, -26, 9, 4);
    }

    // Cabello castaño ondulado asomando debajo del casco
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-8, -16, 16, 8);
    ctx.fillStyle = '#2a1d18';
    ctx.fillRect(-7, -15, 14, 7);
    ctx.fillStyle = '#4f382f';
    ctx.fillRect(-5, -13, 3, 3);
    ctx.fillRect(2, -13, 3, 3);

    // Casco blanco/gris claro de skate con stickers de colores (vista trasera)
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-9, -24, 18, 11);
    ctx.fillStyle = '#e6ecf5';
    ctx.fillRect(-8, -23, 16, 9);
    ctx.fillStyle = '#b8c3d6';
    ctx.fillRect(-8, -16, 16, 2);
    // Stickers en la parte trasera del casco
    ctx.fillStyle = '#4aa8ff';
    ctx.fillRect(-6, -21, 3, 3);
    ctx.fillStyle = '#ffd644';
    ctx.fillRect(-1, -22, 3, 3);
    ctx.fillStyle = '#ff5964';
    ctx.fillRect(4, -21, 3, 3);

    if (conRegalo) {
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(-6, -34, 12, 11);
      ctx.fillStyle = '#e03445';
      ctx.fillRect(-5, -33, 10, 9);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(-1, -33, 2, 9);
      ctx.fillRect(-5, -29, 10, 2);
    }

    ctx.restore();
  }

  function dibujar(ctx, viewW, viewH, tiempo) {
    if (!datos) return;
    datos.ultimoViewW = viewW;

    ctx.save();
    if (datos.shakeTimer > 0) {
      const amp = Math.min(6, 2 + datos.shakeTimer * 18);
      ctx.translate(
        Math.round((Math.random() - 0.5) * amp),
        Math.round((Math.random() - 0.5) * amp)
      );
    }

    // 1. Fondo superior nocturno de Torino + estrellas + Mole Antonelliana
    const cielo = ctx.createLinearGradient(0, 0, 0, 74);
    cielo.addColorStop(0, '#090f24');
    cielo.addColorStop(1, '#263861');
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, viewW, 74);

    // Estrellas sutiles en el horizonte
    for (let s = 0; s < 14; s++) {
      const sx = Math.round(((s * 67 + 19) % viewW));
      const sy = 36 + ((s * 17) % 24);
      const a = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(tiempo * 3 + s * 2));
      ctx.fillStyle = `rgba(255, 248, 220, ${a.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1, 1);
    }

    ctx.fillStyle = '#1b2847';
    ctx.beginPath();
    ctx.moveTo(0, 74);
    ctx.lineTo(viewW * 0.2, 42);
    ctx.lineTo(viewW * 0.42, 62);
    ctx.lineTo(viewW * 0.72, 38);
    ctx.lineTo(viewW, 64);
    ctx.lineTo(viewW, 74);
    ctx.fill();

    const mx = Math.round(viewW * 0.5);
    ctx.fillStyle = '#3b2b4a';
    ctx.fillRect(mx - 12, 48, 24, 26);
    ctx.fillRect(mx - 7, 36, 14, 14);
    ctx.fillRect(mx - 2, 22, 4, 16);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(mx - 1, 19, 2, 3);
    // Destello cálido en la punta de la Mole
    ctx.fillStyle = 'rgba(255, 214, 112, 0.25)';
    ctx.fillRect(mx - 3, 17, 6, 6);

    // 2. Edificios laterales y calle adoquinada de 3 carriles
    const anchoCalle = Math.min(viewW - 44, 222);
    const calleIzq = Math.round((viewW - anchoCalle) * 0.5);
    const colW = anchoCalle / 3;

    ctx.fillStyle = '#252136';
    ctx.fillRect(0, 68, calleIzq, viewH - 68);
    ctx.fillRect(calleIzq + anchoCalle, 68, viewW - (calleIzq + anchoCalle), viewH - 68);

    // Ventanas cálidas + farolas deslizándose a los lados
    for (let vy = -36; vy < viewH; vy += 36) {
      const yAnim = Math.round(vy + datos.scrollCalle);
      if (yAnim < 70) continue;
      if (calleIzq > 18) {
        ctx.fillStyle = '#ffd580';
        ctx.fillRect(Math.max(4, calleIzq - 16), yAnim, 10, 14);
        ctx.fillRect(calleIzq + anchoCalle + 6, yAnim, 10, 14);
        // Reflejo cálido de farola sobre la acera
        ctx.fillStyle = 'rgba(255, 214, 112, 0.12)';
        ctx.fillRect(calleIzq + 3, yAnim + 2, 16, 12);
        ctx.fillRect(calleIzq + anchoCalle - 19, yAnim + 2, 16, 12);
      }
    }

    ctx.fillStyle = '#2d3347';
    ctx.fillRect(calleIzq, 68, anchoCalle, viewH - 68);

    // Franjas sutiles de adoquín para reforzar la sensación de velocidad
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    for (let ay = 68 - 36; ay < viewH; ay += 18) {
      const yAdo = Math.round(ay + (datos.scrollCalle % 18));
      if (yAdo < 70) continue;
      ctx.fillRect(calleIzq + 4, yAdo, anchoCalle - 8, 2);
    }

    ctx.fillStyle = '#5c6682';
    ctx.fillRect(calleIzq, 68, 3, viewH - 68);
    ctx.fillRect(calleIzq + anchoCalle - 3, 68, 3, viewH - 68);

    ctx.fillStyle = 'rgba(255, 224, 150, 0.42)';
    for (let ly = 68 - 36; ly < viewH; ly += 36) {
      const ySeg = Math.round(ly + datos.scrollCalle);
      if (ySeg < 72) continue;
      ctx.fillRect(Math.round(calleIzq + colW) - 1, ySeg, 2, 16);
      ctx.fillRect(Math.round(calleIzq + colW * 2) - 1, ySeg, 2, 16);
    }

    const rxCarril = Math.round(calleIzq + datos.carrilDani * colW);
    ctx.fillStyle = enRangoGolpe() ? 'rgba(255, 214, 112, 0.16)' : 'rgba(92, 225, 184, 0.09)';
    ctx.fillRect(rxCarril + 3, 72, Math.round(colW) - 6, viewH - 72);

    // Líneas de velocidad arcade durante el impulso
    if (datos.impulsoTimer > 0) {
      ctx.fillStyle = 'rgba(124, 224, 255, 0.42)';
      for (let sl = 0; sl < 6; sl++) {
        const sy = 76 + ((Math.round(tiempo * 380) + sl * 43) % (viewH - 104));
        const sx = sl % 2 === 0 ? calleIzq + 5 + (sl * 3) : calleIzq + anchoCalle - 8 - (sl * 3);
        ctx.fillRect(sx, sy, 2, 18);
      }
    }

    // 3. Obstáculos
    datos.obstaculos.forEach((o) => dibujarObstaculo(ctx, o, viewW, tiempo));

    // 4. Carterista
    const xLadron = obtenerXCarretera(datos.xLadronNorm, viewW);
    const yLadron = Math.round(166 - datos.distancia * 0.92);
    const xLadronDibujo = datos.completado
      ? xLadron + Math.round(datos.regaloVuelo * 120)
      : xLadron;
    const yLadronDibujo = datos.completado
      ? yLadron - Math.round(datos.regaloVuelo * 40)
      : yLadron;

    dibujarCarteristaMini(
      ctx,
      xLadronDibujo,
      yLadronDibujo,
      tiempo,
      datos.ladronGolpeTimer > 0 || datos.completado,
      !datos.completado
    );

    if (enRangoGolpe()) {
      const pulso = Math.sin(tiempo * 14) > 0;
      ctx.strokeStyle = pulso ? '#ffd670' : '#ff5964';
      ctx.lineWidth = 2;
      ctx.strokeRect(xLadron - 16, yLadron - 34, 32, 50);

      ctx.fillStyle = '#14182e';
      ctx.fillRect(xLadron - 34, yLadron - 52, 68, 14);
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 1;
      ctx.strokeRect(xLadron - 33.5, yLadron - 51.5, 67, 13);
      ctx.fillStyle = '#ffd670';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('💥 ¡GOLPEA!', xLadron, yLadron - 42);
    }

    if (datos.globoTimer > 0 && datos.globoLadron) {
      ctx.font = 'bold 8px monospace';
      const gw = Math.max(70, Math.round(ctx.measureText(datos.globoLadron).width + 12));
      const gx = Math.max(6, Math.min(viewW - gw - 6, Math.round(xLadronDibujo - gw * 0.5)));
      const gy = Math.max(46, yLadronDibujo - 52);
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(gx, gy, gw, 14);
      ctx.strokeStyle = CONTORNO;
      ctx.lineWidth = 1;
      ctx.strokeRect(gx + 0.5, gy + 0.5, gw - 1, 13);
      ctx.fillStyle = '#181824';
      ctx.textAlign = 'center';
      ctx.fillText(datos.globoLadron, gx + gw * 0.5, gy + 10);
    }

    // 5. Dani en monopatín freestyle (con inclinación al cambiar de carril)
    const xDani = obtenerXCarretera(datos.xDaniNorm, viewW);
    const yDani = 216;
    const inclinacion = Math.max(-0.2, Math.min(0.2, (datos.carrilDani - datos.xDaniNorm) * 0.24));
    dibujarDaniMonopatin(
      ctx,
      xDani,
      yDani,
      tiempo,
      datos.aturdidoTimer > 0,
      datos.golpeAnimTimer > 0,
      datos.impulsoTimer > 0,
      datos.completado && datos.regaloVuelo >= 0.95,
      inclinacion
    );

    if (datos.completado && datos.regaloVuelo < 0.95) {
      const p = datos.regaloVuelo;
      const rx = Math.round(xLadron + (xDani - xLadron) * p);
      const ry = Math.round(yLadron + (yDani - 28 - yLadron) * p - Math.sin(p * Math.PI) * 38);
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(rx - 6, ry - 6, 12, 11);
      ctx.fillStyle = '#e03445';
      ctx.fillRect(rx - 5, ry - 5, 10, 9);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(rx - 1, ry - 5, 2, 9);
      ctx.fillRect(rx - 5, ry - 1, 10, 2);
    }

    // Partículas
    datos.particulas.forEach((p) => {
      const a = Math.max(0, Math.min(1, p.vida / p.maxVida));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.tam, p.tam);
    });
    ctx.globalAlpha = 1;

    // Popups estilo cómic (¡ZAS!, ¡POW!, ¡TURBO!, ¡AUCH!)
    datos.popups.forEach((pop) => {
      const a = Math.max(0, Math.min(1, pop.vida / pop.maxVida));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = CONTORNO;
      ctx.fillText(pop.texto, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillText(pop.texto, Math.round(pop.x) - 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.texto, Math.round(pop.x), Math.round(pop.y));
      ctx.restore();
    });

    // 6. HUD superior del minijuego + mini barra de persecución
    ctx.fillStyle = 'rgba(11, 15, 32, 0.92)';
    ctx.fillRect(8, 6, viewW - 16, 36);
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8.5, 6.5, viewW - 17, 35);

    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('🛴 DANI VS CARTERISTA', 16, 20);

    for (let i = 0; i < TOTAL_GOLPES; i++) {
      const bx = viewW - 18 - (TOTAL_GOLPES - 1 - i) * 16;
      ctx.fillStyle = i < datos.golpes ? '#5ce1b8' : '#2c3559';
      ctx.fillRect(bx - 5, 11, 10, 10);
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - 5.5, 10.5, 11, 11);
    }

    // Mini barra de proximidad (Dani acercándose al ladrón)
    const barX = 16;
    const barY = 29;
    const barW = viewW - 32;
    const cercania = Math.max(0, Math.min(1, 1 - (datos.distancia - 8) / 76));
    ctx.fillStyle = '#1b2342';
    ctx.fillRect(barX, barY, barW, 6);
    ctx.fillStyle = enRangoGolpe() ? '#ffd670' : '#5ce1b8';
    ctx.fillRect(barX, barY, Math.round(barW * cercania), 6);
    // Marcador de rango de golpe
    const rxMarca = barX + Math.round(barW * (1 - (22 - 8) / 76));
    ctx.fillStyle = 'rgba(255, 214, 112, 0.85)';
    ctx.fillRect(rxMarca, barY - 1, 2, 8);
    // Punto de Dani y del ladrón
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(barX + Math.max(0, Math.min(barW - 4, Math.round(barW * cercania) - 2)), barY - 1, 4, 8);
    ctx.fillStyle = '#ff5964';
    ctx.fillRect(barX + barW - 4, barY - 1, 4, 8);

    if (!datos.completado) {
      const restantes = Math.max(0, TOTAL_GOLPES - datos.golpes);
      const textoObjetivo = restantes >= 3
        ? 'Golpea 3 veces al ladrón'
        : (restantes === 2 ? 'Faltan 2 golpes' : 'Falta 1 golpe');
      ctx.font = 'bold 9px monospace';
      const twObj = Math.ceil(ctx.measureText(textoObjetivo).width);
      const bwObj = twObj + 18;
      const bxObj = Math.round((viewW - bwObj) * 0.5);
      const byObj = 82;
      ctx.fillStyle = 'rgba(11, 15, 32, 0.84)';
      ctx.fillRect(bxObj, byObj, bwObj, 18);
      ctx.strokeStyle = restantes === 1 ? '#5ce1b8' : '#ffd670';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bxObj + 0.5, byObj + 0.5, bwObj - 1, 17);
      ctx.fillStyle = restantes === 1 ? '#5ce1b8' : '#ffd670';
      ctx.textAlign = 'center';
      ctx.fillText(textoObjetivo, viewW * 0.5, byObj + 12);
    }

    ctx.fillStyle = 'rgba(11, 15, 32, 0.88)';
    ctx.fillRect(8, viewH - 24, viewW - 16, 18);
    ctx.fillStyle = datos.colorMensaje;
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(datos.mensaje, viewW * 0.5, viewH - 12);

    if (datos.completado) {
      ctx.fillStyle = 'rgba(13, 17, 36, 0.94)';
      ctx.fillRect(Math.round(viewW * 0.5 - 98), 96, 196, 28);
      ctx.strokeStyle = '#5ce1b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(viewW * 0.5 - 97), 97, 194, 26);
      ctx.fillStyle = '#ffd670';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🎁 ¡REGALO RECUPERADO!', viewW * 0.5, 114);
    }

    if (datos.flashTimer > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(0, 0, viewW, viewH);
    }

    ctx.restore();
  }

  Minijuegos.registrar('carterista', {
    iniciar,
    detener,
    accion,
    mover,
    toque,
    arrastre,
    soltar,
    obtenerEstadoBoton,
    actualizar,
    dibujar
  });
})();
