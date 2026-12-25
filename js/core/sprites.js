window.JuegoNavidad = window.JuegoNavidad || {};

window.JuegoNavidad.Sprites = (function () {
  const U = 2;
  const CONTORNO = '#121421';

  function rect(ctx, ox, oy, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(ox + x * U), Math.round(oy + y * U), Math.round(w * U), Math.round(h * U));
  }

  function px(ctx, ox, oy, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(ox + x), Math.round(oy + y), Math.round(w), Math.round(h));
  }

  function bloque(ctx, ox, oy, x, y, w, h, color) {
    const rx = Math.round(ox + x * U);
    const ry = Math.round(oy + y * U);
    const rw = Math.round(w * U);
    const rh = Math.round(h * U);
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(rx - 1, ry - 1, rw + 2, rh + 2);
    ctx.fillStyle = color;
    ctx.fillRect(rx, ry, rw, rh);
  }

  // Ficha base del protagonista (cada ciudad registra sus propios familiares)
  const FICHAS = {
    javi: {
      altura: 23,
      fondoRetrato: '#213054',
      piel: '#f2c5a6',
      pielSombra: '#d4a081',
      pielLuz: '#ffe0c7',
      pelo: '#241c1a',
      peloLuz: '#453835',
      barba: '#362a26',
      camisa: '#d4d8df',
      camisaSombra: '#aeb5c2',
      camisaBaja: '#1f232b',
      pantalon: '#232c3d',
      zapatos: '#18181f',
      correaBolso: true,
      esNino: false
    }
  };

  function registrarFichas(mapa) {
    if (mapa) Object.assign(FICHAS, mapa);
  }

  function obtenerFicha(id) {
    return FICHAS[id] || null;
  }

  function resolverPose(opts) {
    if (!opts) return 'normal';
    if (opts.pose) return opts.pose;
    if (opts.enojado) return 'enojado';
    if (opts.caminando) return 'caminando';
    return 'normal';
  }

  function dibujarIndicadorNpc(ctx, x, baseY, texto, tiempo) {
    const rx = Math.round(x);
    const floatY = Math.round(Math.sin(tiempo * 5.6) * 2.5);
    const topY = Math.round(baseY + floatY);

    // Sombra suave
    ctx.fillStyle = 'rgba(6, 8, 18, 0.55)';
    ctx.fillRect(rx - 6, topY + 2, 14, 13);

    // Burbuja RPG pixel art
    ctx.fillStyle = '#151b38';
    ctx.fillRect(rx - 7, topY, 14, 13);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(rx - 6, topY - 1, 12, 1);
    ctx.fillRect(rx - 6, topY + 13, 12, 1);
    ctx.fillRect(rx - 8, topY, 1, 13);
    ctx.fillRect(rx + 7, topY, 1, 13);

    // Piquito apuntando al personaje
    ctx.fillStyle = '#151b38';
    ctx.fillRect(rx - 2, topY + 13, 4, 2);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(rx - 3, topY + 14, 1, 1);
    ctx.fillRect(rx + 2, topY + 14, 1, 1);
    ctx.fillRect(rx - 1, topY + 15, 2, 1);

    ctx.fillStyle = Math.sin(tiempo * 7) > 0 ? '#fff5c2' : '#ffd670';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(texto, rx, topY + 10);
  }

  function dibujarEtiquetaCercano(ctx, x, baseY, nombre, tiempo) {
    if (!nombre) return;
    const rx = Math.round(x);
    const floatY = Math.round(Math.sin(tiempo * 4.2) * 1.2);
    const topY = Math.round(baseY + floatY);
    ctx.save();
    ctx.font = 'bold 8px monospace';
    const w = Math.max(36, Math.round(ctx.measureText(nombre).width + 10));
    const bx = Math.round(rx - w * 0.5);
    ctx.fillStyle = 'rgba(13, 18, 38, 0.88)';
    ctx.fillRect(bx, topY, w, 13);
    ctx.strokeStyle = 'rgba(255, 214, 112, 0.78)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, topY + 0.5, w - 1, 12);
    ctx.fillStyle = '#fff5d1';
    ctx.textAlign = 'center';
    ctx.fillText(nombre, rx, topY + 9);
    ctx.restore();
  }

  function dibujarRegaloEnManos(ctx, x, y) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(rx - 1, ry - 1, 12, 11);
    ctx.fillStyle = '#e6394b';
    ctx.fillRect(rx, ry, 10, 9);
    ctx.fillStyle = '#ff6b7a';
    ctx.fillRect(rx, ry, 10, 2);
    ctx.fillStyle = '#a81f2d';
    ctx.fillRect(rx, ry + 6, 10, 3);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(rx + 4, ry, 2, 9);
    ctx.fillRect(rx, ry + 3, 10, 2);
    ctx.fillStyle = '#fff3b8';
    ctx.fillRect(rx + 4, ry, 1, 9);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(rx + 2, ry - 2, 2, 2);
    ctx.fillRect(rx + 6, ry - 2, 2, 2);
    ctx.fillStyle = '#fff3b8';
    ctx.fillRect(rx + 4, ry - 1, 2, 1);
  }

  const HELPERS = {
    U,
    CONTORNO,
    rect,
    px,
    bloque,
    dibujarIndicadorNpc,
    dibujarRegaloEnManos
  };

  // =========================================================
  // SPRITE DE CUERPO COMPLETO CON SISTEMA DE POSES
  // =========================================================
  function dibujarPersonaje(ctx, id, x, sueloY, opts) {
    const f = FICHAS[id];
    if (!f) return;

    const dir = (opts && opts.dir) || 1;
    const tiempo = (opts && opts.tiempo) || 0;
    const llevaRegalo = Boolean(opts && opts.llevaRegalo);
    const pose = resolverPose(opts);
    const enFuente = Boolean(opts && opts.enFuente);
    const rotacion = (opts && opts.rotacion) || 0;
    const sinSombra = Boolean(opts && opts.sinSombra);

    // Permite que cualquier ciudad defina personajes con cuerpo especial (ej. coche de bebé)
    if (typeof f.dibujarCuerpo === 'function') {
      f.dibujarCuerpo(ctx, f, x, sueloY, dir, tiempo, opts, HELPERS);
      return;
    }

    const esBaileFrontal = pose === 'baile_manana';
    const caminando = !esBaileFrontal && (pose === 'caminando' || Boolean(opts && opts.caminando));
    const paso = caminando ? Math.sin(tiempo * 14) : 0;

    let offsetX = 0;
    let rebote = Math.sin(tiempo * 2.8) * 0.22;

    if (esBaileFrontal) {
      rebote = Math.abs(Math.sin(tiempo * 6.8)) * -0.95;
      offsetX = Math.sin(tiempo * 3.4) * 1.3;
    } else if (caminando) {
      rebote = Math.abs(Math.sin(tiempo * 14)) * -1;
    } else if (pose === 'feliz') {
      rebote = Math.abs(Math.sin(tiempo * 8)) * -1.4;
    } else if (pose === 'cantando') {
      rebote = Math.sin(tiempo * 5.2) * 0.45;
    } else if (pose === 'bailando') {
      rebote = Math.abs(Math.sin(tiempo * 9)) * -1.1;
      offsetX = Math.sin(tiempo * 4.5) * 2;
    } else if (pose === 'nervioso') {
      offsetX = Math.sin(tiempo * 38) * 1;
    } else if (pose === 'sorprendido') {
      rebote = -0.9;
    } else if (pose === 'sudando') {
      offsetX = Math.sin(tiempo * 26) * 0.7;
      rebote = Math.sin(tiempo * 7) * 0.45;
    } else if (pose === 'alAgua') {
      offsetX = Math.sin(tiempo * 32) * 0.9;
      rebote = Math.sin(tiempo * 6) * 0.3;
    } else if (pose === 'pelea') {
      rebote = Math.abs(Math.sin(tiempo * 16)) * -1.2;
      offsetX = Math.sin(tiempo * 16) * 1.5;
    } else if (pose === 'hadouken' || pose === 'hadouken_lanzar') {
      rebote = 0.8;
    } else if (pose === 'uppercut') {
      rebote = -1.6;
    }

    ctx.save();
    ctx.translate(Math.round(x + offsetX), Math.round(sueloY));

    if (!sinSombra && !enFuente) {
      if (pose === 'alAgua') {
        const onda = Math.sin(tiempo * 5) * 1.5;
        ctx.fillStyle = 'rgba(110, 200, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(0, 1, 14 + onda, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(220, 245, 255, 0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 1, 10 + onda * 0.6, 2.8, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const factorSombra = Math.max(0.75, 1 + rebote * 0.08);
        ctx.fillStyle = 'rgba(4, 6, 16, 0.38)';
        ctx.beginPath();
        ctx.ellipse(0, 0, (f.esNino ? 8.5 : 11.5) * factorSombra, 3.5 * factorSombra, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (rotacion) {
      const centroY = -f.altura * U * 0.5;
      ctx.translate(0, centroY);
      ctx.rotate(rotacion);
      ctx.translate(0, -centroY);
    }

    if (!esBaileFrontal) {
      ctx.scale(dir, 1);
    }

    const ox = -6 * U;
    const oy = -f.altura * U + Math.round(rebote * U);

    if (enFuente) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-36, -90, 72, 76);
      ctx.clip();
    }

    if (esBaileFrontal) {
      if (f.esNino) {
        dibujarBaileFrontalNino(ctx, f, ox, oy, tiempo);
      } else {
        dibujarBaileFrontalAdulto(ctx, f, ox, oy, llevaRegalo, tiempo);
      }
    } else if (f.esNino) {
      dibujarCuerpoNino(ctx, f, ox, oy, paso, pose, tiempo);
    } else {
      dibujarCuerpoAdulto(ctx, f, ox, oy, paso, llevaRegalo, pose, tiempo);
    }

    if (enFuente) {
      ctx.restore();
      const onda = Math.sin(tiempo * 7) * 2;
      ctx.fillStyle = '#7ce0ff';
      ctx.fillRect(Math.round(-14 + onda * 0.4), -15, 28, 3);
      ctx.fillStyle = '#e8fbff';
      ctx.fillRect(Math.round(-11 - onda * 0.5), -16, 8, 2);
      ctx.fillRect(Math.round(4 + onda * 0.5), -16, 7, 2);
    }

    dibujarEfectosPose(ctx, f, ox, oy, pose, tiempo);
    ctx.restore();

    if (opts && opts.indicador) {
      dibujarIndicadorNpc(ctx, x, sueloY - f.altura * U - 16, opts.indicador, tiempo);
    }
  }

  // =========================================================
  // COREOGRAFÍA FRONTAL: "NOS VEMOS MAÑANA POR LA MAÑANA"
  // =========================================================
  function dibujarBaileFrontalAdulto(ctx, f, ox, oy, llevaRegalo, tiempo) {
    const fase = Math.floor((tiempo * 2.15) % 4);
    const pasoPie = Math.sin(tiempo * 6.8) > 0 ? 0.35 : -0.35;

    if (llevaRegalo) {
      dibujarRegaloEnManos(ctx, ox + 13.5 * U, oy + 18.2 * U);
    }

    bloque(ctx, ox, oy, 3, 16 + Math.max(0, pasoPie), 2.8, 5, f.pantalon);
    bloque(ctx, ox, oy, 6.2, 16 + Math.max(0, -pasoPie), 2.8, 5, f.pantalon);
    bloque(ctx, ox, oy, 2.7, 21 + Math.max(0, pasoPie), 3.1, 2, f.zapatos);
    bloque(ctx, ox, oy, 6.2, 21 + Math.max(0, -pasoPie), 3.1, 2, f.zapatos);

    bloque(ctx, ox, oy, 2, 9, 8, 7, f.camisa);
    rect(ctx, ox, oy, 2, 9, 1.5, 7, f.camisaSombra || f.camisa);
    rect(ctx, ox, oy, 8.5, 9, 1.5, 7, f.camisaSombra || f.camisa);
    if (f.camisaBaja) {
      rect(ctx, ox, oy, 2, 13, 8, 3, f.camisaBaja);
    }
    if (f.correaBolso) {
      rect(ctx, ox, oy, 3, 9, 1, 2, '#14161c');
      rect(ctx, ox, oy, 4, 11, 1, 2, '#14161c');
      rect(ctx, ox, oy, 5, 13, 1, 2, '#14161c');
      rect(ctx, ox, oy, 6, 15, 2, 1, '#14161c');
    }

    bloque(ctx, ox, oy, 3, 2, 6, 7, f.piel);
    rect(ctx, ox, oy, 3, 2, 1, 7, f.pielSombra);
    rect(ctx, ox, oy, 8, 2, 1, 7, f.pielSombra);
    px(ctx, ox, oy, 9, 5, 6, 2, f.pielLuz);

    if (f.barba) {
      rect(ctx, ox, oy, 3, 7, 6, 2, f.barba);
      rect(ctx, ox, oy, 4.5, 7.2, 3, 1.4, f.piel);
    }

    bloque(ctx, ox, oy, 2.5, 1, 7, 2, f.pelo);
    rect(ctx, ox, oy, 2.5, 3, 1, 2, f.pelo);
    rect(ctx, ox, oy, 8.5, 3, 1, 2, f.pelo);
    px(ctx, ox, oy, 8, 2, 6, 1, f.peloLuz);

    px(ctx, ox, oy, 8, 10, 3, 1, '#1a1a22');
    px(ctx, ox, oy, 13, 10, 3, 1, '#1a1a22');

    const canta = Math.sin(tiempo * 11) > -0.25;
    if (canta) {
      px(ctx, ox, oy, 10, 14, 4, 3, '#7a2534');
      px(ctx, ox, oy, 11, 14, 2, 1, '#ffffff');
    } else {
      px(ctx, ox, oy, 10, 15, 4, 1, '#6e3438');
    }

    if (fase === 0) {
      bloque(ctx, ox, oy, 9.5, 9.8, 2, 5, f.camisaSombra || f.camisa);
      rect(ctx, ox, oy, 9.5, 14.2, 2, 1.6, f.piel);

      bloque(ctx, ox, oy, 0.6, 9.8, 2, 3.8, f.camisa);
      bloque(ctx, ox, oy, 1.6, 12.2, 6.4, 1.8, f.camisa);
      bloque(ctx, ox, oy, 7.8, 12.2, 1.6, 1.8, f.piel);
    } else if (fase === 1) {
      bloque(ctx, ox, oy, 0.6, 9.8, 2, 3.6, f.camisa);
      bloque(ctx, ox, oy, 1.6, 11.7, 6.2, 1.7, f.camisa);
      bloque(ctx, ox, oy, 7.6, 11.7, 1.5, 1.7, f.piel);

      bloque(ctx, ox, oy, 9.4, 9.8, 2, 4.2, f.camisaSombra || f.camisa);
      bloque(ctx, ox, oy, 3.9, 13.0, 6.2, 1.7, f.camisa);
      bloque(ctx, ox, oy, 2.5, 13.0, 1.5, 1.7, f.piel);
    } else {
      const impulso = fase === 3 ? -0.5 : 0;
      bloque(ctx, ox, oy, 0.8, 9.8, 2, 3.5, f.camisa);
      bloque(ctx, ox, oy, 9.2, 9.8, 2, 3.5, f.camisa);
      bloque(ctx, ox, oy, -1.6, 12.0 + impulso, 3.4, 1.7, f.camisa);
      bloque(ctx, ox, oy, 10.2, 12.0 + impulso, 3.4, 1.7, f.camisa);
      bloque(ctx, ox, oy, -2.8, 11.2 + impulso, 2.1, 1.7, f.piel);
      px(ctx, ox, oy, -5, Math.round((11.2 + impulso) * U), 4, 1, f.pielLuz);
      bloque(ctx, ox, oy, 12.7, 11.2 + impulso, 2.1, 1.7, f.piel);
      px(ctx, ox, oy, 26, Math.round((11.2 + impulso) * U), 4, 1, f.pielLuz);
    }
  }

  function dibujarBaileFrontalNino(ctx, f, ox, oy, tiempo) {
    const fase = Math.floor((tiempo * 2.15) % 4);
    const pasoPie = Math.sin(tiempo * 6.8) > 0 ? 0.25 : -0.25;

    if (f.peinado === 'ninaTrenzas') {
      bloque(ctx, ox, oy, 1.2, 2.2, 9.6, 7.6, f.pelo);
      rect(ctx, ox, oy, 1, 7.5, 2, 3.2, f.pelo);
      rect(ctx, ox, oy, 9, 7.5, 2, 3.2, f.pelo);
    } else if (f.peinado === 'colaAlta') {
      bloque(ctx, ox, oy, 3.8, -2.0, 4.4, 3.4, f.pelo);
      rect(ctx, ox, oy, 4.6, 0.4, 2.8, 0.9, '#d93848');
    }

    bloque(ctx, ox, oy, 3.1, 11 + Math.max(0, pasoPie), 2.6, 4, f.pantalon);
    bloque(ctx, ox, oy, 6.3, 11 + Math.max(0, -pasoPie), 2.6, 4, f.pantalon);
    if (f.mediasBlancas) {
      rect(ctx, ox, oy, 3.1, 14 + Math.max(0, pasoPie), 2.6, 1, '#f0f3fa');
      rect(ctx, ox, oy, 6.3, 14 + Math.max(0, -pasoPie), 2.6, 1, '#f0f3fa');
    }
    rect(ctx, ox, oy, 2.9, 15 + Math.max(0, pasoPie), 2.9, 1.2, f.zapatos);
    rect(ctx, ox, oy, 6.2, 15 + Math.max(0, -pasoPie), 2.9, 1.2, f.zapatos);

    bloque(ctx, ox, oy, 2.2, 6, 7.6, 5, f.camisa);
    rect(ctx, ox, oy, 2.2, 6, 1.4, 5, f.camisaSombra || f.camisa);
    rect(ctx, ox, oy, 8.4, 6, 1.4, 5, f.camisaSombra || f.camisa);

    if (f.sueterRayas) {
      rect(ctx, ox, oy, 2.2, 7.4, 7.6, 0.9, f.sueterRayas);
      rect(ctx, ox, oy, 2.2, 9.3, 7.6, 0.9, f.sueterRayas);
    }
    if (f.escudoColor) {
      rect(ctx, ox, oy, 5, 7.3, 2, 1.8, '#ffd670');
      px(ctx, ox, oy, 11, 15, 2, 2, '#e04f5f');
    }
    if (f.correaBolso) {
      rect(ctx, ox, oy, 3.2, 6, 0.9, 2, '#101218');
      rect(ctx, ox, oy, 4.2, 8, 0.9, 2, '#101218');
      rect(ctx, ox, oy, 5.2, 10, 1.6, 1, '#101218');
    }

    bloque(ctx, ox, oy, 3, 1, 6, 5, f.piel);
    rect(ctx, ox, oy, 3, 1, 1, 5, f.pielSombra);
    rect(ctx, ox, oy, 8, 1, 1, 5, f.pielSombra);

    px(ctx, ox, oy, 8, 6, 3, 1, '#1a1a22');
    px(ctx, ox, oy, 13, 6, 3, 1, '#1a1a22');
    const canta = Math.sin(tiempo * 11) > -0.25;
    if (canta) {
      px(ctx, ox, oy, 10, 9, 4, 2, '#8a2b38');
    } else {
      px(ctx, ox, oy, 10, 10, 4, 1, '#6e3438');
    }

    bloque(ctx, ox, oy, 2.5, 0, 7, 2, f.pelo);
    rect(ctx, ox, oy, 2.5, 2, 1, 1.8, f.pelo);
    rect(ctx, ox, oy, 8.5, 2, 1, 1.8, f.pelo);
    px(ctx, ox, oy, 8, 1, 5, 1, f.peloLuz);

    if (f.diademaReno) {
      rect(ctx, ox, oy, 3, 0, 6, 1, '#d92b3a');
      px(ctx, ox, oy, 7, -5, 2, 5, '#8c5a32');
      px(ctx, ox, oy, 5, -4, 2, 2, '#8c5a32');
      px(ctx, ox, oy, 15, -5, 2, 5, '#8c5a32');
      px(ctx, ox, oy, 17, -4, 2, 2, '#8c5a32');
    }

    if (fase === 0) {
      bloque(ctx, ox, oy, 9.4, 6.6, 1.8, 3.6, f.camisaSombra || f.camisa);
      rect(ctx, ox, oy, 9.4, 9.8, 1.8, 1.2, f.piel);

      bloque(ctx, ox, oy, 0.8, 6.6, 1.8, 2.9, f.camisa);
      bloque(ctx, ox, oy, 1.8, 8.4, 5.8, 1.5, f.camisa);
      bloque(ctx, ox, oy, 7.5, 8.4, 1.4, 1.5, f.piel);
    } else if (fase === 1) {
      bloque(ctx, ox, oy, 0.8, 6.6, 1.8, 2.6, f.camisa);
      bloque(ctx, ox, oy, 1.8, 8.0, 5.6, 1.4, f.camisa);
      bloque(ctx, ox, oy, 7.3, 8.0, 1.4, 1.4, f.piel);

      bloque(ctx, ox, oy, 9.4, 6.6, 1.8, 3.2, f.camisaSombra || f.camisa);
      bloque(ctx, ox, oy, 4.4, 9.1, 5.6, 1.4, f.camisa);
      bloque(ctx, ox, oy, 3.1, 9.1, 1.4, 1.4, f.piel);
    } else {
      const impulso = fase === 3 ? -0.45 : 0;
      bloque(ctx, ox, oy, 1.0, 6.6, 1.8, 2.8, f.camisa);
      bloque(ctx, ox, oy, 9.2, 6.6, 1.8, 2.8, f.camisa);

      bloque(ctx, ox, oy, -1.2, 8.4 + impulso, 3.0, 1.5, f.camisa);
      bloque(ctx, ox, oy, 10.2, 8.4 + impulso, 3.0, 1.5, f.camisa);

      bloque(ctx, ox, oy, -2.3, 7.7 + impulso, 1.9, 1.5, f.piel);
      px(ctx, ox, oy, -4, Math.round((7.7 + impulso) * U), 3, 1, f.pielLuz);
      bloque(ctx, ox, oy, 12.4, 7.7 + impulso, 1.9, 1.5, f.piel);
      px(ctx, ox, oy, 25, Math.round((7.7 + impulso) * U), 3, 1, f.pielLuz);
    }
  }

  function dibujarCuerpoAdulto(ctx, f, ox, oy, paso, llevaRegalo, pose, tiempo) {
    const piernaIzq = Math.round(paso * 1.4);
    const piernaDer = Math.round(-paso * 1.4);
    const mojado = pose === 'alAgua';

    if (f.peinado === 'largoOndulado' || f.peinado === 'largoLiso') {
      bloque(ctx, ox, oy, 1, 3, 10, 10, mojado ? '#3a251b' : f.pelo);
      rect(ctx, ox, oy, 0, 6, 2, 7, mojado ? '#3a251b' : f.pelo);
      rect(ctx, ox, oy, 10, 6, 2, 6, mojado ? '#3a251b' : f.pelo);
    }

    bloque(ctx, ox, oy, 3, 16 + piernaIzq * 0.3, 3, 5, f.pantalon);
    bloque(ctx, ox, oy, 6, 16 + piernaDer * 0.3, 3, 5, f.pantalon);
    bloque(ctx, ox, oy, 3, 21 + piernaIzq * 0.3, 3, 2, f.zapatos);
    bloque(ctx, ox, oy, 6, 21 + piernaDer * 0.3, 4, 2, f.zapatos);

    bloque(ctx, ox, oy, 2, 9, 8, 7, f.camisa);
    rect(ctx, ox, oy, 2, 9, 2, 7, f.camisaSombra || f.camisa);

    if (f.bataMedica) {
      rect(ctx, ox, oy, 5, 9, 3, 7, '#1f222b');
      rect(ctx, ox, oy, 2, 15, 3, 3, '#eef3f9');
      rect(ctx, ox, oy, 7, 15, 3, 3, '#eef3f9');
      rect(ctx, ox, oy, 4, 9, 1, 3, '#262d40');
      rect(ctx, ox, oy, 7, 9, 1, 4, '#262d40');
      rect(ctx, ox, oy, 7, 13, 1, 1, '#b8c8db');
    }

    if (f.camisaBaja) {
      rect(ctx, ox, oy, 2, 13, 8, 3, f.camisaBaja);
    }
    if (f.camisaDetalle) {
      rect(ctx, ox, oy, 3, 10, 1, 1, f.camisaDetalle);
      rect(ctx, ox, oy, 7, 12, 1, 1, f.camisaDetalle);
      rect(ctx, ox, oy, 4, 14, 2, 1, f.camisaDetalle);
    }
    if (f.cuelloNegro) {
      rect(ctx, ox, oy, 4, 9, 4, 1, '#191b22');
    }
    if (f.camisaNavidad) {
      rect(ctx, ox, oy, 4, 12, 4, 3, '#c4864b');
      rect(ctx, ox, oy, 5, 13, 2, 1, '#fff3e0');
      rect(ctx, ox, oy, 3, 10, 1, 1, '#ffffff');
      rect(ctx, ox, oy, 8, 10, 1, 1, '#ffffff');
    }
    if (f.cadenita) {
      rect(ctx, ox, oy, 5, 9, 2, 1, f.cadenita);
    }
    if (f.correaBolso) {
      rect(ctx, ox, oy, 3, 9, 1, 2, '#14161c');
      rect(ctx, ox, oy, 4, 11, 1, 2, '#14161c');
      rect(ctx, ox, oy, 5, 13, 1, 2, '#14161c');
      rect(ctx, ox, oy, 6, 15, 2, 1, '#14161c');
    }

    if (llevaRegalo && pose !== 'guitarra') {
      bloque(ctx, ox, oy, 9, 11, 2, 2, f.piel);
      const yRegalo = pose === 'sorprendido' ? 7 : 9;
      dibujarRegaloEnManos(ctx, ox + 9 * U, oy + yRegalo * U);
    } else if (pose === 'doctora') {
      bloque(ctx, ox, oy, 1, 10, 2, 5, f.camisaSombra || f.camisa);
      bloque(ctx, ox, oy, 9, 9, 2, 4, f.camisa);
      rect(ctx, ox, oy, 10, 9, 2, 3, '#2d3b59');
      rect(ctx, ox, oy, 10.5, 9.5, 1, 1.5, '#6ce0b1');
    } else if (pose === 'enojado') {
      const agite = Math.sin(tiempo * 18) > 0 ? -2 : 0;
      bloque(ctx, ox, oy, 1, 10, 2, 4, f.camisa);
      bloque(ctx, ox, oy, 9, 8 + agite, 2, 4, f.camisa);
      rect(ctx, ox, oy, 9, 6 + agite, 2, 2, f.piel);
    } else if (pose === 'feliz' || pose === 'sorprendido' || pose === 'alAgua') {
      const alto = pose === 'feliz' ? Math.round(Math.sin(tiempo * 10) * 1) : 0;
      bloque(ctx, ox, oy, 1, 7 + alto, 2, 4, f.camisa);
      rect(ctx, ox, oy, 1, 6 + alto, 2, 1, f.piel);
      bloque(ctx, ox, oy, 9, 7 - alto, 2, 4, f.camisa);
      rect(ctx, ox, oy, 9, 6 - alto, 2, 1, f.piel);
    } else if (pose === 'bailando') {
      const ritmo = Math.sin(tiempo * 9) > 0 ? 1 : -1;
      bloque(ctx, ox, oy, 1, 9 - ritmo * 2, 2, 4, f.camisa);
      bloque(ctx, ox, oy, 9, 9 + ritmo * 2, 2, 4, f.camisa);
      rect(ctx, ox, oy, 9, 12 + ritmo * 2, 2, 2, f.piel);
    } else if (pose === 'guitarra') {
      bloque(ctx, ox, oy, 3, 12, 4, 4, '#b86a32');
      rect(ctx, ox, oy, 4, 13, 2, 2, '#3d2212');
      rect(ctx, ox, oy, 7, 11, 5, 1, '#5e351a');
      const rasgueo = Math.sin(tiempo * 12) > 0 ? 0 : 1;
      rect(ctx, ox, oy, 5, 12 + rasgueo, 2, 2, f.piel);
    } else {
      const movBrazo = Math.round(-paso);
      if (f.tatuajeBrazo) {
        bloque(ctx, ox, oy, 1, 10 + movBrazo * 0.4, 2, 2, f.camisaSombra || f.camisa);
        bloque(ctx, ox, oy, 1, 12 + movBrazo * 0.4, 2, 3, f.pielSombra);
        bloque(ctx, ox, oy, 9, 10 - movBrazo * 0.4, 2, 2, f.camisa);
        bloque(ctx, ox, oy, 9, 12 - movBrazo * 0.4, 2, 4, f.piel);
        px(ctx, ox, oy, 18, 25 - movBrazo * 0.8, 3, 2, '#222b3d');
        px(ctx, ox, oy, 19, 27 - movBrazo * 0.8, 2, 2, '#2b3852');
      } else {
        bloque(ctx, ox, oy, 1, 10 + movBrazo * 0.4, 2, 5, f.camisaSombra || f.camisa);
        bloque(ctx, ox, oy, 9, 10 - movBrazo * 0.4, 2, 5, f.camisa);
        rect(ctx, ox, oy, 9, 14 - movBrazo * 0.4, 2, 2, f.piel);
      }
      if (f.relojAmarillo) {
        rect(ctx, ox, oy, 9, 13 - movBrazo * 0.4, 2, 1, '#f0d03e');
      }
    }

    // Sombra sutil bajo la cabeza para separar cabeza y torso
    rect(ctx, ox, oy, 4, 8.8, 4, 0.8, 'rgba(18, 20, 33, 0.32)');

    bloque(ctx, ox, oy, 3, 2, 6, 7, f.piel);
    rect(ctx, ox, oy, 3, 2, 1, 7, f.pielSombra);
    rect(ctx, ox, oy, 3, 8, 6, 1, f.pielSombra);
    px(ctx, ox, oy, 10, 6, 4, 2, f.pielLuz);
    if (pose === 'feliz' || pose === 'bailando') {
      px(ctx, ox, oy, 11, 12, 2, 1, 'rgba(235, 108, 122, 0.45)');
    }

    const parpadea = Math.sin(tiempo * 1.9 + oy + (f.altura || 23) * 0.7) > 0.968 && pose !== 'sorprendido' && pose !== 'enojado' && pose !== 'alAgua';
    if (parpadea) {
      rect(ctx, ox, oy, 6, 5, 1, 1, '#9c6e56');
      rect(ctx, ox, oy, 8, 5, 1, 1, '#9c6e56');
    } else if (pose === 'feliz') {
      px(ctx, ox, oy, 12, 10, 2, 1, '#1a1a22');
      px(ctx, ox, oy, 16, 10, 2, 1, '#1a1a22');
    } else {
      rect(ctx, ox, oy, 6, 5, 1, 1, '#1a1a22');
      rect(ctx, ox, oy, 8, 5, 1, 1, '#1a1a22');
      px(ctx, ox, oy, 12, 10, 1, 1, '#ffffff');
      px(ctx, ox, oy, 16, 10, 1, 1, '#ffffff');
    }

    if (pose === 'enojado' || pose === 'doctora') {
      px(ctx, ox, oy, 11, 8, 3, 1, '#3b2016');
      px(ctx, ox, oy, 15, 8, 3, 1, '#3b2016');
      if (pose === 'enojado') rect(ctx, ox, oy, 7, 7, 1, 1, '#8c2d38');
    } else if (pose === 'sorprendido' || pose === 'alAgua') {
      rect(ctx, ox, oy, 7, 7, 1, 1, '#7a2c38');
    }

    if (f.barba) {
      rect(ctx, ox, oy, 3, 7, 6, 2, f.barba);
      rect(ctx, ox, oy, 6, 7, 2, 1, pose === 'sorprendido' ? '#7a2c38' : '#e8b698');
    } else if (f.barbaCompleta) {
      rect(ctx, ox, oy, 3, 6.5, 6, 2.8, f.barbaCompleta);
      rect(ctx, ox, oy, 6, 7, 2, 1, '#e8b89b');
    }

    const colorPelo = mojado ? '#2e201b' : f.pelo;
    if (f.peinado === 'rizadoAlto') {
      bloque(ctx, ox, oy, 2, 1, 7, 2, colorPelo);
      bloque(ctx, ox, oy, 0, 0, 5, 4, colorPelo);
      bloque(ctx, ox, oy, 1, -2, 4, 3, colorPelo);
      rect(ctx, ox, oy, 2, 3, 2, 3, colorPelo);
      px(ctx, ox, oy, 4, -2, 3, 2, f.peloLuz);
    } else if (f.peinado === 'copete') {
      bloque(ctx, ox, oy, 2, 1, 7, 2, colorPelo);
      bloque(ctx, ox, oy, 3, -1, 6, 2, colorPelo);
      rect(ctx, ox, oy, 2, 3, 2, 2, colorPelo);
      px(ctx, ox, oy, 8, 0, 4, 1, f.peloLuz);
    } else if (f.peinado === 'rapado') {
      rect(ctx, ox, oy, 3, 1.5, 6, 1.2, colorPelo);
      rect(ctx, ox, oy, 3, 2.5, 1, 2, colorPelo);
    } else if (f.peinado === 'largoOndulado' || f.peinado === 'largoLiso') {
      bloque(ctx, ox, oy, 2, 1, 7, 2, colorPelo);
      rect(ctx, ox, oy, 2, 3, 2, 6, colorPelo);
      px(ctx, ox, oy, 6, 2, 5, 1, f.peloLuz);
      if (f.boina) {
        bloque(ctx, ox, oy, 1, 0, 8, 2, f.boina);
        rect(ctx, ox, oy, 3, -1, 4, 1, f.boinaLuz || f.boina);
      }
    } else {
      bloque(ctx, ox, oy, 2, 1, 7, 2, colorPelo);
      rect(ctx, ox, oy, 2, 3, 2, 3, colorPelo);
      px(ctx, ox, oy, 7, 2, 4, 1, f.peloLuz);
    }
  }

  function dibujarCuerpoNino(ctx, f, ox, oy, paso, pose, tiempo) {
    if (f.peinado === 'ninaTrenzas') {
      bloque(ctx, ox, oy, 1, 2, 9, 8, f.pelo);
      rect(ctx, ox, oy, 1, 8, 2, 3, f.pelo);
      rect(ctx, ox, oy, 9, 8, 2, 3, f.pelo);
    } else if (f.peinado === 'colaAlta') {
      bloque(ctx, ox, oy, 0, 1, 4, 6, f.pelo);
      rect(ctx, ox, oy, 2, 1, 2, 1, '#d93848');
    }

    if (pose === 'pelea') {
      const patada = Math.sin(tiempo * 16) > 0.25;
      bloque(ctx, ox, oy, 2, 11, 3, 4, f.pantalon);
      rect(ctx, ox, oy, 2, 15, 3, 1, f.zapatos);
      if (patada) {
        bloque(ctx, ox, oy, 7, 11, 4, 2, f.pantalon);
        rect(ctx, ox, oy, 11, 11, 2, 2, f.zapatos);
        px(ctx, ox, oy, 27, 22, 4, 1, '#ffffff');
      } else {
        bloque(ctx, ox, oy, 7, 11, 3, 4, f.pantalon);
        rect(ctx, ox, oy, 7, 15, 3, 1, f.zapatos);
      }
    } else if (pose === 'hadouken' || pose === 'hadouken_lanzar') {
      bloque(ctx, ox, oy, 2, 11, 3, 4, f.pantalon);
      bloque(ctx, ox, oy, 7, 11, 3, 4, f.pantalon);
      rect(ctx, ox, oy, 1, 15, 3, 1, f.zapatos);
      rect(ctx, ox, oy, 8, 15, 3, 1, f.zapatos);
    } else if (pose === 'uppercut') {
      bloque(ctx, ox, oy, 2, 11, 3, 4, f.pantalon);
      rect(ctx, ox, oy, 2, 15, 3, 1, f.zapatos);
      bloque(ctx, ox, oy, 7, 10, 4, 2.5, f.pantalon);
      rect(ctx, ox, oy, 9, 12.5, 2.5, 1.5, f.zapatos);
    } else {
      const pI = Math.round(paso * 0.9);
      const pD = Math.round(-paso * 0.9);
      bloque(ctx, ox, oy, 3, 11 + pI * 0.25, 3, 4, f.pantalon);
      bloque(ctx, ox, oy, 6, 11 + pD * 0.25, 3, 4, f.pantalon);
      if (f.mediasBlancas) {
        rect(ctx, ox, oy, 3, 14 + pI * 0.25, 3, 1, '#f0f3fa');
        rect(ctx, ox, oy, 6, 14 + pD * 0.25, 3, 1, '#f0f3fa');
      }
      rect(ctx, ox, oy, 3, 15 + pI * 0.25, 3, 1, f.zapatos);
      rect(ctx, ox, oy, 6, 15 + pD * 0.25, 3, 1, f.zapatos);
    }

    bloque(ctx, ox, oy, 2, 6, 8, 5, f.camisa);
    rect(ctx, ox, oy, 2, 6, 2, 5, f.camisaSombra || f.camisa);

    if (f.sueterRayas) {
      rect(ctx, ox, oy, 2, 7.5, 8, 1, f.sueterRayas);
      rect(ctx, ox, oy, 2, 9.5, 8, 1, f.sueterRayas);
    }
    if (f.escudoColor) {
      rect(ctx, ox, oy, 5, 7.5, 2, 2, '#ffd670');
      px(ctx, ox, oy, 11, 16, 2, 2, '#e04f5f');
    }
    if (f.correaBolso) {
      rect(ctx, ox, oy, 3, 6, 1, 2, '#101218');
      rect(ctx, ox, oy, 4, 8, 1, 2, '#101218');
      rect(ctx, ox, oy, 5, 10, 2, 1, '#101218');
    }

    if (pose === 'feliz') {
      bloque(ctx, ox, oy, 1, 4, 2, 3, f.camisa);
      bloque(ctx, ox, oy, 9, 4, 2, 3, f.camisa);
    } else if (pose === 'cantando') {
      bloque(ctx, ox, oy, 1, 7, 2, 3, f.camisaSombra || f.camisa);
      bloque(ctx, ox, oy, 8, 7, 2, 3, f.camisa);
      bloque(ctx, ox, oy, 9, 6.5, 3, 3.5, '#f5ebd6');
      rect(ctx, ox, oy, 10, 6.5, 1, 3.5, '#c92632');
    } else if (pose === 'dibujo') {
      bloque(ctx, ox, oy, 1, 7, 2, 3, f.camisaSombra || f.camisa);
      bloque(ctx, ox, oy, 8, 7, 3, 2, f.camisa);
      bloque(ctx, ox, oy, 10, 5.5, 3.5, 4, '#fff9eb');
      px(ctx, ox, oy, 21, 13, 4, 1, '#e04f5f');
      px(ctx, ox, oy, 22, 15, 3, 2, '#3d7ac9');
    } else if (pose === 'pelea') {
      const puno = Math.sin(tiempo * 18) > 0 ? 1 : 0;
      bloque(ctx, ox, oy, 1, 7, 2, 3, f.camisaSombra || f.camisa);
      bloque(ctx, ox, oy, 9, 6, 3 + puno, 2, f.camisa);
      rect(ctx, ox, oy, 12 + puno, 6, 1.5, 2, f.piel);
      if (puno) {
        px(ctx, ox, oy, 28, 12, 4, 1, '#ffd670');
        px(ctx, ox, oy, 29, 15, 3, 1, '#ffffff');
      }
    } else if (pose === 'hadouken' || pose === 'hadouken_lanzar') {
      bloque(ctx, ox, oy, 8, 6, 4, 2, f.camisa);
      bloque(ctx, ox, oy, 8, 8, 4, 2, f.camisaSombra || f.camisa);
      rect(ctx, ox, oy, 12, 6, 2, 4, f.piel);
      if (pose === 'hadouken') {
        const pulso = Math.sin(tiempo * 28) * 1.5;
        ctx.fillStyle = 'rgba(76, 224, 255, 0.45)';
        ctx.beginPath();
        ctx.arc(ox + 15 * U, oy + 8 * U, 6 + pulso, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4ce0ff';
        ctx.fillRect(ox + 13 * U, oy + 6.5 * U, 5, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ox + 14 * U, oy + 7.2 * U, 3, 3);
      }
    } else if (pose === 'uppercut') {
      bloque(ctx, ox, oy, 1, 7, 2, 3, f.camisaSombra || f.camisa);
      bloque(ctx, ox, oy, 9, 1, 2.5, 6, f.camisa);
      rect(ctx, ox, oy, 9, -1.5, 2.5, 2.5, f.piel);
      const pulso = Math.sin(tiempo * 34) * 1.5;
      ctx.fillStyle = 'rgba(255, 168, 52, 0.55)';
      ctx.beginPath();
      ctx.arc(ox + 10.2 * U, oy - 1.5 * U, 7 + pulso, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(ox + 8.5 * U, oy - 3.5 * U, 7, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + 9.5 * U, oy - 2.5 * U, 3, 3);
    } else {
      bloque(ctx, ox, oy, 1, 7, 2, 3, f.camisaSombra || f.camisa);
      bloque(ctx, ox, oy, 9, 7, 2, 3, f.camisa);
      if (f.telefonoFoami) {
        bloque(ctx, ox, oy, 10, 6.5, 2, 3.2, '#c89b63');
        px(ctx, ox, oy, 21, 14, 2, 4, '#5ce1b8');
      }
    }

    bloque(ctx, ox, oy, 3, 1, 6, 5, f.piel);
    rect(ctx, ox, oy, 3, 1, 1, 5, f.pielSombra);

    const parpadea = Math.sin(tiempo * 2.1 + oy) > 0.97 && pose !== 'pelea' && pose !== 'hadouken' && pose !== 'uppercut' && pose !== 'cantando';
    if (!parpadea) {
      rect(ctx, ox, oy, 6, 3, 1, 1, '#1a1a22');
      rect(ctx, ox, oy, 8, 3, 1, 1, '#1a1a22');
    }
    if (pose === 'pelea' || pose === 'hadouken' || pose === 'hadouken_lanzar' || pose === 'uppercut') {
      px(ctx, ox, oy, 11, 5, 3, 1, '#5e432b');
      px(ctx, ox, oy, 15, 5, 3, 1, '#5e432b');
      rect(ctx, ox, oy, 7, 5, 1, 1, '#8a2b38');
    } else if (pose === 'cantando') {
      const bocaCanto = Math.sin(tiempo * 10) > 0;
      if (bocaCanto) rect(ctx, ox, oy, 7, 4.5, 1, 1.2, '#8a2b38');
    }

    bloque(ctx, ox, oy, 2, 0, 7, 2, f.pelo);
    rect(ctx, ox, oy, 5, 2, 4, 1, f.pelo);
    rect(ctx, ox, oy, 2, 2, 2, 2, f.pelo);
    px(ctx, ox, oy, 7, 1, 4, 1, f.peloLuz);

    if (f.diademaReno) {
      rect(ctx, ox, oy, 3, 0, 6, 1, '#d92b3a');
      px(ctx, ox, oy, 8, -5, 2, 5, '#8c5a32');
      px(ctx, ox, oy, 6, -4, 2, 2, '#8c5a32');
      px(ctx, ox, oy, 14, -5, 2, 5, '#8c5a32');
      px(ctx, ox, oy, 16, -4, 2, 2, '#8c5a32');
    }
  }

  function dibujarEfectosPose(ctx, f, ox, oy, pose, tiempo) {
    if (pose === 'nervioso' || pose === 'sudando') {
      const caida = Math.round((tiempo * 14) % 8);
      px(ctx, ox, oy, 20, 4 + caida, 2, 3, '#7ce0ff');
      px(ctx, ox, oy, 20, 4 + caida, 1, 1, '#ffffff');
    } else if (pose === 'enojado') {
      const pulso = Math.sin(tiempo * 14) > 0 ? 0 : 1;
      px(ctx, ox, oy, 18, -4 - pulso, 4, 1, '#ff5964');
      px(ctx, ox, oy, 20, -6 - pulso, 1, 5, '#ff5964');
    } else if (pose === 'bailando' || pose === 'guitarra' || pose === 'cantando') {
      const notaY = Math.round((tiempo * 12) % 10);
      px(ctx, ox, oy, 20, 2 - notaY, 2, 2, '#ffd670');
      px(ctx, ox, oy, 22, -1 - notaY, 1, 4, '#ffd670');
    } else if (pose === 'baile_manana') {
      const n1 = Math.round((tiempo * 14) % 12);
      const n2 = Math.round((tiempo * 14 + 6) % 12);
      px(ctx, ox, oy, 2, -2 - n1, 2, 2, '#ffd670');
      px(ctx, ox, oy, 4, -5 - n1, 1, 4, '#ffd670');
      px(ctx, ox, oy, 20, -1 - n2, 2, 2, '#6ce0b1');
      px(ctx, ox, oy, 22, -4 - n2, 1, 4, '#6ce0b1');
    } else if (pose === 'alAgua') {
      const gota1 = Math.round((tiempo * 18) % 12);
      const gota2 = Math.round((tiempo * 18 + 6) % 12);
      px(ctx, ox, oy, 5, 8 + gota1, 1, 3, '#8be4ff');
      px(ctx, ox, oy, 18, 6 + gota2, 1, 3, '#8be4ff');
    } else if (pose === 'hadouken') {
      const s1 = Math.round((tiempo * 24) % 14);
      const s2 = Math.round((tiempo * 24 + 7) % 14);
      px(ctx, ox, oy, 2, 16 - s1, 2, 2, '#6be8ff');
      px(ctx, ox, oy, 22, 14 - s2, 2, 2, '#ffffff');
    } else if (pose === 'uppercut') {
      const s1 = Math.round((tiempo * 30) % 16);
      const s2 = Math.round((tiempo * 30 + 8) % 16);
      px(ctx, ox, oy, 16, 12 - s1, 2, 4, '#ffd670');
      px(ctx, ox, oy, 22, 10 - s2, 2, 4, '#ff7847');
      px(ctx, ox, oy, 18, 4 - (s1 % 8), 2, 2, '#ffffff');
    }
  }

  // =========================================================
  // RETRATO PIXEL ART PARA EL CUADRO DE DIÁLOGO (48x48 px)
  // =========================================================
  function dibujarRetrato(ctx, id, opts) {
    ctx.clearRect(0, 0, 48, 48);
    const f = FICHAS[id];
    if (!f) return;

    if (typeof f.dibujarRetrato === 'function') {
      f.dibujarRetrato(ctx, f, opts, HELPERS);
      return;
    }

    const emocion = (opts && opts.emocion) || 'normal';
    const hablando = Boolean(opts && opts.hablando);
    const tiempo = (opts && opts.tiempo) || 0;
    const mojado = emocion === 'mojado';

    const P = 2;
    const r = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };
    const r1 = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    ctx.fillStyle = mojado ? '#1a3652' : (f.fondoRetrato || '#1d2747');
    ctx.fillRect(0, 0, 48, 48);
    const grad = ctx.createRadialGradient(24, 18, 4, 24, 24, 28);
    grad.addColorStop(0, mojado ? 'rgba(145, 230, 255, 0.30)' : 'rgba(255, 235, 178, 0.26)');
    grad.addColorStop(1, 'rgba(6, 8, 20, 0.56)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);

    // Patrón sutil de destellos pixel art en el fondo del retrato
    const tw = Math.sin(tiempo * 3.2) > 0 ? 0.28 : 0.14;
    ctx.fillStyle = `rgba(255, 244, 210, ${tw})`;
    ctx.fillRect(6, 7, 2, 2);
    ctx.fillRect(40, 10, 2, 2);
    ctx.fillRect(9, 34, 1, 1);
    ctx.fillRect(39, 30, 1, 1);

    // Micro-temblor expresivo cuando está enojado o sorprendido
    const jitterX = (emocion === 'enojado' && hablando) ? (Math.floor(tiempo * 28) % 2 === 0 ? -0.5 : 0.5) : 0;
    ctx.save();
    if (jitterX) ctx.translate(Math.round(jitterX), 0);

    const bob = hablando ? (Math.floor(tiempo * 12) % 2 === 0 ? 0 : 0.5) : Math.sin(tiempo * 2.4) * 0.25;
    const baseY = f.esNino ? 1.5 + bob : bob;
    const colorPelo = mojado ? '#3a241b' : f.pelo;

    if (f.peinado === 'largoOndulado' || f.peinado === 'largoLiso' || f.peinado === 'ninaTrenzas') {
      r(4, 6 + baseY, 16, 17, CONTORNO);
      r(4.5, 6.5 + baseY, 15, 16.5, colorPelo);
      r(5, 8 + baseY, 2, 12, mojado ? '#523428' : f.peloLuz);
      r(17, 8 + baseY, 2, 12, mojado ? '#523428' : f.peloLuz);
    } else if (f.peinado === 'colaAlta') {
      r(8, 1 + baseY, 8, 5, CONTORNO);
      r(8.5, 1.5 + baseY, 7, 4, colorPelo);
      r(10, 4.5 + baseY, 4, 1, '#d93848');
    }

    r(4, 17.5 + baseY, 16, 7, CONTORNO);
    r(4.5, 18 + baseY, 15, 6.5, f.camisa);
    r(4.5, 18 + baseY, 3, 6.5, f.camisaSombra || f.camisa);
    r(16.5, 18 + baseY, 3, 6.5, f.camisaSombra || f.camisa);

    if (f.bataMedica) {
      r(9.5, 18 + baseY, 5, 6.5, '#1f222b');
      r(8, 18 + baseY, 1.5, 5, '#2b344a');
      r(14.5, 18 + baseY, 1.5, 5, '#2b344a');
      r(14.2, 22.5 + baseY, 2, 1.5, '#c8d6e8');
    }
    if (f.sueterRayas) {
      r(5, 20 + baseY, 14, 1.2, f.sueterRayas);
      r(5, 22.5 + baseY, 14, 1.2, f.sueterRayas);
    }
    if (f.escudoColor) {
      r(10.5, 20.5 + baseY, 3, 2.5, '#ffd670');
      r(11.3, 21.2 + baseY, 1.4, 1.2, '#e04f5f');
    }
    if (f.camisaBaja) {
      r(5, 22 + baseY, 14, 2.5, f.camisaBaja);
    }
    if (f.correaBolso) {
      r(7, 18 + baseY, 2, 6.5, '#151820');
      r(8, 20 + baseY, 2, 4.5, '#151820');
    }
    if (f.cuelloNegro) {
      r(9, 18 + baseY, 6, 1.5, '#191b22');
    }
    if (f.camisaNavidad) {
      r(9, 20.5 + baseY, 6, 3, '#c4864b');
      r(10.5, 21.5 + baseY, 3, 1, '#fff3e0');
      r(6.5, 19.5 + baseY, 1, 1, '#ffffff');
      r(16.5, 19.5 + baseY, 1, 1, '#ffffff');
    }
    if (f.camisaDetalle) {
      r(7, 20 + baseY, 1, 1, f.camisaDetalle);
      r(15, 21 + baseY, 1, 1, f.camisaDetalle);
      r(11, 22.5 + baseY, 1.5, 1, f.camisaDetalle);
    }
    if (f.cadenita) {
      r(9.5, 18.5 + baseY, 5, 1, f.cadenita);
      r(11.5, 19.5 + baseY, 1, 1, f.cadenita);
    }

    r(10, 15.5 + baseY, 4, 3, f.pielSombra);
    r(10.5, 16.5 + baseY, 3, 1.8, f.piel);

    r(6.5, 5.5 + baseY, 11, 11, CONTORNO);
    r(7, 6 + baseY, 10, 10, f.piel);
    r(7, 6 + baseY, 1.5, 10, f.pielSombra);
    r(15.5, 6 + baseY, 1.5, 10, f.pielSombra);
    r(8.5, 15 + baseY, 7, 1, f.pielSombra);
    // Sombra sutil del cabello sobre la frente
    r(8, 7 + baseY, 8, 0.8, f.pielSombra);
    r(9, 8 + baseY, 6, 1.4, f.pielLuz);
    // Nariz sutil pixel art
    r1(23, Math.round((11.8 + baseY) * P), 2, 2, f.pielSombra);
    // Orejas
    r(6, 10 + baseY, 1, 2.5, f.pielSombra);
    r(17, 10 + baseY, 1, 2.5, f.pielSombra);

    if (f.barba) {
      r(7, 12.5 + baseY, 10, 3.5, f.barba);
      r(9, 13 + baseY, 6, 2, f.piel);
      r(9.5, 15 + baseY, 5, 1, f.barba);
    } else if (f.barbaCompleta) {
      r(6.8, 11.8 + baseY, 10.4, 4.5, f.barbaCompleta);
      r(9, 12.8 + baseY, 6, 2, f.piel);
      r(9, 14.8 + baseY, 6, 1.5, f.barbaCompleta);
    }

    if (f.peinado === 'rizadoAlto') {
      r(5.5, 2 + baseY, 13, 5.5, CONTORNO);
      r(6, 2.5 + baseY, 12, 5, colorPelo);
      r(7.5, 1 + baseY, 9, 2.5, colorPelo);
      r(6.5, 6.5 + baseY, 2, 4, colorPelo);
      r(15.5, 6.5 + baseY, 2, 4, colorPelo);
      r(8, 3 + baseY, 4, 1.5, f.peloLuz);
      r(13, 4 + baseY, 3, 1, f.peloLuz);
    } else if (f.peinado === 'copete') {
      r(6, 3 + baseY, 12, 4.5, CONTORNO);
      r(6.5, 3.5 + baseY, 11, 4, colorPelo);
      r(8, 2 + baseY, 8, 2, colorPelo);
      r(9, 3.5 + baseY, 5, 1, f.peloLuz);
      r(6.5, 7 + baseY, 1.5, 2.5, colorPelo);
      r(16, 7 + baseY, 1.5, 2.5, colorPelo);
    } else if (f.peinado === 'rapado') {
      r(7, 5.2 + baseY, 10, 1.8, colorPelo);
      r(7, 6.8 + baseY, 1, 2.5, colorPelo);
      r(16, 6.8 + baseY, 1, 2.5, colorPelo);
    } else if (f.peinado === 'largoOndulado' || f.peinado === 'largoLiso' || f.peinado === 'ninaTrenzas') {
      r(6, 5 + baseY, 12, 3, colorPelo);
      r(6.5, 7 + baseY, 2, 5, colorPelo);
      r(15.5, 7 + baseY, 2, 5, colorPelo);
      r(8, 6 + baseY, 4, 1, mojado ? '#523428' : f.peloLuz);
      if (f.boina) {
        r(5, 2.5 + baseY, 13, 3.5, CONTORNO);
        r(5.5, 3 + baseY, 12, 2.5, f.boina);
        r(7.5, 2 + baseY, 7, 1.5, f.boinaLuz || f.boina);
      }
    } else if (f.peinado === 'colaAlta') {
      r(6, 4.8 + baseY, 12, 3, colorPelo);
      r(6.5, 7 + baseY, 1.8, 3.5, colorPelo);
      r(15.7, 7 + baseY, 1.8, 3.5, colorPelo);
      r(8.5, 5.6 + baseY, 5, 1, f.peloLuz);
    } else if (f.peinado === 'flequillo') {
      r(6, 4 + baseY, 12, 4, CONTORNO);
      r(6.5, 4.5 + baseY, 11, 3.5, colorPelo);
      r(8, 7.5 + baseY, 8, 1.5, colorPelo);
      r(8.5, 5.5 + baseY, 5, 1, f.peloLuz);
    } else {
      r(6, 4 + baseY, 12, 3.5, CONTORNO);
      r(6.5, 4.5 + baseY, 11, 3, colorPelo);
      r(6.5, 7 + baseY, 1.5, 3, colorPelo);
      r(16, 7 + baseY, 1.5, 3, colorPelo);
      r(8.5, 5 + baseY, 5, 1, f.peloLuz);
    }

    if (f.diademaReno) {
      r(6.5, 4.2 + baseY, 11, 1.4, '#d92b3a');
      r(7.5, 1 + baseY, 1.5, 3.5, '#8c5a32');
      r(6.5, 1.8 + baseY, 1.2, 1.2, '#8c5a32');
      r(15, 1 + baseY, 1.5, 3.5, '#8c5a32');
      r(16.2, 1.8 + baseY, 1.2, 1.2, '#8c5a32');
    }

    const parpadea = Math.sin(tiempo * 2.1) > 0.96 && emocion !== 'sorprendido' && emocion !== 'enojado' && !mojado;
    const yOjo = Math.round((10 + baseY) * P);

    if (parpadea) {
      r1(17, yOjo + 2, 5, 2, '#2a1c19');
      r1(26, yOjo + 2, 5, 2, '#2a1c19');
    } else if (emocion === 'risa' || emocion === 'feliz') {
      r1(17, yOjo + 1, 5, 2, '#1d1924');
      r1(17, yOjo + 2, 1, 2, '#1d1924');
      r1(21, yOjo + 2, 1, 2, '#1d1924');
      r1(26, yOjo + 1, 5, 2, '#1d1924');
      r1(26, yOjo + 2, 1, 2, '#1d1924');
      r1(30, yOjo + 2, 1, 2, '#1d1924');
      r1(15, yOjo + 5, 3, 2, 'rgba(235, 110, 120, 0.45)');
      r1(30, yOjo + 5, 3, 2, 'rgba(235, 110, 120, 0.45)');
    } else {
      const altoOjo = emocion === 'sorprendido' || mojado ? 5 : 4;
      r1(17, yOjo, 5, altoOjo, '#ffffff');
      r1(19, yOjo + 1, 3, altoOjo - 1, '#181824');
      r1(19, yOjo + 1, 1, 1, '#ffffff');

      r1(26, yOjo, 5, altoOjo, '#ffffff');
      r1(28, yOjo + 1, 3, altoOjo - 1, '#181824');
      r1(28, yOjo + 1, 1, 1, '#ffffff');
    }

    const colorCeja = colorPelo;
    if (emocion === 'enojado' || mojado) {
      r1(16, yOjo - 3, 4, 2, colorCeja);
      r1(20, yOjo - 2, 3, 2, colorCeja);
      r1(28, yOjo - 3, 4, 2, colorCeja);
      r1(25, yOjo - 2, 3, 2, colorCeja);
    } else if (emocion === 'sorprendido') {
      r1(17, yOjo - 4, 5, 2, colorCeja);
      r1(26, yOjo - 4, 5, 2, colorCeja);
    } else if (emocion === 'nervioso' || emocion === 'sudando') {
      r1(16, yOjo - 2, 3, 2, colorCeja);
      r1(19, yOjo - 3, 3, 2, colorCeja);
      r1(29, yOjo - 2, 3, 2, colorCeja);
      r1(26, yOjo - 3, 3, 2, colorCeja);
    } else {
      r1(17, yOjo - 3, 5, 1, colorCeja);
      r1(26, yOjo - 3, 5, 1, colorCeja);
    }

    const faseBoca = hablando ? Math.floor(tiempo * 15) % 3 : 0;
    const bocaAbierta = faseBoca > 0;
    const yBoca = Math.round((13.5 + baseY) * P);

    if (emocion === 'sorprendido') {
      r1(22, yBoca, 4, 4, '#6b2230');
      r1(23, yBoca + 1, 2, 2, '#d96b78');
    } else if (emocion === 'enojado' || mojado) {
      if (bocaAbierta) {
        r1(20, yBoca, 8, 4, '#6b1d28');
        r1(21, yBoca, 6, 1, '#ffffff');
      } else {
        r1(20, yBoca + 1, 8, 2, '#6b1d28');
      }
    } else if (emocion === 'risa') {
      r1(20, yBoca, 8, bocaAbierta ? 4 : 3, '#7a2534');
      r1(21, yBoca, 6, 1, '#ffffff');
      if (f.brackets) {
        r1(21, yBoca, 6, 1, '#c8d4e8');
        r1(22, yBoca, 1, 1, '#7c8ca6');
        r1(25, yBoca, 1, 1, '#7c8ca6');
      }
    } else if (emocion === 'feliz') {
      if (bocaAbierta || f.brackets) {
        r1(20, yBoca, 8, 3, '#7a2534');
        r1(21, yBoca, 6, 1, f.brackets ? '#d0dcf0' : '#ffffff');
        if (f.brackets) {
          r1(22, yBoca, 1, 1, '#7c8ca6');
          r1(25, yBoca, 1, 1, '#7c8ca6');
        }
      } else {
        r1(20, yBoca + 1, 8, 1, '#6e3438');
        r1(21, yBoca + 2, 6, 1, '#6e3438');
      }
    } else if (emocion === 'nervioso' || emocion === 'sudando') {
      r1(20, yBoca + 1, 3, 1, '#5e2e33');
      r1(23, yBoca, 2, 1, '#5e2e33');
      r1(25, yBoca + 1, 3, 1, '#5e2e33');
      if (bocaAbierta) r1(22, yBoca + 1, 4, 2, '#6b2230');
    } else {
      if (faseBoca === 2) {
        r1(21, yBoca, 6, 3, '#6b2230');
        r1(22, yBoca, 4, 1, '#ffffff');
      } else if (faseBoca === 1) {
        r1(22, yBoca + 1, 4, 2, '#6b2230');
      } else {
        r1(21, yBoca + 1, 6, 2, '#73383c');
      }
    }

    if (emocion === 'nervioso' || emocion === 'sudando') {
      const caida = Math.round((tiempo * 10) % 5);
      r1(36, 12 + caida, 3, 5, '#70dcff');
      r1(37, 13 + caida, 1, 2, '#ffffff');
    } else if (emocion === 'enojado') {
      r1(35, 8, 6, 2, '#ff5964');
      r1(37, 6, 2, 6, '#ff5964');
    } else if (mojado) {
      const g = Math.round((tiempo * 12) % 6);
      r1(13, 13 + g, 2, 4, '#7ce4ff');
      r1(34, 16 + ((g + 3) % 6), 2, 4, '#7ce4ff');
      r1(23, 10 + ((g + 1) % 5), 2, 3, '#c7f4ff');
    }

    ctx.restore();

    // Marco biselado sutil interior 16-bit
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(0, 0, 48, 1);
    ctx.fillRect(0, 0, 1, 48);
    ctx.fillStyle = 'rgba(5, 7, 16, 0.35)';
    ctx.fillRect(0, 47, 48, 1);
    ctx.fillRect(47, 0, 1, 48);
  }

  function dibujarAvion(ctx, x, y) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    // Sombra bajo las alas
    ctx.fillStyle = '#9aa8c7';
    ctx.fillRect(-3, -8, 6, 16);
    ctx.fillRect(-11, -2, 22, 5);
    // Fuselaje principal
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-11, -3, 21, 5);
    ctx.fillRect(10, -2, 3, 3);
    // Alas con detalle
    ctx.fillStyle = '#e4ecfa';
    ctx.fillRect(-2, -9, 5, 18);
    ctx.fillStyle = '#c5d3eb';
    ctx.fillRect(-2, 4, 5, 5);
    // Cola
    ctx.fillStyle = '#d93848';
    ctx.fillRect(-11, -6, 4, 4);
    ctx.fillStyle = '#ff6b78';
    ctx.fillRect(-10, -6, 2, 2);
    // Franja lateral y cabina
    ctx.fillStyle = '#d93848';
    ctx.fillRect(-8, 0, 14, 1);
    ctx.fillStyle = '#7cd7ff';
    ctx.fillRect(6, -2, 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7, -2, 2, 1);
    ctx.restore();
  }

  return {
    U,
    CONTORNO,
    registrarFichas,
    obtenerFicha,
    dibujarPersonaje,
    dibujarRetrato,
    dibujarIndicadorNpc,
    dibujarEtiquetaCercano,
    dibujarRegaloEnManos,
    dibujarAvion
  };
})();