window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const Escenas = window.JuegoNavidad.Escenas;
  const Sprites = window.JuegoNavidad.Sprites;
  const CONTORNO = Sprites.CONTORNO;

  // =========================================================
  // CORAL NAVIDEÑA INFANTIL (PLAZA MONTALBÁN, MÉRIDA)
  // =========================================================
  function dibujarCoralInfantil(ctx, x, sueloY, tiempo, cantando, asustada) {
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(Math.round(x - 42), Math.round(sueloY - 9), 84, 10);
    ctx.fillStyle = '#5c3828';
    ctx.fillRect(Math.round(x - 41), Math.round(sueloY - 8), 82, 8);
    ctx.fillStyle = '#7a4d38';
    ctx.fillRect(Math.round(x - 41), Math.round(sueloY - 8), 82, 2);
    ctx.fillStyle = '#c92a3e';
    ctx.fillRect(Math.round(x - 39), Math.round(sueloY - 5), 78, 2);

    const companeros = [
      { dx: -24, pelo: '#2b1d17', bufanda: '#d93848', piel: '#ecc0a3' },
      { dx: 0,   pelo: '#543828', bufanda: '#2d8a64', piel: '#f3cab0' },
      { dx: 24,  pelo: '#1f1817', bufanda: '#d93848', piel: '#dfb090' }
    ];

    companeros.forEach((c, idx) => {
      const temblorX = asustada ? (Math.sin(tiempo * 34 + idx * 2) > 0 ? 1 : -1) : 0;
      const cx = Math.round(x + c.dx + temblorX);
      const bob = asustada
        ? -2
        : (cantando ? Math.round(Math.sin(tiempo * 5 + idx * 1.4) * 1) : 0);
      const cy = Math.round(sueloY - 9 + bob);

      ctx.fillStyle = CONTORNO;
      ctx.fillRect(cx - 6, cy - 17, 12, 17);
      ctx.fillStyle = '#24325c';
      ctx.fillRect(cx - 5, cy - 16, 10, 15);
      ctx.fillStyle = c.bufanda;
      ctx.fillRect(cx - 5, cy - 16, 10, 3);

      const pyPart = asustada ? cy - 13 : cy - 11;
      ctx.fillStyle = '#fff5e0';
      ctx.fillRect(cx - 4, pyPart, 8, 5);
      ctx.fillStyle = '#c92a3e';
      ctx.fillRect(cx, pyPart, 1, 5);

      ctx.fillStyle = CONTORNO;
      ctx.fillRect(cx - 5, cy - 26, 10, 10);
      ctx.fillStyle = c.piel;
      ctx.fillRect(cx - 4, cy - 25, 8, 8);
      ctx.fillStyle = c.pelo;
      ctx.fillRect(cx - 5, cy - 26, 10, 3);

      if (asustada) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 3, cy - 23, 2, 3);
        ctx.fillRect(cx + 1, cy - 23, 2, 3);
        ctx.fillStyle = '#181822';
        ctx.fillRect(cx - 2, cy - 22, 1, 2);
        ctx.fillRect(cx + 1, cy - 22, 1, 2);
        ctx.fillStyle = '#8a2b38';
        ctx.fillRect(cx - 1, cy - 19, 2, 2);
      } else {
        ctx.fillStyle = '#181822';
        ctx.fillRect(cx - 2, cy - 22, 1, 2);
        ctx.fillRect(cx + 1, cy - 22, 1, 2);
        if (cantando && Math.sin(tiempo * 8 + idx) > -0.2) {
          ctx.fillStyle = '#8a2b38';
          ctx.fillRect(cx - 1, cy - 19, 2, 2);
        }
      }

      ctx.fillStyle = '#cf2738';
      ctx.fillRect(cx - 4, cy - 29, 8, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 5, cy - 27, 10, 1);

      if (cantando) {
        const ny = ((tiempo * 14 + idx * 7) % 16);
        const alpha = 1 - ny / 16;
        ctx.fillStyle = `rgba(255, 214, 112, ${alpha.toFixed(2)})`;
        ctx.fillRect(cx + 5, Math.round(cy - 28 - ny), 2, 2);
        ctx.fillRect(cx + 7, Math.round(cy - 31 - ny), 1, 4);
      }
    });

    if (asustada) {
      const salto = Math.round(Math.sin(tiempo * 12) * 1.5);
      const bx = Math.round(x - 10);
      const by = Math.round(sueloY - 56 + salto);
      ctx.fillStyle = '#14182e';
      ctx.fillRect(bx, by, 20, 13);
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, 19, 12);
      ctx.fillStyle = '#ffd670';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('?!', Math.round(x), by + 10);
    }
  }

  // =========================================================
  // PRIMER PLANO PIXEL ART: TELÉFONO DE CARTÓN Y FOAMI (CF)
  // =========================================================
  function dibujarTelefonoCf(ctx, viewW, tiempo) {
    const w = Math.min(viewW - 18, 282);
    const h = 148;
    const x = Math.round((viewW - w) * 0.5);
    const y = 7 + Math.round(Math.sin(tiempo * 3.2) * 1.2);

    ctx.save();

    // Sombra y tarjeta contenedora
    ctx.fillStyle = 'rgba(5, 8, 18, 0.62)';
    ctx.fillRect(x + 4, y + 4, w, h);

    const fondoGrad = ctx.createLinearGradient(x, y, x, y + h);
    fondoGrad.addColorStop(0, '#131d36');
    fondoGrad.addColorStop(1, '#0b1224');
    ctx.fillStyle = fondoGrad;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = '#5ce1b8';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.strokeStyle = 'rgba(255, 214, 112, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);

    // Destellos de fondo
    const halo = ctx.createRadialGradient(x + w * 0.5, y + 76, 8, x + w * 0.5, y + 76, 95);
    halo.addColorStop(0, 'rgba(92, 225, 184, 0.20)');
    halo.addColorStop(1, 'rgba(92, 225, 184, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x + 5, y + 5, w - 10, h - 10);

    // Título superior
    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('📱 TELÉFONO PRO MAX • CARTÓN Y FOAMI', x + w * 0.5, y + 18);

    // --- VISTA FRONTAL (IZQUIERDA) ---
    const fx = x + 36;
    const fy = y + 28;
    const pw = 66;
    const ph = 94;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(fx + 3, fy + 3, pw, ph);

    ctx.fillStyle = '#121421';
    ctx.fillRect(fx - 1, fy - 1, pw + 2, ph + 2);
    ctx.fillStyle = '#c89b63';
    ctx.fillRect(fx, fy, pw, ph);
    ctx.fillStyle = '#a87a45';
    ctx.fillRect(fx + pw - 5, fy, 5, ph);
    ctx.fillRect(fx, fy + ph - 4, pw, 4);

    ctx.fillStyle = 'rgba(110, 72, 34, 0.25)';
    for (let ly = fy + 4; ly < fy + ph - 4; ly += 6) {
      ctx.fillRect(fx + 2, ly, pw - 7, 1);
    }

    ctx.fillStyle = '#4ad1a7';
    ctx.fillRect(fx + 3, fy + 3, pw - 8, ph - 8);
    ctx.fillStyle = '#7bf0cb';
    ctx.fillRect(fx + 3, fy + 3, pw - 8, 2);

    const sx = fx + 7;
    const sy = fy + 9;
    const sw = pw - 16;
    const sh = ph - 24;
    ctx.fillStyle = '#1a2742';
    ctx.fillRect(sx, sy, sw, sh);

    ctx.fillStyle = '#5ce1b8';
    ctx.fillRect(sx + 3, sy + 7, 2, 3);
    ctx.fillRect(sx + 6, sy + 5, 2, 5);
    ctx.fillRect(sx + 9, sy + 3, 2, 7);
    ctx.fillRect(sx + 12, sy + 1, 2, 9);
    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('5G+', sx + 16, sy + 9);

    ctx.fillStyle = '#6ce0b1';
    ctx.fillRect(sx + sw - 12, sy + 3, 9, 5);
    ctx.fillRect(sx + sw - 3, sy + 4, 1, 3);

    const cxCar = sx + 10;
    const cyCar = sy + 36;
    ctx.fillStyle = '#e03445';
    ctx.fillRect(cxCar + 4, cyCar, 20, 6);
    ctx.fillRect(cxCar, cyCar + 5, 30, 7);
    ctx.fillStyle = '#7cd7ff';
    ctx.fillRect(cxCar + 8, cyCar + 1, 10, 4);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(cxCar + 27, cyCar + 7, 3, 2);
    ctx.fillStyle = '#121421';
    ctx.fillRect(cxCar + 4, cyCar + 10, 6, 5);
    ctx.fillRect(cxCar + 20, cyCar + 10, 6, 5);
    ctx.fillStyle = '#b8c4d9';
    ctx.fillRect(cxCar + 6, cyCar + 12, 2, 2);
    ctx.fillRect(cxCar + 22, cyCar + 12, 2, 2);

    const onda = Math.sin(tiempo * 7) > 0;
    ctx.fillStyle = onda ? '#ffd670' : '#5ce1b8';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ITALIA OK', sx + sw * 0.5, sy + 24);
    ctx.fillStyle = '#9be8ff';
    ctx.fillText('∞% BAT', sx + sw * 0.5, sy + sh - 5);

    ctx.fillStyle = '#ffd670';
    ctx.fillRect(fx + Math.round(pw * 0.5) - 5, fy + ph - 12, 8, 5);

    ctx.fillStyle = 'rgba(255, 248, 220, 0.55)';
    ctx.fillRect(fx - 2, fy + 10, 8, 4);

    // --- VISTA TRASERA "PRO MAX" (DERECHA) ---
    const bx = x + w - 36 - pw;
    const by = y + 28;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(bx + 3, by + 3, pw, ph);

    ctx.fillStyle = '#121421';
    ctx.fillRect(bx - 1, by - 1, pw + 2, ph + 2);
    ctx.fillStyle = '#c89b63';
    ctx.fillRect(bx, by, pw, ph);
    ctx.fillStyle = '#a87a45';
    ctx.fillRect(bx + pw - 5, by, 5, ph);
    ctx.fillRect(bx, by + ph - 4, pw, 4);

    ctx.fillStyle = '#335c9c';
    ctx.fillRect(bx + 3, by + 3, pw - 8, ph - 8);
    ctx.fillStyle = '#4c7cc4';
    ctx.fillRect(bx + 3, by + 3, pw - 8, 2);

    ctx.fillStyle = '#1c243b';
    ctx.fillRect(bx + 7, by + 7, 28, 28);
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 7.5, by + 7.5, 27, 27);

    const lentes = [
      [bx + 14, by + 14],
      [bx + 14, by + 27],
      [bx + 27, by + 20]
    ];
    lentes.forEach(([lx, ly]) => {
      ctx.fillStyle = '#0c101c';
      ctx.beginPath();
      ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3c84ad';
      ctx.beginPath();
      ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx - 2, ly - 2, 1, 1);
    });
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(bx + 25, by + 10, 4, 4);

    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(bx + 9, by + 48, pw - 20, 26);
    ctx.strokeStyle = '#121421';
    ctx.strokeRect(bx + 9.5, by + 48.5, pw - 21, 25);
    ctx.fillStyle = '#c92a3e';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('18 PRO', bx + pw * 0.5 - 1, by + 59);
    ctx.fillStyle = '#1c243b';
    ctx.fillText('MAX ★', bx + pw * 0.5 - 1, by + 69);

    const pulso = Math.sin(tiempo * 5) > 0;
    ctx.fillStyle = pulso ? '#6ce0b1' : '#ffd670';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★ SEÑAL INTERNACIONAL • HECHO POR CARLITOS ★', x + w * 0.5, y + h - 10);

    ctx.restore();
  }

  // =========================================================
  // ILUSTRACIÓN CARTOGRÁFICA: MAPA DE TORINO POR CAMILA
  // =========================================================
  function dibujarMapaCamila(ctx, viewW, tiempo) {
    const w = Math.min(viewW - 18, 282);
    const h = 148;
    const x = Math.round((viewW - w) * 0.5);
    const y = 7 + Math.round(Math.sin(tiempo * 3.0) * 1.2);
    const fold = 14;

    ctx.save();

    ctx.fillStyle = 'rgba(5, 8, 18, 0.56)';
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 5);
    ctx.lineTo(x + w + 5, y + 5);
    ctx.lineTo(x + w + 5, y + h - fold + 5);
    ctx.lineTo(x + w - fold + 5, y + h + 5);
    ctx.lineTo(x + 5, y + h + 5);
    ctx.closePath();
    ctx.fill();

    const papelGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    papelGrad.addColorStop(0, '#fffaf0');
    papelGrad.addColorStop(0.55, '#f9eed5');
    papelGrad.addColorStop(1, '#ecd9b5');

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - fold);
    ctx.lineTo(x + w - fold, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fillStyle = papelGrad;
    ctx.fill();
    ctx.strokeStyle = '#4a3525';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.clip();

    ctx.fillStyle = 'rgba(138, 102, 62, 0.08)';
    for (let gy = y + 6; gy < y + h - 4; gy += 6) {
      for (let gx = x + ((gy % 12 === 0) ? 6 : 9); gx < x + w - 4; gx += 12) {
        ctx.fillRect(gx, gy, 1, 1);
      }
    }

    ctx.strokeStyle = 'rgba(122, 98, 72, 0.14)';
    ctx.lineWidth = 1;
    for (let lx = x + 36; lx < x + w - 20; lx += 36) {
      ctx.beginPath();
      ctx.moveTo(lx + 0.5, y + 20);
      ctx.lineTo(lx + 0.5, y + h - 10);
      ctx.stroke();
    }
    for (let ly = y + 34; ly < y + h - 14; ly += 28) {
      ctx.beginPath();
      ctx.moveTo(x + 8, ly + 0.5);
      ctx.lineTo(x + w - 8, ly + 0.5);
      ctx.stroke();
    }

    const cieloGrad = ctx.createLinearGradient(0, y + 18, 0, y + 72);
    cieloGrad.addColorStop(0, 'rgba(155, 198, 232, 0.42)');
    cieloGrad.addColorStop(1, 'rgba(255, 245, 224, 0)');
    ctx.fillStyle = cieloGrad;
    ctx.fillRect(x + 7, y + 20, w - 14, 54);

    const baseAlpesY = y + 72;

    const picosLejanos = [
      { cx: x + 34, top: y + 34, w: 46 },
      { cx: x + 78, top: y + 28, w: 54 },
      { cx: x + 124, top: y + 36, w: 48 },
      { cx: x + 168, top: y + 30, w: 52 }
    ];
    picosLejanos.forEach((p) => {
      ctx.fillStyle = '#a3b8d1';
      ctx.beginPath();
      ctx.moveTo(p.cx - p.w * 0.5, baseAlpesY);
      ctx.lineTo(p.cx, p.top);
      ctx.lineTo(p.cx + p.w * 0.5, baseAlpesY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#89a1bf';
      ctx.beginPath();
      ctx.moveTo(p.cx, p.top);
      ctx.lineTo(p.cx + p.w * 0.5, baseAlpesY);
      ctx.lineTo(p.cx + 3, baseAlpesY);
      ctx.closePath();
      ctx.fill();
    });

    const picosCercanos = [
      { cx: x + 52, top: y + 38, w: 58 },
      { cx: x + 104, top: y + 31, w: 66 },
      { cx: x + 150, top: y + 40, w: 52 }
    ];
    picosCercanos.forEach((p) => {
      ctx.fillStyle = '#6c91ba';
      ctx.beginPath();
      ctx.moveTo(p.cx - p.w * 0.5, baseAlpesY);
      ctx.lineTo(p.cx, p.top);
      ctx.lineTo(p.cx + 2, baseAlpesY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#48688f';
      ctx.beginPath();
      ctx.moveTo(p.cx, p.top);
      ctx.lineTo(p.cx + p.w * 0.5, baseAlpesY);
      ctx.lineTo(p.cx + 2, baseAlpesY);
      ctx.closePath();
      ctx.fill();

      const hNieve = (baseAlpesY - p.top) * 0.36;
      const wNieve = p.w * 0.18;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(p.cx, p.top);
      ctx.lineTo(p.cx - wNieve, p.top + hNieve);
      ctx.lineTo(p.cx - wNieve * 0.3, p.top + hNieve - 3);
      ctx.lineTo(p.cx + 1, p.top + hNieve + 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#d3e5f7';
      ctx.beginPath();
      ctx.moveTo(p.cx, p.top);
      ctx.lineTo(p.cx + wNieve, p.top + hNieve);
      ctx.lineTo(p.cx + wNieve * 0.35, p.top + hNieve - 2);
      ctx.lineTo(p.cx + 1, p.top + hNieve + 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#364d6b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.cx - p.w * 0.5, baseAlpesY);
      ctx.lineTo(p.cx, p.top);
      ctx.lineTo(p.cx + p.w * 0.5, baseAlpesY);
      ctx.stroke();
    });

    ctx.fillStyle = '#88ad76';
    ctx.beginPath();
    ctx.moveTo(x + 7, baseAlpesY + 10);
    ctx.quadraticCurveTo(x + 64, baseAlpesY - 8, x + 130, baseAlpesY + 6);
    ctx.quadraticCurveTo(x + 190, baseAlpesY - 4, x + w - 7, baseAlpesY + 12);
    ctx.lineTo(x + w - 7, baseAlpesY + 26);
    ctx.lineTo(x + 7, baseAlpesY + 26);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#3c84ad';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 106);
    ctx.bezierCurveTo(x + 74, y + 92, x + 114, y + 126, x + 186, y + 108);
    ctx.bezierCurveTo(x + 224, y + 98, x + 250, y + 110, x + w - 12, y + 100);
    ctx.stroke();

    ctx.strokeStyle = '#6ec2e6';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#d9f5ff';
    for (let i = 0; i < 6; i++) {
      const rx = x + 28 + i * 40 + Math.round(Math.sin(tiempo * 3 + i) * 3);
      const ry = y + 104 + (i % 2 === 0 ? 2 : -2);
      ctx.fillRect(rx, ry, 7, 1);
    }

    const pxPuente = x + 112;
    const pyPuente = y + 102;
    ctx.fillStyle = '#b58d67';
    ctx.fillRect(pxPuente - 15, pyPuente - 3, 30, 8);
    ctx.fillStyle = '#d9b892';
    ctx.fillRect(pxPuente - 15, pyPuente - 4, 30, 2);
    ctx.fillStyle = '#4f7a96';
    ctx.fillRect(pxPuente - 11, pyPuente + 1, 5, 4);
    ctx.fillRect(pxPuente - 2, pyPuente + 1, 5, 4);
    ctx.fillRect(pxPuente + 7, pyPuente + 1, 5, 4);

    const casitas = [
      [x + 150, y + 83], [x + 163, y + 86], [x + 174, y + 82],
      [x + 234, y + 84], [x + 246, y + 88]
    ];
    casitas.forEach(([cx2, cy2]) => {
      ctx.fillStyle = '#edd8b7';
      ctx.fillRect(cx2, cy2, 10, 7);
      ctx.fillStyle = '#d4b88e';
      ctx.fillRect(cx2 + 6, cy2, 4, 7);
      ctx.fillStyle = '#c45c3e';
      ctx.beginPath();
      ctx.moveTo(cx2 - 1, cy2);
      ctx.lineTo(cx2 + 5, cy2 - 4);
      ctx.lineTo(cx2 + 11, cy2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a3525';
      ctx.fillRect(cx2 + 2, cy2 + 2, 2, 2);
      ctx.fillRect(cx2 + 6, cy2 + 2, 2, 2);
    });

    const cipreses = [[x + 72, y + 79], [x + 80, y + 82], [x + 142, y + 81], [x + 228, y + 83]];
    cipreses.forEach(([tx, ty]) => {
      ctx.fillStyle = '#2d5938';
      ctx.fillRect(tx, ty - 7, 3, 7);
      ctx.fillStyle = '#427a4d';
      ctx.fillRect(tx, ty - 6, 1, 5);
    });

    const mx = x + w - 74;
    const myBase = y + 96;

    ctx.fillStyle = 'rgba(74, 53, 37, 0.22)';
    ctx.beginPath();
    ctx.ellipse(mx + 4, myBase + 1, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d68254';
    ctx.fillRect(mx - 18, myBase - 22, 36, 22);
    ctx.fillStyle = '#b35c35';
    ctx.fillRect(mx + 2, myBase - 22, 16, 22);
    ctx.fillStyle = '#f2d9b6';
    ctx.fillRect(mx - 19, myBase - 24, 38, 3);
    ctx.fillRect(mx - 19, myBase - 12, 38, 2);

    for (let ax = -14; ax <= 12; ax += 6) {
      ctx.fillStyle = '#52291b';
      ctx.fillRect(mx + ax, myBase - 9, 3, 7);
      ctx.fillStyle = '#f7e5c8';
      ctx.fillRect(mx + ax - 1, myBase - 21, 1, 9);
    }

    ctx.fillStyle = '#cc7245';
    ctx.fillRect(mx - 15, myBase - 32, 30, 8);
    ctx.fillStyle = '#9e4d29';
    ctx.fillRect(mx + 1, myBase - 32, 14, 8);
    for (let ax = -12; ax <= 10; ax += 5) {
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(mx + ax, myBase - 30, 2, 5);
    }

    ctx.beginPath();
    ctx.moveTo(mx - 15, myBase - 32);
    ctx.quadraticCurveTo(mx - 13, myBase - 50, mx - 4, myBase - 56);
    ctx.lineTo(mx + 4, myBase - 56);
    ctx.quadraticCurveTo(mx + 13, myBase - 50, mx + 15, myBase - 32);
    ctx.closePath();
    ctx.fillStyle = '#b85a35';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(mx, myBase - 56);
    ctx.lineTo(mx + 4, myBase - 56);
    ctx.quadraticCurveTo(mx + 13, myBase - 50, mx + 15, myBase - 32);
    ctx.lineTo(mx + 1, myBase - 32);
    ctx.closePath();
    ctx.fillStyle = '#873b1f';
    ctx.fill();

    ctx.strokeStyle = '#e8ad82';
    ctx.lineWidth = 1;
    [-8, -3, 3, 8].forEach((rx) => {
      ctx.beginPath();
      ctx.moveTo(mx + rx, myBase - 32);
      ctx.quadraticCurveTo(mx + rx * 0.7, myBase - 46, mx + rx * 0.25, myBase - 56);
      ctx.stroke();
    });

    ctx.fillStyle = '#e6c59c';
    ctx.fillRect(mx - 4, myBase - 65, 8, 9);
    ctx.fillStyle = '#75331d';
    ctx.fillRect(mx - 2, myBase - 63, 1, 6);
    ctx.fillRect(mx + 1, myBase - 63, 1, 6);

    ctx.fillStyle = '#7a3520';
    ctx.fillRect(mx - 1, myBase - 79, 2, 14);
    const brilloEstrella = Math.sin(tiempo * 6) > 0;
    ctx.fillStyle = brilloEstrella ? '#ffea80' : '#d9981e';
    ctx.fillRect(mx - 2, myBase - 82, 4, 4);
    if (brilloEstrella) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mx - 1, myBase - 81, 2, 2);
    }

    ctx.strokeStyle = '#4f2617';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx - 18.5, myBase - 22.5, 37, 22.5);

    const rx1 = x + 30;
    const ry1 = y + 124;
    const rcx = x + 114;
    const rcy = y + 84;
    const rx2 = mx - 24;
    const ry2 = y + 104;

    ctx.strokeStyle = '#c92a3e';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.lineDashOffset = -(tiempo * 14);
    ctx.beginPath();
    ctx.moveTo(rx1, ry1);
    ctx.quadraticCurveTo(rcx, rcy, rx2, ry2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#2d4570';
    ctx.beginPath();
    ctx.arc(rx1, ry1, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('✈ TÍO', rx1 - 12, ry1 + 12);

    const pulsoX = Math.sin(tiempo * 5) * 0.8;
    ctx.strokeStyle = '#c92a3e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(rx2 - 5 - pulsoX, ry2 - 5 - pulsoX);
    ctx.lineTo(rx2 + 5 + pulsoX, ry2 + 5 + pulsoX);
    ctx.moveTo(rx2 + 5 + pulsoX, ry2 - 5 - pulsoX);
    ctx.lineTo(rx2 - 5 - pulsoX, ry2 + 5 + pulsoX);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 250, 236, 0.90)';
    ctx.fillRect(rx2 - 22, ry2 + 9, 64, 12);
    ctx.strokeStyle = '#c92a3e';
    ctx.lineWidth = 1;
    ctx.strokeRect(rx2 - 21.5, ry2 + 9.5, 63, 11);
    ctx.fillStyle = '#a81e30';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FABY Y SOLY', rx2 + 10, ry2 + 18);

    const bx = x + 28;
    const by = y + 85;
    const radioB = 11;
    ctx.strokeStyle = '#73573c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(bx, by, radioB - 2, 0, Math.PI * 2);
    ctx.stroke();
    const puntas = [
      { dx: 0, dy: -radioB, px: 3, py: 0 },
      { dx: radioB, dy: 0, px: 0, py: 3 },
      { dx: 0, dy: radioB, px: -3, py: 0 },
      { dx: -radioB, dy: 0, px: 0, py: -3 }
    ];
    puntas.forEach((pt) => {
      ctx.fillStyle = '#3c4c70';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + pt.dx, by + pt.dy);
      ctx.lineTo(bx + pt.px, by + pt.py);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#d9b57e';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + pt.dx, by + pt.dy);
      ctx.lineTo(bx - pt.px, by - pt.py);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = '#3c4c70';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N', bx, by - radioB - 2);

    ctx.strokeStyle = '#a8895e';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
    ctx.strokeStyle = '#c9ae83';
    ctx.strokeRect(x + 7.5, y + 7.5, w - 15, h - 15);

    const titW = 166;
    const titX = Math.round(x + (w - titW) * 0.5) - 6;
    ctx.fillStyle = '#f2e1bc';
    ctx.fillRect(titX, y + 7, titW, 14);
    ctx.strokeStyle = '#856542';
    ctx.lineWidth = 1;
    ctx.strokeRect(titX + 0.5, y + 7.5, titW - 1, 13);
    ctx.fillStyle = '#253963';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MAPA DE TORINO • ITALIA', titX + titW * 0.5, y + 17);

    const fx = x + w - 34;
    const fy = y + 10;
    ctx.fillStyle = '#614632';
    ctx.fillRect(fx - 2, fy - 1, 2, 16);
    const ondaF = Math.sin(tiempo * 4) * 0.9;
    ctx.fillStyle = '#1f9e55';
    ctx.fillRect(fx, fy, 7, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fx + 7, Math.round(fy + ondaF), 7, 10);
    ctx.fillStyle = '#d93848';
    ctx.fillRect(fx + 14, Math.round(fy + ondaF * 0.4), 7, 10);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(fx + 6, fy, 2, 10);
    ctx.fillRect(fx + 13, Math.round(fy + ondaF), 2, 10);

    ctx.fillStyle = '#8a2e5c';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('Por: Cami ♥', x + w - fold - 5, y + h - 10);

    ctx.restore();

    ctx.fillStyle = '#d9c196';
    ctx.beginPath();
    ctx.moveTo(x + w - fold, y + h);
    ctx.lineTo(x + w - fold, y + h - fold);
    ctx.lineTo(x + w, y + h - fold);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6e523a';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  // =========================================================
  // ACOMPAÑAMIENTO FAMILIAR (Rosita, Sofía y Camila van contigo hacia Vivi)
  // =========================================================
  function actualizarAcompanantesMerida(dt, api) {
    const { estado } = api;
    if (!estado.flags.merida_rosita_ok) return;
    if (estado.flags.merida_baile_activo) return;

    const grupo = [
      { id: 'camila', offset: -34, max: 544 },
      { id: 'sofia',  offset: -64, max: 514 },
      { id: 'rosita', offset: -94, max: 484 }
    ];

    const anclaX = estado.flags.merida_familia_reunida
      ? Math.max(576, estado.jugador.x)
      : estado.jugador.x;

    if (!estado.flags.merida_familia_reunida && anclaX < 355) return;

    grupo.forEach((item) => {
      const npc = api.buscarNpcPorId(item.id);
      if (!npc) return;
      const clave = api.claveNpc(npc);
      const extra = api.obtenerExtraNpc(npc);
      const actualX = api.obtenerXNpc(npc);
      const destinoX = Math.min(item.max, Math.max(npc.x, anclaX + item.offset));
      const diff = destinoX - actualX;

      if (Math.abs(diff) > 3) {
        const paso = Math.sign(diff) * Math.min(Math.abs(diff), 108 * dt);
        extra.x = actualX + paso;
        npc.dir = diff > 0 ? 1 : -1;
        estado.posesPersistentes[clave] = 'caminando';
      } else {
        extra.x = destinoX;
        npc.dir = 1;
        if (estado.posesPersistentes[clave] === 'caminando') {
          estado.posesPersistentes[clave] = 'normal';
        }
      }
    });
  }

  // =========================================================
  // REGISTRO DE LA ESCENA MÉRIDA
  // =========================================================
  Escenas.registrarEscena({
    id: 'merida',
    nombreCorto: '🇻🇪 Mérida',
    tituloHud: '🇻🇪 Mérida — Plaza Montalbán, Ejido',
    etiquetaPrueba: '🇻🇪 Ir a Mérida (desde el close-up)',
    anchoMundo: 900,
    sueloY: 220,
    inicioX: 212,
    coralX: 118,
    destinoSiguiente: 'torino',
    vueloTexto: 'Mérida ➔ Torino',
    vueloHaciaEuropa: true,
    portalX: 830,
    portalEtiqueta: '✈ IR A TORINO',
    npcs: [
      {
        id: 'sofia',
        nombre: 'Sofía',
        nombreGrupo: 'Rosita y las niñas',
        x: 266,
        dir: -1,
        poseBase: 'feliz',
        requerido: false,
        dialogoId: 'merida_sofia'
      },
      {
        id: 'rosita',
        nombre: 'Rossana',
        nombreGrupo: 'Rosita y las niñas',
        x: 302,
        dir: -1,
        poseBase: 'normal',
        requerido: true,
        dialogoId: 'merida_rosita'
      },
      {
        id: 'camila',
        nombre: 'Camila',
        nombreGrupo: 'Rosita y las niñas',
        x: 338,
        dir: -1,
        poseBase: 'normal',
        requerido: false,
        dialogoId: 'merida_camila'
      },
      {
        id: 'vivi',
        nombre: 'Viviana',
        nombreGrupo: 'Vivi, Ricardo y los niños',
        x: 616,
        dir: -1,
        poseBase: 'normal',
        requerido: true,
        dialogoId: 'merida_vivi'
      },
      {
        id: 'ricardo',
        nombre: 'Ricardo',
        nombreGrupo: 'Vivi, Ricardo y los niños',
        x: 656,
        dir: -1,
        poseBase: 'normal',
        requerido: false,
        dialogoId: 'merida_ricardo'
      },
      {
        id: 'gianna',
        nombre: 'Gianna',
        nombreGrupo: 'Vivi, Ricardo y los niños',
        x: 690,
        dir: -1,
        poseBase: 'normal',
        requerido: false,
        dialogoId: 'merida_gianna'
      },
      {
        id: 'cf',
        nombre: 'Carlos Fabián',
        nombreGrupo: 'Vivi, Ricardo y los niños',
        x: 724,
        dir: -1,
        poseBase: 'normal',
        requerido: false,
        dialogoId: 'merida_cf'
      }
    ],

    musicaNormal(api) {
      return api.estado.flags.merida_baile_activo ? 'merida_baile' : 'merida';
    },

    alEntrar(api) {
      const fichaCf = Sprites.obtenerFicha('cf');
      if (fichaCf) {
        fichaCf.telefonoFoami = !api.estado.flags.telefono_cf_recibido;
      }
      if (!api.estado.flags.merida_llegada_vista) {
        api.iniciarCinematica('merida_llegada');
        return true;
      }
      return false;
    },

    alReiniciarPrueba(api) {
      const { estado } = api;
      estado.flags.merida_llegada_vista = false;
      estado.flags.merida_rosita_ok = false;
      estado.flags.merida_familia_reunida = false;
      estado.flags.merida_baile_activo = false;
      estado.flags.merida_resuelto = false;
      estado.flags.telefono_cf_recibido = false;
      const fichaCf = Sprites.obtenerFicha('cf');
      if (fichaCf) fichaCf.telefonoFoami = true;
      ['sofia', 'rosita', 'camila', 'vivi', 'ricardo', 'gianna', 'cf'].forEach((id) => {
        delete estado.hablados['merida:' + id];
        delete estado.posesPersistentes['merida:' + id];
        delete estado.npcExtras['merida:' + id];
      });
    },

    alActualizar(dt, api) {
      actualizarAcompanantesMerida(dt, api);
    },

    obtenerObjetivoCamaraDialogo(api) {
      if (api.estado.flags.merida_baile_activo) return 558;
      if (api.estado.flags.merida_familia_reunida) return 608;
      return null;
    },

    alCerrarDialogo(api) {
      api.estado.extrasEscena.mostrarMapaCamila = false;
      api.estado.extrasEscena.mostrarTelefonoCf = false;
      api.estado.extrasEscena.telefonoVuelo = null;
      api.estado.extrasEscena.coralAsustada = false;
    },

    eventos: {
      reunir_familia_merida(api) {
        api.estado.flags.merida_familia_reunida = true;
        return false;
      }
    },

    alCerrarAcciones: {
      minijuego_tensiometro(api, npc) {
        const npcVivi = api.buscarNpcPorId('vivi') || npc;
        api.iniciarMinijuego('tensiometro', {
          etiquetaBoton: '🩺 MEDIR',
          onCompletar: () => {
            api.estado.jugador.posePersistente = null;
            api.iniciarDialogoPorId('merida_post_tensiometro', npcVivi);
          }
        });
        return true;
      },
      baile_despedida_final(api) {
        return api.iniciarCinematica('baile_despedida_final');
      }
    },

    cinematicas: {
      // 1. Llegada a Mérida: Close-up a la coral con audio/sofia.mp3 (15 s) -> Zoom-out + caída
      merida_llegada: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcSofia = api.buscarNpcPorId('sofia');
          const npcRosita = api.buscarNpcPorId('rosita');
          const npcCamila = api.buscarNpcPorId('camila');

          estado.flags.merida_llegada_vista = true;
          estado.extrasEscena.coralCantando = true;
          estado.extrasEscena.coralAsustada = false;
          estado.camX = 0;

          estado.zoom = 1.85;
          estado.zoomFocoX = estado.escenaActual.coralX + 6;
          estado.zoomFocoY = 190;

          estado.jugador.x = 212;
          estado.jugador.yOffset = -260;
          estado.jugador.rotacion = 0;
          estado.jugador.sinSombra = true;
          estado.jugador.oculto = true;
          estado.jugador.dir = 1;

          let extraSofia = null;
          if (npcSofia) {
            extraSofia = api.obtenerExtraNpc(npcSofia);
            extraSofia.x = 132;
            extraSofia.yOffset = -8;
            npcSofia.dir = 1;
            estado.posesPersistentes[api.claveNpc(npcSofia)] = 'cantando';
          }
          if (npcRosita) npcRosita.dir = -1;
          if (npcCamila) npcCamila.dir = -1;

          AudioMod.cambiarMusica('silencio');
          AudioMod.reproducirClip('audio/sofia.mp3', { volumen: 0.95 });

          return {
            npcSofia,
            extraSofia,
            silbidoHecho: false,
            aterrizo: false
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          const claveSofia = c.npcSofia ? api.claveNpc(c.npcSofia) : null;

          // Close-up durante casi todo el clip real de Sofía (15 s)
          if (c.t < 14.00) {
            estado.camX = 0;
            estado.zoom = 1.85;
            estado.zoomFocoX = estado.escenaActual.coralX + 6;
            estado.zoomFocoY = 190;
            return;
          }

          const pZoom = Math.min(1, (c.t - 14.00) / 1.05);
          const easeZoom = 1 - Math.pow(1 - pZoom, 3);
          estado.zoom = 1.85 - 0.85 * easeZoom;
          const maxCam = Math.max(0, estado.escenaActual.anchoMundo - estado.viewW);
          const camAbierta = Math.max(0, Math.min(maxCam, 175 - estado.viewW * 0.5));
          estado.camX = camAbierta * easeZoom;

          if (c.t >= 14.35 && c.t < 14.97) {
            if (!c.silbidoHecho) {
              c.silbidoHecho = true;
              estado.jugador.oculto = false;
              estado.jugador.posePersistente = 'sorprendido';
              AudioMod.efectoSilbidoCaida();
            }
            const pCaida = (c.t - 14.35) / 0.62;
            estado.jugador.yOffset = -245 * (1 - pCaida * pCaida);
            estado.jugador.rotacion = (1 - pCaida) * Math.PI * 3.5;
          }

          if (c.t >= 14.97 && !c.aterrizo) {
            c.aterrizo = true;
            estado.jugador.yOffset = 0;
            estado.jugador.rotacion = 0;
            estado.jugador.sinSombra = false;
            estado.jugador.dir = -1;
            estado.jugador.posePersistente = 'nervioso';
            estado.extrasEscena.coralCantando = false;
            estado.extrasEscena.coralAsustada = true;
            estado.shake = 0.28;
            AudioMod.detenerClip();
            AudioMod.cambiarMusica('silencio');
            AudioMod.efectoGolpe();
            api.crearChispas(estado.jugador.x, estado.escenaActual.sueloY - 8, '#d9c5a0', '#ffffff', 22);
            if (claveSofia) {
              estado.posesPersistentes[claveSofia] = 'sorprendido';
            }
          }

          if (c.t >= 15.35) {
            estado.zoom = 1;
            estado.cinematica = null;
            api.iniciarDialogoPorId('merida_llegada', c.npcSofia);
          }
        }
      },

      // 2. Sofía baja de la coral y Camila corre desde la derecha para abrazar a Javier
      sofia_baja_coral: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcSofia = api.buscarNpcPorId('sofia');
          const extraSofia = npcSofia ? api.obtenerExtraNpc(npcSofia) : null;
          const npcCamila = api.buscarNpcPorId('camila');
          const extraCamila = npcCamila ? api.obtenerExtraNpc(npcCamila) : null;

          api.ocultarUIAnimacion();
          AudioMod.setVolumenDialogo(false);
          AudioMod.cambiarMusica('merida');

          return {
            npcSofia,
            extraSofia,
            npcCamila,
            extraCamila,
            origenSofiaX: extraSofia && typeof extraSofia.x === 'number' ? extraSofia.x : 132,
            destinoSofiaX: estado.jugador.x - 14,
            origenCamilaX: extraCamila && typeof extraCamila.x === 'number' ? extraCamila.x : 338,
            destinoCamilaX: estado.jugador.x + 14,
            abrazoIniciado: false,
            timerPaso: 0
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          const claveSofia = c.npcSofia ? api.claveNpc(c.npcSofia) : null;
          const claveCamila = c.npcCamila ? api.claveNpc(c.npcCamila) : null;
          const durCorrer = 0.72;
          const p = Math.min(1, c.t / durCorrer);

          if (c.npcSofia && c.extraSofia) {
            c.extraSofia.x = c.origenSofiaX + (c.destinoSofiaX - c.origenSofiaX) * p;
            if (p < 0.24) {
              const b = p / 0.24;
              c.extraSofia.yOffset = -8 * (1 - b) - Math.sin(b * Math.PI) * 6;
            } else if (p < 1) {
              c.extraSofia.yOffset = 0;
            } else {
              c.extraSofia.yOffset = -Math.abs(Math.sin((c.t - durCorrer) * 12)) * 3;
            }
            c.npcSofia.dir = 1;
            estado.posesPersistentes[claveSofia] = p < 1 ? 'caminando' : 'feliz';
          }

          if (c.npcCamila && c.extraCamila) {
            c.extraCamila.x = c.origenCamilaX + (c.destinoCamilaX - c.origenCamilaX) * p;
            c.extraCamila.yOffset = p < 1 ? 0 : -Math.abs(Math.sin((c.t - durCorrer) * 12 + 0.6)) * 3;
            c.npcCamila.dir = -1;
            estado.posesPersistentes[claveCamila] = p < 1 ? 'caminando' : 'feliz';
          }

          if (p < 1) {
            c.timerPaso += dt;
            if (c.timerPaso > 0.14) {
              c.timerPaso = 0;
              AudioMod.efectoPaso(false);
            }
          } else if (!c.abrazoIniciado) {
            c.abrazoIniciado = true;
            estado.jugador.posePersistente = 'feliz';
            AudioMod.efectoUi();
            api.crearChispas(estado.jugador.x, estado.escenaActual.sueloY - 30, '#ff7aa2', '#ffd670', 18);
          }

          api.enfocarCamara(estado.jugador.x, dt, 7);

          if (c.t >= 1.25) {
            if (c.extraSofia) c.extraSofia.yOffset = 0;
            if (c.extraCamila) c.extraCamila.yOffset = 0;
            estado.jugador.dir = 1;
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 2b. Tras el abrazo, Sofía y Camila vuelven trotando junto a Rosita
      ninas_vuelven_rosita: {
        iniciar(api) {
          const npcSofia = api.buscarNpcPorId('sofia');
          const extraSofia = npcSofia ? api.obtenerExtraNpc(npcSofia) : null;
          const npcCamila = api.buscarNpcPorId('camila');
          const extraCamila = npcCamila ? api.obtenerExtraNpc(npcCamila) : null;

          api.ocultarUIAnimacion();

          return {
            npcSofia,
            extraSofia,
            npcCamila,
            extraCamila,
            origenSofiaX: extraSofia && typeof extraSofia.x === 'number' ? extraSofia.x : 198,
            destinoSofiaX: 266,
            origenCamilaX: extraCamila && typeof extraCamila.x === 'number' ? extraCamila.x : 226,
            destinoCamilaX: 338,
            timerPaso: 0
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          const claveSofia = c.npcSofia ? api.claveNpc(c.npcSofia) : null;
          const claveCamila = c.npcCamila ? api.claveNpc(c.npcCamila) : null;
          const dur = 0.62;
          const p = Math.min(1, c.t / dur);

          if (c.npcSofia && c.extraSofia) {
            c.extraSofia.x = c.origenSofiaX + (c.destinoSofiaX - c.origenSofiaX) * p;
            c.extraSofia.yOffset = 0;
            c.npcSofia.dir = p < 1 ? 1 : -1;
            estado.posesPersistentes[claveSofia] = p < 1 ? 'caminando' : 'feliz';
          }

          if (c.npcCamila && c.extraCamila) {
            c.extraCamila.x = c.origenCamilaX + (c.destinoCamilaX - c.origenCamilaX) * p;
            c.extraCamila.yOffset = 0;
            c.npcCamila.dir = p < 1 ? 1 : -1;
            estado.posesPersistentes[claveCamila] = p < 1 ? 'caminando' : 'normal';
          }

          if (p < 1) {
            c.timerPaso += dt;
            if (c.timerPaso > 0.16) {
              c.timerPaso = 0;
              AudioMod.efectoPaso(false);
            }
          }

          const focoX = c.extraSofia ? (estado.jugador.x + c.extraSofia.x) * 0.5 : estado.jugador.x;
          api.enfocarCamara(focoX, dt, 7);

          if (c.t >= 0.72) {
            estado.jugador.dir = 1;
            estado.jugador.posePersistente = null;
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 3. Carlos Fabián se acerca a Javier y le entrega el teléfono de cartón y foami
      cf_entrega_telefono: {
        iniciar(api) {
          const { estado } = api;
          const npcCf = api.buscarNpcPorId('cf');
          const extraCf = npcCf ? api.obtenerExtraNpc(npcCf) : null;
          const origenX = npcCf ? api.obtenerXNpc(npcCf) : 724;
          const lado = origenX >= estado.jugador.x ? 1 : -1;
          const destinoX = estado.jugador.x + lado * 30;
          const durCaminar = Math.max(0.45, Math.min(1.15, Math.abs(destinoX - origenX) / 115));

          api.ocultarUIAnimacion();
          estado.extrasEscena.telefonoVuelo = null;

          return {
            npcCf,
            extraCf,
            origenX,
            destinoX,
            lado,
            durCaminar,
            timerPaso: 0,
            iniciadoEntrega: false,
            entregado: false
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          const claveCf = c.npcCf ? api.claveNpc(c.npcCf) : null;
          const sueloY = estado.escenaActual.sueloY;

          // Fase 1: Carlitos camina hasta quedar frente a Javier
          if (c.t < c.durCaminar) {
            const p = c.t / c.durCaminar;
            if (c.npcCf && c.extraCf) {
              c.extraCf.x = c.origenX + (c.destinoX - c.origenX) * p;
              c.npcCf.dir = c.destinoX >= c.origenX ? 1 : -1;
              estado.posesPersistentes[claveCf] = 'caminando';
              estado.jugador.dir = c.extraCf.x >= estado.jugador.x ? 1 : -1;
            }
            c.timerPaso += dt;
            if (c.timerPaso > 0.16) {
              c.timerPaso = 0;
              AudioMod.efectoPaso(false);
            }
            const cfX = c.extraCf ? c.extraCf.x : c.destinoX;
            api.enfocarCamara((estado.jugador.x + cfX) * 0.5, dt, 7);
            return;
          }

          // Fase 2: Carlitos se detiene frente a Javier y le pasa el teléfono en arco
          const tEntrega = c.t - c.durCaminar;
          if (!c.iniciadoEntrega) {
            c.iniciadoEntrega = true;
            if (c.npcCf && c.extraCf) {
              c.extraCf.x = c.destinoX;
              c.npcCf.dir = -c.lado;
              estado.posesPersistentes[claveCf] = 'feliz';
            }
            estado.jugador.dir = c.lado;
            const fichaCf = Sprites.obtenerFicha('cf');
            if (fichaCf) fichaCf.telefonoFoami = false;
            AudioMod.efectoOpcion();
          }

          const cfX = c.extraCf ? c.extraCf.x : c.destinoX;
          api.enfocarCamara((estado.jugador.x + cfX) * 0.5, dt, 7);

          const durArco = 0.50;
          if (tEntrega < durArco) {
            const pa = tEntrega / durArco;
            const xIni = cfX - c.lado * 8;
            const xFin = estado.jugador.x + c.lado * 10;
            const tx = xIni + (xFin - xIni) * pa;
            const ty = (sueloY - 22) - Math.sin(pa * Math.PI) * 18;
            estado.extrasEscena.telefonoVuelo = { x: tx, y: ty };
            return;
          }

          if (!c.entregado) {
            c.entregado = true;
            estado.extrasEscena.telefonoVuelo = null;
            estado.jugador.posePersistente = 'feliz';
            AudioMod.efectoPista();
            api.crearChispas(estado.jugador.x + c.lado * 8, sueloY - 26, '#5ce1b8', '#ffd670', 18);
          }

          if (tEntrega >= durArco + 0.42) {
            estado.jugador.posePersistente = null;
            estado.extrasEscena.telefonoVuelo = null;
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 4. Reunión de Camila, Carlos Fabián y Sofía en fila para el baile
      reunir_ninos_baile: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          estado.flags.merida_baile_activo = true;
          api.ocultarUIAnimacion();

          const destinosNpc = [
            { id: 'rosita',  x: 454, dir: 1,  poseFinal: 'feliz' },
            { id: 'camila',  x: 502, dir: 1,  poseFinal: 'baile_manana' },
            { id: 'cf',      x: 538, dir: 1,  poseFinal: 'baile_manana' },
            { id: 'sofia',   x: 574, dir: 1,  poseFinal: 'baile_manana' },
            { id: 'vivi',    x: 658, dir: -1, poseFinal: 'feliz' },
            { id: 'ricardo', x: 694, dir: -1, poseFinal: 'feliz' },
            { id: 'gianna',  x: 728, dir: -1, poseFinal: 'normal' }
          ];

          const actores = destinosNpc
            .map((d) => {
              const npc = api.buscarNpcPorId(d.id);
              if (!npc) return null;
              return {
                npc,
                extra: api.obtenerExtraNpc(npc),
                origenX: api.obtenerXNpc(npc),
                destinoX: d.x,
                dirFinal: d.dir,
                poseFinal: d.poseFinal
              };
            })
            .filter(Boolean);

          AudioMod.setVolumenDialogo(false);
          AudioMod.cambiarMusica('merida_baile');

          return {
            actores,
            javiOrigenX: estado.jugador.x,
            javiDestinoX: 614,
            timerPaso: 0
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          const dur = 0.85;
          const p = Math.min(1, c.t / dur);
          const ease = 1 - Math.pow(1 - p, 2);

          let alguienCamina = false;
          c.actores.forEach((a) => {
            const nuevoX = a.origenX + (a.destinoX - a.origenX) * ease;
            const diff = a.destinoX - a.origenX;
            a.extra.x = nuevoX;
            const clave = api.claveNpc(a.npc);

            if (p < 1 && Math.abs(diff) > 3) {
              alguienCamina = true;
              a.npc.dir = diff > 0 ? 1 : -1;
              estado.posesPersistentes[clave] = 'caminando';
            } else {
              a.extra.x = a.destinoX;
              a.npc.dir = a.dirFinal;
              estado.posesPersistentes[clave] = a.poseFinal;
            }
          });

          const diffJavi = c.javiDestinoX - c.javiOrigenX;
          if (p < 1 && Math.abs(diffJavi) > 3) {
            alguienCamina = true;
            estado.jugador.x = c.javiOrigenX + diffJavi * ease;
            estado.jugador.dir = diffJavi > 0 ? 1 : -1;
            estado.jugador.caminando = true;
          } else {
            estado.jugador.x = c.javiDestinoX;
            estado.jugador.dir = -1;
            estado.jugador.caminando = false;
          }

          if (alguienCamina) {
            c.timerPaso += dt;
            if (c.timerPaso > 0.17) {
              c.timerPaso = 0;
              AudioMod.efectoPaso(false);
            }
          }

          api.enfocarCamara(558, dt, 7);

          if (c.t >= 1.15) {
            estado.jugador.caminando = false;
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 5. Baile final alegre de Camila, Carlos Fabián, Sofía y Javi
      baile_despedida_final: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          estado.jugador.posePersistente = 'baile_manana';
          api.ocultarUIAnimacion();
          AudioMod.setVolumenDialogo(false);
          AudioMod.cambiarMusica('merida_baile');

          ['camila', 'cf', 'sofia'].forEach((id) => {
            const npc = api.buscarNpcPorId(id);
            if (npc) {
              estado.posesPersistentes[api.claveNpc(npc)] = 'baile_manana';
            }
          });

          return { timerChispa: 0 };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          api.enfocarCamara(558, dt, 6);

          c.timerChispa += dt;
          if (c.timerChispa > 0.35) {
            c.timerChispa = 0;
            const bx = 500 + Math.random() * 120;
            api.crearChispas(bx, estado.escenaActual.sueloY - 38, '#ffd670', '#6ce0b1', 4);
          }

          if (c.t >= 3.30) {
            estado.jugador.posePersistente = null;
            estado.jugador.dir = 1;
            AudioMod.efectoPista();
            api.finalizarCinematicaAExplorando();
          }
        }
      }
    },

    alDibujarMundo(ctx, api) {
      const tv = api.estado.extrasEscena.telefonoVuelo;
      if (!tv) return;
      const sx = Math.round(tv.x - api.estado.camX);
      const sy = Math.round(tv.y);

      ctx.save();
      ctx.fillStyle = 'rgba(92, 225, 184, 0.38)';
      ctx.beginPath();
      ctx.arc(sx, sy, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = CONTORNO;
      ctx.fillRect(sx - 4, sy - 6, 8, 12);
      ctx.fillStyle = '#c89b63';
      ctx.fillRect(sx - 3, sy - 5, 6, 10);
      ctx.fillStyle = '#5ce1b8';
      ctx.fillRect(sx - 2, sy - 4, 4, 7);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(sx - 1, sy + 3, 2, 1);
      ctx.restore();
    },

    alDibujarOverlay(ctx, api) {
      const { estado } = api;
      const c = estado.cinematica;

      if (c && c.tipo === 'merida_llegada' && estado.extrasEscena.coralCantando) {
        api.dibujarBannerArcade('🎶 Coral Navideña — Plaza Montalbán', 12, '#ffd670', '#fff4d2');
      }

      if (c && c.tipo === 'baile_despedida_final') {
        api.dibujarBannerArcade('🎶 ¡Nos vemos mañana por la mañana! 🎶', 14, '#6ce0b1', '#ffd670');
      }

      if (estado.extrasEscena.mostrarTelefonoCf) {
        dibujarTelefonoCf(ctx, estado.viewW, estado.tiempo);
      }

      if (estado.extrasEscena.mostrarMapaCamila) {
        dibujarMapaCamila(ctx, estado.viewW, estado.tiempo);
      }
    },

    dibujarFondo(ctx, camX, tiempo, listoParaViajar, optsEscena) {
      const coralCantando = Boolean(optsEscena && optsEscena.coralCantando);
      const coralAsustada = Boolean(optsEscena && optsEscena.coralAsustada);

      // 1. Cielo nocturno fresco de los Andes merideños
      const cielo = ctx.createLinearGradient(0, 0, 0, 220);
      cielo.addColorStop(0, '#091026');
      cielo.addColorStop(0.48, '#17294d');
      cielo.addColorStop(1, '#2f4b6e');
      ctx.fillStyle = cielo;
      ctx.fillRect(0, 0, 480, 220);

      Escenas.dibujarEstrellas(ctx, tiempo);

      const lunaX = 375 - camX * 0.04;
      const haloLuna = ctx.createRadialGradient(lunaX, 38, 4, lunaX, 38, 36);
      haloLuna.addColorStop(0, 'rgba(230, 245, 255, 0.30)');
      haloLuna.addColorStop(1, 'rgba(230, 245, 255, 0)');
      ctx.fillStyle = haloLuna;
      ctx.beginPath();
      ctx.arc(lunaX, 38, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff8df';
      ctx.beginPath();
      ctx.arc(lunaX, 38, 8, 0, Math.PI * 2);
      ctx.fill();

      // 2. Sierra Nevada, Pico Bolívar nevado y Teleférico
      ctx.save();
      ctx.translate(-Math.round(camX * 0.16), 0);

      ctx.fillStyle = '#1b2b4a';
      ctx.beginPath();
      ctx.moveTo(-20, 220);
      ctx.lineTo(50, 128);
      ctx.lineTo(145, 92);
      ctx.lineTo(240, 124);
      ctx.lineTo(355, 56);
      ctx.lineTo(445, 114);
      ctx.lineTo(540, 86);
      ctx.lineTo(660, 134);
      ctx.lineTo(720, 220);
      ctx.fill();

      ctx.fillStyle = '#d4e6f8';
      ctx.beginPath();
      ctx.moveTo(355, 56);
      ctx.lineTo(331, 82);
      ctx.lineTo(346, 77);
      ctx.lineTo(356, 86);
      ctx.lineTo(368, 77);
      ctx.lineTo(380, 84);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#bdd6f0';
      ctx.beginPath();
      ctx.moveTo(145, 92);
      ctx.lineTo(130, 108);
      ctx.lineTo(145, 104);
      ctx.lineTo(160, 110);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(185, 210, 240, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(215, 152);
      ctx.lineTo(380, 74);
      ctx.stroke();

      ctx.fillStyle = '#152038';
      ctx.fillRect(264, 128, 3, 30);
      ctx.fillRect(328, 98, 3, 30);

      const tCab = (Math.sin(tiempo * 0.45) + 1) * 0.5;
      const cabX = Math.round(226 + (366 - 226) * tCab);
      const cabY = Math.round(147 + (80 - 147) * tCab);
      ctx.fillStyle = '#9bb2cc';
      ctx.fillRect(cabX, cabY, 1, 5);
      ctx.fillStyle = '#c92a3e';
      ctx.fillRect(cabX - 5, cabY + 5, 11, 6);
      ctx.fillStyle = '#ffe599';
      ctx.fillRect(cabX - 3, cabY + 6, 7, 3);

      ctx.fillStyle = '#19303b';
      ctx.beginPath();
      ctx.moveTo(-20, 220);
      ctx.lineTo(40, 162);
      ctx.lineTo(180, 146);
      ctx.lineTo(310, 166);
      ctx.lineTo(460, 144);
      ctx.lineTo(610, 162);
      ctx.lineTo(740, 150);
      ctx.lineTo(740, 220);
      ctx.fill();
      ctx.restore();

      // Neblina andina suave
      for (let i = 0; i < 4; i++) {
        const nx = (((i * 155 + tiempo * (6 + i * 2)) % 620) - 100);
        const ny = 128 + (i % 2) * 18;
        ctx.fillStyle = 'rgba(205, 226, 245, 0.13)';
        ctx.fillRect(Math.round(nx), ny, 130, 10);
        ctx.fillRect(Math.round(nx + 20), ny - 4, 88, 6);
      }

      // 3. Iglesia y casitas andinas de Ejido
      ctx.save();
      ctx.translate(-Math.round(camX * 0.48), 0);

      const casas = [16, 118, 352, 466, 578];
      casas.forEach((bx, idx) => {
        const hCasa = idx % 2 === 0 ? 64 : 56;
        const topY = 220 - hCasa;
        ctx.fillStyle = idx % 2 === 0 ? '#31394f' : '#3a3447';
        ctx.fillRect(bx, topY, 84, hCasa);
        ctx.fillStyle = '#6e3230';
        ctx.fillRect(bx - 4, topY - 7, 92, 8);
        ctx.fillStyle = '#8c423e';
        ctx.fillRect(bx - 2, topY - 7, 88, 2);
        ctx.fillStyle = '#ffd580';
        ctx.fillRect(bx + 12, topY + 16, 14, 18);
        ctx.fillRect(bx + 56, topY + 16, 14, 18);
        ctx.fillStyle = '#4f2c27';
        ctx.fillRect(bx + 18, topY + 16, 2, 18);
        ctx.fillRect(bx + 12, topY + 24, 14, 2);
        ctx.fillRect(bx + 62, topY + 16, 2, 18);
        ctx.fillRect(bx + 56, topY + 24, 14, 2);
        ctx.fillStyle = '#241b26';
        ctx.fillRect(bx + 35, 190, 14, 30);
      });

      const igX = 225;
      ctx.fillStyle = '#404861';
      ctx.fillRect(igX, 136, 108, 84);
      ctx.fillStyle = '#57607d';
      ctx.fillRect(igX + 8, 126, 92, 12);
      ctx.fillStyle = '#4b5470';
      ctx.fillRect(igX + 40, 88, 28, 42);
      ctx.fillStyle = '#6b3632';
      ctx.fillRect(igX + 36, 84, 36, 6);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(igX + 53, 70, 2, 14);
      ctx.fillRect(igX + 49, 74, 10, 2);
      ctx.fillStyle = '#ffd580';
      ctx.fillRect(igX + 49, 98, 10, 14);
      ctx.fillRect(igX + 48, 146, 12, 12);
      ctx.fillStyle = '#241b26';
      ctx.fillRect(igX + 42, 184, 24, 36);
      ctx.fillStyle = '#ffd580';
      ctx.fillRect(igX + 16, 160, 12, 18);
      ctx.fillRect(igX + 80, 160, 12, 18);

      ctx.restore();

      // 4. Primer plano: Plaza Montalbán adoquinada, árboles, bancos, faroles y coral
      ctx.save();
      ctx.translate(-Math.round(camX), 0);

      ctx.fillStyle = '#262b3b';
      ctx.fillRect(0, 220, this.anchoMundo, 50);
      ctx.fillStyle = '#5e667d';
      ctx.fillRect(0, 217, this.anchoMundo, 4);
      ctx.fillStyle = '#858fa8';
      ctx.fillRect(0, 217, this.anchoMundo, 1);

      ctx.fillStyle = '#363d52';
      for (let sx = 0; sx < this.anchoMundo; sx += 22) {
        ctx.fillRect(sx, 225, 16, 3);
        ctx.fillRect(sx + 8, 234, 16, 3);
      }

      Escenas.dibujarArbolPlaza(ctx, 210, 220, tiempo, true);
      Escenas.dibujarArbolPlaza(ctx, 465, 220, tiempo, true);
      Escenas.dibujarArbolPlaza(ctx, 775, 220, tiempo, true);

      ctx.fillStyle = '#1c2338';
      ctx.fillRect(398, 182, 86, 15);
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 1;
      ctx.strokeRect(398.5, 182.5, 85, 14);
      ctx.fillStyle = '#4d3a2c';
      ctx.fillRect(439, 197, 4, 23);
      ctx.fillStyle = '#ffd670';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PLAZA MONTALBÁN', 441, 192);

      Escenas.dibujarBancoPlaza(ctx, 368, 220);
      Escenas.dibujarBancoPlaza(ctx, 558, 220);

      const ax = 510;
      ctx.fillStyle = '#4d2f23';
      ctx.fillRect(ax - 3, 204, 6, 16);
      ctx.fillStyle = '#185c42';
      ctx.fillRect(ax - 16, 192, 32, 13);
      ctx.fillRect(ax - 12, 180, 24, 13);
      ctx.fillRect(ax - 8, 169, 16, 12);
      ctx.fillRect(ax - 4, 161, 8, 9);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(ax - 2, 155, 4, 5);
      const lucesA = [
        [ax - 8, 197, '#ff5964'], [ax + 6, 196, '#ffd670'],
        [ax - 5, 185, '#7cc6ff'], [ax + 4, 184, '#ff5964'],
        [ax, 174, '#ffd670']
      ];
      lucesA.forEach(([lx, ly, col], idx) => {
        if (Math.sin(tiempo * 4.2 + idx) > -0.3) {
          ctx.fillStyle = col;
          ctx.fillRect(lx, ly, 2, 2);
        }
      });

      const faroles = [65, 285, 495, 705, 855];
      faroles.forEach((fx) => Escenas.dibujarFarol(ctx, fx, 220, tiempo));
      Escenas.dibujarGuirnaldaNavidena(ctx, 65, 285, 170, tiempo);
      Escenas.dibujarGuirnaldaNavidena(ctx, 285, 495, 170, tiempo);
      Escenas.dibujarGuirnaldaNavidena(ctx, 495, 705, 170, tiempo);

      dibujarCoralInfantil(ctx, this.coralX, 220, tiempo, coralCantando, coralAsustada);

      if (listoParaViajar) {
        Escenas.dibujarPortalViaje(ctx, this.portalX, 220, tiempo, this.portalEtiqueta);
      }
      ctx.restore();
    }
  });
})();