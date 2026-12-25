window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const AudioMod = window.JuegoNavidad.Audio;
  const Minijuegos = window.JuegoNavidad.Minijuegos;

  // Niveles progresivos del tensiómetro (4 aciertos -> 120/80 ESTABLE)
  const NIVELES_TENSION = [
    { texto: '190/120', etiqueta: 'ESTRÉS NAVIDEÑO', color: '#ff5964', vel: 1.55, anchoZona: 0.28 },
    { texto: '170/105', etiqueta: 'TENSIÓN MUY ALTA', color: '#ff8a4c', vel: 1.75, anchoZona: 0.25 },
    { texto: '150/95',  etiqueta: 'BAJANDO UN POCO', color: '#ffd670', vel: 1.95, anchoZona: 0.22 },
    { texto: '135/85',  etiqueta: 'CASI ESTABLE...', color: '#9be870', vel: 2.15, anchoZona: 0.20 },
    { texto: '120/80',  etiqueta: '¡ESTABLE! ✓',     color: '#5ce1b8', vel: 0,    anchoZona: 0.26 }
  ];

  const FRASES_ERROR_VIVI = [
    'Vivi: "Respira hondo, Javier."',
    'Vivi: "Quieto el brazo, Javier."',
    'Vivi: "No te me pongas tenso, Javier."'
  ];

  const FRASES_OK_VIVI = [
    'Vivi: "¡Bien! Sigue respirando suave..."',
    'Vivi: "Ya va bajando, aguanta ahí..."',
    'Vivi: "¡Un toque más y listo!"',
    'Vivi: "¡120/80! Listo, sobreviviste."'
  ];

  let datos = null;
  let onCompletarCb = null;

  function iniciar(opts) {
    onCompletarCb = (opts && opts.onCompletar) || null;
    datos = {
      paso: 0,
      aguja: 0.12,
      dirAguja: 1,
      estelaAguja: [],
      mensaje: 'Toca la pantalla o MEDIR en la ZONA VERDE',
      colorMensaje: '#dce2fa',
      flashTipo: null, // 'ok' | 'err'
      flashTimer: 0,
      popTexto: null,
      popColor: '#5ce1b8',
      popTimer: 0,
      popEscalaLcd: 0,
      errorIdx: 0,
      completado: false,
      timerFin: 0,
      pulsoCorazon: 0,
      particulas: []
    };
  }

  function detener() {
    datos = null;
    onCompletarCb = null;
  }

  function emitirChispas(xNorm, yRel, col1, col2, cant) {
    if (!datos) return;
    for (let i = 0; i < (cant || 14); i++) {
      const ang = -Math.PI * 0.1 - Math.random() * Math.PI * 0.8;
      const vel = 30 + Math.random() * 85;
      datos.particulas.push({
        xNorm,
        dx: 0,
        dy: yRel,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel - 15,
        grav: 180,
        vida: 0.4 + Math.random() * 0.3,
        maxVida: 0.7,
        tam: Math.random() > 0.45 ? 3 : 2,
        color: Math.random() > 0.5 ? col1 : col2
      });
    }
  }

  function accion() {
    if (!datos || datos.completado) return;

    const nivel = NIVELES_TENSION[datos.paso];
    const centro = 0.5;
    const mitad = nivel.anchoZona * 0.5;
    const distCentro = Math.abs(datos.aguja - centro);
    const enZonaVerde = distCentro <= mitad;
    const esPerfecto = distCentro <= mitad * 0.34;

    if (enZonaVerde) {
      datos.paso++;
      datos.flashTipo = 'ok';
      datos.flashTimer = 0.38;
      datos.popEscalaLcd = 1;
      datos.popTexto = esPerfecto ? '★ ¡PERFECTO! ★' : '✓ ¡BIEN!';
      datos.popColor = esPerfecto ? '#ffd670' : '#5ce1b8';
      datos.popTimer = 0.75;
      datos.mensaje = FRASES_OK_VIVI[Math.min(datos.paso - 1, FRASES_OK_VIVI.length - 1)];
      datos.colorMensaje = '#6ce0b1';

      emitirChispas(datos.aguja, 0, esPerfecto ? '#ffd670' : '#5ce1b8', '#ffffff', esPerfecto ? 22 : 14);

      if (datos.paso >= NIVELES_TENSION.length - 1) {
        datos.completado = true;
        datos.aguja = 0.5;
        datos.timerFin = 1.35;
        datos.popTexto = '✨ ¡120/80 ESTABLE! ✨';
        datos.popColor = '#5ce1b8';
        datos.popTimer = 1.2;
        emitirChispas(0.5, -24, '#5ce1b8', '#ffd670', 28);
        AudioMod.efectoTensionEstable();
      } else {
        AudioMod.efectoTensionOk();
      }
    } else {
      datos.flashTipo = 'err';
      datos.flashTimer = 0.38;
      datos.popTexto = '✖ ¡MUY TENSO!';
      datos.popColor = '#ff5964';
      datos.popTimer = 0.65;
      datos.mensaje = FRASES_ERROR_VIVI[datos.errorIdx % FRASES_ERROR_VIVI.length];
      datos.errorIdx++;
      datos.colorMensaje = '#ff8a8a';
      emitirChispas(datos.aguja, 0, '#ff5964', '#ff9f43', 10);
      AudioMod.efectoTensionError();
    }
  }

  function actualizar(dt) {
    if (!datos) return;

    datos.pulsoCorazon += dt * (datos.completado ? 4.5 : 8.5 - datos.paso * 0.9);
    if (datos.flashTimer > 0) datos.flashTimer = Math.max(0, datos.flashTimer - dt);
    if (datos.popTimer > 0) datos.popTimer = Math.max(0, datos.popTimer - dt);
    if (datos.popEscalaLcd > 0) datos.popEscalaLcd = Math.max(0, datos.popEscalaLcd - dt * 4);

    for (let i = datos.particulas.length - 1; i >= 0; i--) {
      const p = datos.particulas[i];
      p.vida -= dt;
      if (p.vida <= 0) {
        datos.particulas.splice(i, 1);
        continue;
      }
      p.vy += p.grav * dt;
      p.dx += p.vx * dt;
      p.dy += p.vy * dt;
    }

    if (datos.completado) {
      datos.timerFin -= dt;
      if (datos.timerFin <= 0) {
        const cb = onCompletarCb;
        Minijuegos.detener();
        if (cb) cb();
      }
      return;
    }

    const nivel = NIVELES_TENSION[datos.paso];
    datos.estelaAguja.unshift(datos.aguja);
    if (datos.estelaAguja.length > 5) datos.estelaAguja.pop();

    datos.aguja += datos.dirAguja * nivel.vel * dt;
    if (datos.aguja >= 0.97) {
      datos.aguja = 0.97;
      datos.dirAguja = -1;
    } else if (datos.aguja <= 0.03) {
      datos.aguja = 0.03;
      datos.dirAguja = 1;
    }
  }

  function dibujar(ctx, viewW, viewH, tiempo) {
    if (!datos) return;

    // Fondo oscurecido sobre la Plaza Montalbán
    ctx.fillStyle = 'rgba(7, 10, 22, 0.80)';
    ctx.fillRect(0, 0, viewW, viewH);

    const nivel = NIVELES_TENSION[datos.paso];
    const cardW = Math.min(viewW - 22, 344);
    const cardH = 220;
    const cx = Math.round((viewW - cardW) * 0.5);
    const cy = Math.round((viewH - cardH) * 0.5);

    const shakeX = (datos.flashTipo === 'err' && datos.flashTimer > 0.14)
      ? Math.round(Math.sin(tiempo * 75) * 3)
      : 0;

    ctx.save();
    ctx.translate(shakeX, 0);

    // Sombra exterior y carcasa pixel art del tensiómetro digital
    ctx.fillStyle = 'rgba(3, 5, 14, 0.72)';
    ctx.fillRect(cx + 3, cy + 5, cardW + 4, cardH + 4);
    ctx.fillStyle = '#0f152b';
    ctx.fillRect(cx - 3, cy - 3, cardW + 6, cardH + 6);
    ctx.fillStyle = '#1b2447';
    ctx.fillRect(cx, cy, cardW, cardH);
    // Bisel superior de luz
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(cx + 2, cy + 2, cardW - 4, 3);

    let colorBorde = '#5b6db8';
    if (datos.flashTimer > 0 && datos.flashTipo === 'ok') colorBorde = '#5ce1b8';
    if (datos.flashTimer > 0 && datos.flashTipo === 'err') colorBorde = '#ff5964';
    if (datos.completado) colorBorde = '#5ce1b8';

    ctx.strokeStyle = colorBorde;
    ctx.lineWidth = 3;
    ctx.strokeRect(cx + 1.5, cy + 1.5, cardW - 3, cardH - 3);

    // Encabezado del monitor + LED de estado
    ctx.fillStyle = '#121833';
    ctx.fillRect(cx + 8, cy + 8, cardW - 16, 22);
    const ledEncendido = datos.completado || Math.sin(datos.pulsoCorazon) > 0.2;
    ctx.fillStyle = datos.completado ? '#5ce1b8' : (ledEncendido ? nivel.color : '#332436');
    ctx.fillRect(cx + 15, cy + 16, 6, 6);
    if (ledEncendido) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx + 16, cy + 17, 2, 2);
    }
    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🩺 TENSIÓMETRO DE VIVI', cx + cardW * 0.5 + 4, cy + 22);

    // Pantalla LCD médica con scanlines sutiles
    const lcdX = cx + 14;
    const lcdY = cy + 36;
    const lcdW = cardW - 28;
    const lcdH = 68;
    ctx.fillStyle = '#091520';
    ctx.fillRect(lcdX, lcdY, lcdW, lcdH);
    ctx.fillStyle = 'rgba(92, 225, 184, 0.04)';
    for (let sy = lcdY + 2; sy < lcdY + lcdH - 2; sy += 4) {
      ctx.fillRect(lcdX + 2, sy, lcdW - 4, 1);
    }
    ctx.strokeStyle = '#2d4b63';
    ctx.lineWidth = 2;
    ctx.strokeRect(lcdX + 1, lcdY + 1, lcdW - 2, lcdH - 2);

    // Onda ECG animada con punto luminoso de barrido
    ctx.strokeStyle = 'rgba(92, 225, 184, 0.30)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const barridoX = Math.floor((tiempo * 95) % (lcdW - 14));
    let puntoEcgY = lcdY + 38;
    for (let x = 0; x < lcdW - 12; x += 4) {
      const f = (x * 0.08 + datos.pulsoCorazon) % (Math.PI * 2);
      const pico = (f > 2.6 && f < 3.2) ? -12 : (f >= 3.2 && f < 3.6 ? 6 : 0);
      const py = lcdY + 38 + pico;
      if (Math.abs(x - barridoX) <= 3) puntoEcgY = py;
      if (x === 0) ctx.moveTo(lcdX + 6 + x, py);
      else ctx.lineTo(lcdX + 6 + x, py);
    }
    ctx.stroke();
    ctx.fillStyle = '#9effde';
    ctx.fillRect(lcdX + 5 + barridoX, Math.round(puntoEcgY) - 1, 3, 3);

    // Lectura numérica grande con ligero pop al mejorar
    const latido = Math.sin(datos.pulsoCorazon) > 0.65 ? 1 : 0;
    const popY = Math.round(datos.popEscalaLcd * -3);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(nivel.texto, cx + cardW * 0.5 + 1, lcdY + 37 + popY);
    ctx.fillStyle = nivel.color;
    ctx.fillText(nivel.texto, cx + cardW * 0.5, lcdY + 36 + popY);

    // Corazoncito latiendo al lado
    ctx.fillStyle = datos.completado ? '#5ce1b8' : '#ff5964';
    ctx.font = latido ? 'bold 14px monospace' : 'bold 12px monospace';
    ctx.fillText(latido ? '♥' : '♡', lcdX + lcdW - 18, lcdY + 23);

    // Estado médico (ESTRÉS NAVIDEÑO -> ESTABLE)
    ctx.fillStyle = nivel.color;
    ctx.font = 'bold 10px monospace';
    ctx.fillText(nivel.etiqueta, cx + cardW * 0.5, lcdY + 56);

    // Barra de calibración con ZONA VERDE + centro dorado PERFECTO
    const barX = cx + 18;
    const barY = cy + 116;
    const barW = cardW - 36;
    const barH = 26;

    ctx.fillStyle = '#0d1226';
    ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);
    ctx.fillStyle = '#381e2c';
    ctx.fillRect(barX, barY, barW, barH);

    // Zona amarilla alrededor, Zona verde y franja central dorada
    const zVerdeW = Math.round(barW * nivel.anchoZona);
    const zVerdeX = Math.round(barX + (barW - zVerdeW) * 0.5);
    ctx.fillStyle = '#735a24';
    ctx.fillRect(zVerdeX - 10, barY, zVerdeW + 20, barH);
    ctx.fillStyle = '#249e6b';
    ctx.fillRect(zVerdeX, barY, zVerdeW, barH);
    ctx.fillStyle = '#5ce1b8';
    ctx.fillRect(zVerdeX, barY, zVerdeW, 3);

    // Centro perfecto sutil
    const perfW = Math.max(8, Math.round(zVerdeW * 0.34));
    const perfX = Math.round(barX + (barW - perfW) * 0.5);
    ctx.fillStyle = 'rgba(255, 232, 138, 0.32)';
    ctx.fillRect(perfX, barY, perfW, barH);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(Math.round(barX + barW * 0.5) - 1, barY, 2, barH);

    // Estela de movimiento de la aguja
    if (!datos.completado) {
      datos.estelaAguja.forEach((pos, idx) => {
        const tx = Math.round(barX + pos * barW);
        ctx.fillStyle = `rgba(255, 214, 112, ${0.28 - idx * 0.05})`;
        ctx.fillRect(tx - 2, barY, 4, barH);
      });
    }

    // Aguja móvil
    const agujaX = Math.round(barX + datos.aguja * barW);
    const enVerdeAhora = Math.abs(datos.aguja - 0.5) <= nivel.anchoZona * 0.5;
    ctx.fillStyle = enVerdeAhora ? '#9effde' : '#ffffff';
    ctx.fillRect(agujaX - 3, barY - 5, 6, barH + 10);
    ctx.fillStyle = enVerdeAhora ? '#5ce1b8' : '#ffd670';
    ctx.fillRect(agujaX - 1, barY - 3, 2, barH + 6);

    // Pop-up flotante de resultado (!PERFECTO! / !BIEN! / !MUY TENSO!)
    if (datos.popTimer > 0 && datos.popTexto) {
      const pUp = (0.75 - Math.min(0.75, datos.popTimer)) * 18;
      ctx.save();
      ctx.globalAlpha = Math.min(1, datos.popTimer * 2.5);
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090c1a';
      ctx.fillText(datos.popTexto, cx + cardW * 0.5 + 1, barY - 9 - Math.round(pUp));
      ctx.fillStyle = datos.popColor;
      ctx.fillText(datos.popTexto, cx + cardW * 0.5, barY - 10 - Math.round(pUp));
      ctx.restore();
    }

    // Progreso de 4 bolitas
    const totalPasos = NIVELES_TENSION.length - 1;
    const esp = 20;
    const startDots = cx + cardW * 0.5 - ((totalPasos - 1) * esp) * 0.5;
    for (let i = 0; i < totalPasos; i++) {
      const dx = Math.round(startDots + i * esp);
      const dy = cy + 160;
      const lleno = i < datos.paso;
      ctx.fillStyle = lleno ? '#5ce1b8' : '#263054';
      ctx.fillRect(dx - 5, dy - 5, 10, 10);
      if (lleno) {
        ctx.fillStyle = '#baffea';
        ctx.fillRect(dx - 3, dy - 3, 4, 2);
      }
      ctx.strokeStyle = lleno ? '#fff0a8' : '#7b8cc4';
      ctx.lineWidth = 1;
      ctx.strokeRect(dx - 5.5, dy - 5.5, 11, 11);
    }

    // Mensaje de Vivi / instrucción
    ctx.fillStyle = datos.colorMensaje;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(datos.mensaje, cx + cardW * 0.5, cy + 185);

    // Ayuda táctil rápida
    if (!datos.completado) {
      const parp = Math.sin(tiempo * 6) > -0.2;
      ctx.fillStyle = parp ? '#ffd670' : '#9fb0eb';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('[ TOCA AQUÍ O PULSA MEDIR ]', cx + cardW * 0.5, cy + 205);
    }

    // Partículas de acierto / error
    datos.particulas.forEach((p) => {
      const px = Math.round(barX + p.xNorm * barW + p.dx);
      const py = Math.round(barY + barH * 0.5 + p.dy);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.vida / p.maxVida));
      ctx.fillStyle = p.color;
      ctx.fillRect(px, py, p.tam, p.tam);
    });
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  Minijuegos.registrar('tensiometro', {
    iniciar,
    detener,
    accion,
    actualizar,
    dibujar
  });
})();
