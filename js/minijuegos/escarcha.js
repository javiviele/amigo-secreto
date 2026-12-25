window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const Minijuegos = window.JuegoNavidad.Minijuegos;
  const AudioMod = window.JuegoNavidad.Audio;

  const FILAS_BANDAS = [
    { etiqueta: 'PISTA 1', texto: '1. DANZA' },
    { etiqueta: 'PISTA 2', texto: '2. TIKTOKER' },
    { etiqueta: 'PISTA 3', texto: '3. NO LE GUSTAN LAS VAINITAS' }
  ];

  const COLS = 20;
  const ROWS = 3;
  const TOTAL_CELDAS = COLS * ROWS;
  const UMBRAL_REVELAR = 0.70;

  let estado = null;

  function crearCeldasEscarcha() {
    const celdas = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        celdas.push({
          activa: true,
          tono: (r * 7 + c * 13) % 4,
          brillo: (r + c) % 5 === 0
        });
      }
    }
    return celdas;
  }

  // Tarjeta flotante compacta en la parte superior para dejar visibles a los personajes debajo
  function calcularLayout(viewW) {
    const cardW = Math.min(viewW - 28, 282);
    const cardH = 144;
    const cardX = Math.round((viewW - cardW) * 0.5);
    const cardY = 12;

    const padX = 12;
    const bandaX = cardX + padX;
    const bandaW = cardW - padX * 2;
    const bandaH = 28;
    const gapY = 5;
    const inicioY = cardY + 25;

    const bandas = FILAS_BANDAS.map((_, idx) => ({
      x: bandaX,
      y: inicioY + idx * (bandaH + gapY),
      w: bandaW,
      h: bandaH
    }));

    return { cardX, cardY, cardW, cardH, bandas };
  }

  function crearParticulasHielo(x, y, cantidad, doradas) {
    if (!estado) return;
    for (let i = 0; i < cantidad; i++) {
      const ang = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
      const vel = 24 + Math.random() * 68;
      estado.particulas.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel - 10,
        grav: 200,
        vida: 0.32 + Math.random() * 0.30,
        maxVida: 0.62,
        tam: Math.random() > 0.45 ? 3 : 2,
        color: doradas
          ? (Math.random() > 0.5 ? '#ffd670' : '#ffffff')
          : (Math.random() > 0.4 ? '#c9f2ff' : '#ffffff')
      });
    }
  }

  function crearPopup(texto, x, y, color) {
    if (!estado) return;
    estado.popups.push({
      texto,
      x,
      y,
      color: color || '#ffd670',
      vida: 0.9,
      maxVida: 0.9
    });
  }

  function sonarRaspado() {
    if (!estado || estado.cooldownSonido > 0) return;
    estado.cooldownSonido = 0.08;
    AudioMod.reproducirEfecto('paso', true);
  }

  function contarRaspado(idxBanda) {
    const celdas = estado.bandas[idxBanda].celdas;
    let raspadas = 0;
    for (let i = 0; i < celdas.length; i++) {
      if (!celdas[i].activa) raspadas++;
    }
    return raspadas / TOTAL_CELDAS;
  }

  function revelarBanda(idxBanda, rectBanda) {
    const b = estado.bandas[idxBanda];
    if (b.revelada) return;
    b.revelada = true;
    b.flash = 0.48;
    b.barrido = 1.0;
    b.celdas.forEach((c) => { c.activa = false; });

    estado.shakeTimer = 0.14;
    estado.pausaTransicion = idxBanda < 2 ? 0.38 : 0.40;
    AudioMod.efectoPista();

    if (rectBanda) {
      for (let i = 0; i < 4; i++) {
        crearParticulasHielo(
          rectBanda.x + rectBanda.w * ((i + 0.5) / 4),
          rectBanda.y + rectBanda.h * 0.5,
          7,
          true
        );
      }
      const textoPop = idxBanda < 2
        ? ('✨ ¡' + FILAS_BANDAS[idxBanda].etiqueta + '!')
        : '🎁 ¡ETIQUETA LISTA!';
      crearPopup(
        textoPop,
        rectBanda.x + rectBanda.w * 0.5,
        rectBanda.y + 4,
        idxBanda === 2 ? '#5ce1b8' : '#ffd670'
      );
    }

    if (idxBanda < 2) {
      estado.bandaActiva = idxBanda + 1;
    } else {
      estado.bandaActiva = 3;
      estado.listoParaCerrar = true;
      // Pausa breve para leer la 3ra pista antes de volver automáticamente a la conversación normal
      estado.timerCierre = 1.35;
    }
  }

  function rasparEnPunto(px, py, viewW) {
    if (!estado || estado.pausaTransicion > 0 || estado.listoParaCerrar) return;
    const idx = estado.bandaActiva;
    if (idx < 0 || idx >= estado.bandas.length) return;

    const layout = calcularLayout(viewW);
    const rect = layout.bandas[idx];

    if (
      px < rect.x - 10 || px > rect.x + rect.w + 10 ||
      py < rect.y - 10 || py > rect.y + rect.h + 10
    ) {
      return;
    }

    estado.haTocado = true;
    const cellW = rect.w / COLS;
    const cellH = rect.h / ROWS;
    const radio = 14;
    const celdas = estado.bandas[idx].celdas;
    let borradas = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const celda = celdas[r * COLS + c];
        if (!celda.activa) continue;
        const cx = rect.x + (c + 0.5) * cellW;
        const cy = rect.y + (r + 0.5) * cellH;
        const dx = cx - px;
        const dy = cy - py;
        if (dx * dx + dy * dy <= radio * radio) {
          celda.activa = false;
          borradas++;
        }
      }
    }

    if (borradas > 0) {
      estado.shakeTimer = Math.max(estado.shakeTimer, 0.05);
      sonarRaspado();
      crearParticulasHielo(px, py, Math.min(7, 2 + borradas), false);
      if (contarRaspado(idx) >= UMBRAL_REVELAR) {
        revelarBanda(idx, rect);
      }
    }
  }

  function rasparPorBoton() {
    if (!estado || estado.pausaTransicion > 0) return;

    if (estado.listoParaCerrar) {
      completarMinijuego();
      return;
    }

    const idx = estado.bandaActiva;
    if (idx < 0 || idx >= estado.bandas.length) return;

    estado.haTocado = true;
    const celdas = estado.bandas[idx].celdas;
    let borradas = 0;
    const objetivoPorToque = 15;

    for (let c = 0; c < COLS && borradas < objetivoPorToque; c++) {
      for (let r = 0; r < ROWS && borradas < objetivoPorToque; r++) {
        const celda = celdas[r * COLS + c];
        if (celda.activa) {
          celda.activa = false;
          borradas++;
        }
      }
    }

    const layout = calcularLayout(estado.ultimoViewW);
    const rect = layout.bandas[idx];
    const progreso = contarRaspado(idx);

    if (borradas > 0) {
      estado.shakeTimer = Math.max(estado.shakeTimer, 0.06);
      sonarRaspado();
      const fx = rect.x + Math.min(rect.w - 8, Math.max(8, rect.w * progreso));
      const fy = rect.y + rect.h * 0.5;
      crearParticulasHielo(fx, fy, 9, false);
    }

    if (progreso >= UMBRAL_REVELAR) {
      revelarBanda(idx, rect);
    }
  }

  function completarMinijuego() {
    if (!estado || estado.completado) return;
    estado.completado = true;
    const cb = estado.onCompletar;
    Minijuegos.detener();
    if (typeof cb === 'function') {
      cb();
    }
  }

  const modulo = {
    iniciar(opts) {
      const cfg = opts || {};
      estado = {
        onCompletar: cfg.onCompletar || null,
        completado: false,
        bandaActiva: 0,
        listoParaCerrar: false,
        timerCierre: 0,
        pausaTransicion: 0,
        shakeTimer: 0,
        haTocado: false,
        cooldownSonido: 0,
        ultimoToque: null,
        ultimoViewW: 480,
        particulas: [],
        popups: [],
        bandas: FILAS_BANDAS.map(() => ({
          celdas: crearCeldasEscarcha(),
          revelada: false,
          flash: 0,
          barrido: 0
        }))
      };
    },

    detener() {
      estado = null;
    },

    actualizar(dt) {
      if (!estado) return;
      if (estado.cooldownSonido > 0) {
        estado.cooldownSonido = Math.max(0, estado.cooldownSonido - dt);
      }
      if (estado.pausaTransicion > 0) {
        estado.pausaTransicion = Math.max(0, estado.pausaTransicion - dt);
      }
      if (estado.shakeTimer > 0) {
        estado.shakeTimer = Math.max(0, estado.shakeTimer - dt);
      }

      if (estado.listoParaCerrar && estado.timerCierre > 0) {
        estado.timerCierre -= dt;
        if (estado.timerCierre <= 0) {
          completarMinijuego();
          return;
        }
      }

      estado.bandas.forEach((b) => {
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
        if (b.barrido > 0) b.barrido = Math.max(0, b.barrido - dt * 1.9);
      });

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

      for (let i = estado.popups.length - 1; i >= 0; i--) {
        const pop = estado.popups[i];
        pop.vida -= dt;
        pop.y -= 18 * dt;
        if (pop.vida <= 0) {
          estado.popups.splice(i, 1);
        }
      }
    },

    toque(x, y, viewW) {
      if (!estado) return;
      estado.ultimoViewW = viewW;

      if (estado.listoParaCerrar && estado.pausaTransicion <= 0) {
        completarMinijuego();
        return;
      }

      estado.ultimoToque = { x, y };
      rasparEnPunto(x, y, viewW);
    },

    arrastre(x, y, viewW) {
      if (!estado || estado.listoParaCerrar) return;
      estado.ultimoViewW = viewW;

      if (estado.ultimoToque) {
        const dx = x - estado.ultimoToque.x;
        const dy = y - estado.ultimoToque.y;
        const dist = Math.hypot(dx, dy);
        const pasos = Math.max(1, Math.ceil(dist / 7));
        for (let i = 1; i <= pasos; i++) {
          const t = i / pasos;
          rasparEnPunto(
            estado.ultimoToque.x + dx * t,
            estado.ultimoToque.y + dy * t,
            viewW
          );
        }
      } else {
        rasparEnPunto(x, y, viewW);
      }
      estado.ultimoToque = { x, y };
    },

    soltar() {
      if (estado) estado.ultimoToque = null;
    },

    accion() {
      rasparPorBoton();
    },

    mover() {},

    obtenerEstadoBoton() {
      if (!estado) return { visible: false };
      if (estado.listoParaCerrar) {
        return {
          visible: true,
          destacado: true,
          etiqueta: '✓ CONTINUAR'
        };
      }
      return {
        visible: true,
        destacado: true,
        etiqueta: '❄️ RASPAR'
      };
    },

    dibujar(ctx, viewW, viewH, tiempo) {
      if (!estado) return;
      estado.ultimoViewW = viewW;

      const layout = calcularLayout(viewW);
      const { cardX, cardY, cardW, cardH, bandas } = layout;

      ctx.save();

      // Micro-vibración táctil de 1px al raspar o revelar
      if (estado.shakeTimer > 0) {
        ctx.translate(
          Math.round((Math.random() - 0.5) * 2.2),
          Math.round((Math.random() - 0.5) * 2.2)
        );
      }

      // Cordón dorado decorativo saliendo del ojillo hacia arriba
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cardX + 16, cardY + 13);
      ctx.quadraticCurveTo(cardX + 2, cardY + 2, cardX + 8, 0);
      ctx.stroke();
      ctx.strokeStyle = '#b88937';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cardX + 17, cardY + 13);
      ctx.quadraticCurveTo(cardX + 4, cardY + 2, cardX + 10, 0);
      ctx.stroke();

      // Sombra suave flotante sobre el escenario (sin tapar a los personajes debajo)
      ctx.fillStyle = 'rgba(5, 8, 22, 0.54)';
      ctx.fillRect(cardX + 4, cardY + 4, cardW, cardH);

      // Marco rojo y dorado de la etiqueta navideña
      ctx.fillStyle = '#b82535';
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 2;
      ctx.strokeRect(cardX + 1, cardY + 1, cardW - 2, cardH - 2);

      // Interior papel crema
      ctx.fillStyle = '#f8eed6';
      ctx.fillRect(cardX + 5, cardY + 5, cardW - 10, cardH - 10);
      ctx.strokeStyle = '#d9be92';
      ctx.lineWidth = 1;
      ctx.strokeRect(cardX + 7.5, cardY + 7.5, cardW - 15, cardH - 15);

      // Esquinas decorativas doradas dentro del marco
      ctx.fillStyle = '#d4a348';
      ctx.fillRect(cardX + 8, cardY + 8, 3, 3);
      ctx.fillRect(cardX + cardW - 11, cardY + 8, 3, 3);
      ctx.fillRect(cardX + 8, cardY + cardH - 11, 3, 3);
      ctx.fillRect(cardX + cardW - 11, cardY + cardH - 11, 3, 3);

      // Ojillo metálico decorativo arriba a la izquierda
      ctx.fillStyle = '#b88937';
      ctx.beginPath();
      ctx.arc(cardX + 16, cardY + 14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe599';
      ctx.fillRect(cardX + 14, cardY + 11, 2, 1);
      ctx.fillStyle = '#182040';
      ctx.beginPath();
      ctx.arc(cardX + 16, cardY + 14, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Título breve de la etiqueta
      ctx.fillStyle = '#7a2230';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('❄️ ETIQUETA CONGELADA • RASPA EL HIELO', viewW * 0.5 + 5, cardY + 17);

      const tonosHielo = ['#bcebff', '#9ad9fa', '#d8f6ff', '#84c9f2'];

      bandas.forEach((rect, idx) => {
        const b = estado.bandas[idx];
        const info = FILAS_BANDAS[idx];
        const esActiva = idx === estado.bandaActiva && !estado.listoParaCerrar;
        const estaBloqueada = idx > estado.bandaActiva && !b.revelada;

        // Fondo del renglón
        ctx.fillStyle = b.revelada ? '#fff8e6' : '#e8dcc0';
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

        // Texto de la pista descubierta
        ctx.fillStyle = idx === 2 ? '#a61c2e' : '#1e2747';
        ctx.font = (idx === 2 && viewW <= 330) ? 'bold 8.5px monospace' : 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(info.texto, rect.x + rect.w * 0.5, rect.y + 18);

        // Escarcha pixel art encima
        if (!b.revelada) {
          const cellW = rect.w / COLS;
          const cellH = rect.h / ROWS;

          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              const celda = b.celdas[r * COLS + c];
              if (!celda.activa) continue;
              const cx = Math.floor(rect.x + c * cellW);
              const cy = Math.floor(rect.y + r * cellH);
              const cw = Math.ceil(cellW) + 1;
              const ch = Math.ceil(cellH) + 1;

              ctx.fillStyle = estaBloqueada
                ? (celda.tono % 2 === 0 ? '#5c7c9e' : '#4d6b8c')
                : tonosHielo[celda.tono];
              ctx.fillRect(cx, cy, cw, ch);

              // Destellos de cristal de 4 puntas en las celdas activas
              if (!estaBloqueada && celda.brillo && Math.sin(tiempo * 4.5 + c * 1.3 + r) > 0.15) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx + 3, cy + 2, 1, 5);
                ctx.fillRect(cx + 1, cy + 4, 5, 1);
              }
            }
          }

          if (estaBloqueada) {
            ctx.fillStyle = 'rgba(220, 240, 255, 0.85)';
            ctx.font = 'bold 7.5px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('❄️ ' + info.etiqueta, rect.x + rect.w * 0.5, rect.y + 17);
          } else if (esActiva) {
            const progreso = contarRaspado(idx);
            const pct = Math.round(progreso * 100);
            if (pct < 18) {
              ctx.fillStyle = '#183d61';
              ctx.font = 'bold 7.5px monospace';
              ctx.textAlign = 'center';
              ctx.fillText('✦ FROTA AQUÍ (' + info.etiqueta + ') ✦', rect.x + rect.w * 0.5, rect.y + 17);
            }
            // Mini barra de progreso en el borde inferior de la banda activa
            const ratioObjetivo = Math.min(1, progreso / UMBRAL_REVELAR);
            ctx.fillStyle = 'rgba(18, 36, 68, 0.45)';
            ctx.fillRect(rect.x, rect.y + rect.h - 3, rect.w, 3);
            ctx.fillStyle = ratioObjetivo > 0.7 ? '#5ce1b8' : '#ffd670';
            ctx.fillRect(rect.x, rect.y + rect.h - 3, Math.round(rect.w * ratioObjetivo), 3);
          }
        } else {
          // Barrido brillante diagonal al revelar la pista
          if (b.barrido > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(rect.x, rect.y, rect.w, rect.h);
            ctx.clip();
            const bx = rect.x - 28 + (1 - b.barrido) * (rect.w + 56);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.beginPath();
            ctx.moveTo(bx, rect.y);
            ctx.lineTo(bx + 18, rect.y);
            ctx.lineTo(bx + 4, rect.y + rect.h);
            ctx.lineTo(bx - 14, rect.y + rect.h);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          ctx.fillStyle = '#248f68';
          ctx.fillRect(rect.x + rect.w - 15, rect.y + 7, 12, 13);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('✓', rect.x + rect.w - 9, rect.y + 17);
        }

        if (b.flash > 0) {
          ctx.fillStyle = `rgba(255, 224, 128, ${Math.min(0.7, b.flash * 1.6)})`;
          ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
        }

        if (esActiva) {
          const pulso = Math.sin(tiempo * 7) > 0;
          ctx.strokeStyle = pulso ? '#ffd670' : '#ff6b78';
          ctx.lineWidth = 2;
          ctx.strokeRect(rect.x - 0.5, rect.y - 0.5, rect.w + 1, rect.h + 1);

          if (idx === 0 && !estado.haTocado) {
            const gx = rect.x + rect.w * 0.5 + Math.sin(tiempo * 5) * (rect.w * 0.28);
            const gy = rect.y + rect.h * 0.52;
            ctx.fillStyle = 'rgba(20, 26, 54, 0.85)';
            ctx.fillRect(Math.round(gx - 7), Math.round(gy - 6), 14, 12);
            ctx.strokeStyle = '#ffd670';
            ctx.lineWidth = 1;
            ctx.strokeRect(Math.round(gx - 6.5), Math.round(gy - 5.5), 13, 11);
            ctx.fillStyle = '#ffd670';
            ctx.font = 'bold 8px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('❄', Math.round(gx), Math.round(gy + 3));
          }
        } else {
          ctx.strokeStyle = b.revelada ? '#d4a348' : '#7a98b8';
          ctx.lineWidth = 1;
          ctx.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w - 1, rect.h - 1);
        }
      });

      // Indicador discreto inferior dentro de la misma etiqueta
      const reveladas = estado.bandas.filter((b) => b.revelada).length;
      ctx.fillStyle = reveladas === 3 ? '#248f68' : '#6e4c3a';
      ctx.font = 'bold 7.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        reveladas < 3
          ? ('Frota con el dedo o pulsa RASPAR (' + reveladas + '/3)')
          : '✓ ¡ETIQUETA DESCUBIERTA!',
        viewW * 0.5,
        cardY + cardH - 11
      );

      // Pincel brillante activo bajo el dedo/cursor al raspar
      if (estado.ultimoToque && !estado.listoParaCerrar) {
        const tx = Math.round(estado.ultimoToque.x);
        const ty = Math.round(estado.ultimoToque.y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(tx, ty, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffd670';
        ctx.fillRect(tx - 1, ty - 4, 2, 8);
        ctx.fillRect(tx - 4, ty - 1, 8, 2);
      }

      // Partículas de hielo raspado
      estado.particulas.forEach((p) => {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / p.maxVida));
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.tam, p.tam);
      });
      ctx.globalAlpha = 1;

      // Popups celebratorios al revelar cada pista
      estado.popups.forEach((pop) => {
        const a = Math.max(0, Math.min(1, pop.vida / pop.maxVida));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#121421';
        ctx.fillText(pop.texto, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.texto, Math.round(pop.x), Math.round(pop.y));
        ctx.restore();
      });

      ctx.restore();
    }
  };

  Minijuegos.registrar('escarcha', modulo);
})();
