window.JuegoNavidad = window.JuegoNavidad || {};

window.JuegoNavidad.Escenas = (function () {
  const ESTRELLAS = Array.from({ length: 64 }, (_, i) => ({
    x: (i * 73 + 11) % 480,
    y: (i * 31 + 7) % 130,
    fase: i * 0.85,
    vel: 1.6 + (i % 4) * 0.55,
    tipo: i % 9 === 0 ? 'cruz' : (i % 4 === 0 ? 'media' : 'punto'),
    color: i % 7 === 0 ? '#cfe6ff' : (i % 11 === 0 ? '#ffe4a8' : '#fffaf0')
  }));

  const PARTICULAS_AMB = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 67 + 19) % 480,
    y: 45 + ((i * 37) % 175),
    velX: -4 + (i % 5) * 1.8,
    velY: -3 - (i % 3) * 1.5,
    fase: i * 1.3,
    tam: i % 5 === 0 ? 2 : 1
  }));

  function dibujarEstrellas(ctx, tiempo, maxY) {
    const limite = typeof maxY === 'number' ? maxY : 125;
    ESTRELLAS.forEach((e) => {
      if (e.y > limite) return;
      const brillo = 0.35 + Math.sin(tiempo * e.vel + e.fase) * 0.38;
      ctx.save();
      ctx.globalAlpha = Math.max(0.12, Math.min(1, brillo));
      ctx.fillStyle = e.color;

      if (e.tipo === 'cruz') {
        ctx.fillRect(e.x, e.y, 1, 1);
        if (brillo > 0.52) {
          ctx.globalAlpha = brillo * 0.55;
          ctx.fillRect(e.x - 1, e.y, 3, 1);
          ctx.fillRect(e.x, e.y - 1, 1, 3);
        }
      } else if (e.tipo === 'media') {
        ctx.fillRect(e.x, e.y, 2, 1);
        ctx.fillRect(e.x, e.y, 1, 2);
      } else {
        ctx.fillRect(e.x, e.y, 1, 1);
      }
      ctx.restore();
    });

    // Estrella fugaz sutil cada ~9 segundos
    const ciclo = tiempo % 9.5;
    if (ciclo < 0.55 && limite >= 55) {
      const p = ciclo / 0.55;
      const sx = Math.round(90 + ((Math.floor(tiempo / 9.5) * 137) % 260) + p * 85);
      const sy = Math.round(14 + ((Math.floor(tiempo / 9.5) * 29) % Math.max(18, limite - 42)) + p * 26);
      const alpha = Math.sin(p * Math.PI) * 0.85;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, 2, 1);
      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(sx - 4, sy - 1, 4, 1);
      ctx.globalAlpha = alpha * 0.25;
      ctx.fillRect(sx - 9, sy - 3, 5, 1);
      ctx.restore();
    }
  }

  function dibujarFarol(ctx, x, sueloY, tiempo, tonoLuz) {
    const rx = Math.round(x);
    const ry = Math.round(sueloY);
    const pulso = 0.20 + Math.sin(tiempo * 3.1 + rx * 0.1) * 0.04;

    // Charco de luz cálida proyectado en el pavimento
    ctx.save();
    const charco = ctx.createRadialGradient(rx, ry + 1, 2, rx, ry + 1, 30);
    charco.addColorStop(0, `rgba(255, 224, 145, ${pulso + 0.06})`);
    charco.addColorStop(0.6, `rgba(255, 210, 120, ${pulso * 0.35})`);
    charco.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = charco;
    ctx.beginPath();
    ctx.ellipse(rx, ry + 2, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cono de luz suave descendente
    const cono = ctx.createLinearGradient(rx, ry - 52, rx, ry + 2);
    cono.addColorStop(0, `rgba(255, 232, 165, ${pulso * 0.72})`);
    cono.addColorStop(1, 'rgba(255, 224, 140, 0)');
    ctx.fillStyle = cono;
    ctx.beginPath();
    ctx.moveTo(rx - 4, ry - 50);
    ctx.lineTo(rx + 4, ry - 50);
    ctx.lineTo(rx + 26, ry + 2);
    ctx.lineTo(rx - 26, ry + 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Base y poste de hierro con detalle 16-bit
    ctx.fillStyle = '#121524';
    ctx.fillRect(rx - 4, ry - 6, 9, 6);
    ctx.fillStyle = '#242a40';
    ctx.fillRect(rx - 3, ry - 5, 7, 4);
    ctx.fillStyle = '#384161';
    ctx.fillRect(rx - 2, ry - 5, 2, 4);

    ctx.fillStyle = '#161a2b';
    ctx.fillRect(rx - 2, ry - 57, 5, 52);
    ctx.fillStyle = '#283047';
    ctx.fillRect(rx - 1, ry - 56, 3, 51);
    ctx.fillStyle = '#404c6e';
    ctx.fillRect(rx - 1, ry - 56, 1, 50);

    // Capuchón ornamental del farol
    ctx.fillStyle = '#161a2b';
    ctx.fillRect(rx - 6, ry - 60, 13, 3);
    ctx.fillRect(rx - 4, ry - 62, 9, 2);
    ctx.fillRect(rx - 1, ry - 64, 3, 2);
    ctx.fillStyle = '#384161';
    ctx.fillRect(rx - 4, ry - 59, 9, 1);

    // Vidrio y núcleo luminoso
    ctx.fillStyle = '#161a2b';
    ctx.fillRect(rx - 4, ry - 57, 9, 8);
    ctx.fillStyle = tonoLuz || '#ffebb3';
    ctx.fillRect(rx - 3, ry - 56, 7, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rx - 1, ry - 55, 3, 3);

    // Halo radial alrededor de la lámpara
    const grad = ctx.createRadialGradient(rx, ry - 52, 2, rx, ry - 52, 42);
    grad.addColorStop(0, `rgba(255, 232, 160, ${pulso + 0.22})`);
    grad.addColorStop(0.45, `rgba(255, 214, 128, ${pulso * 0.45})`);
    grad.addColorStop(1, 'rgba(255, 224, 140, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(rx, ry - 52, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  function dibujarGuirnaldaNavidena(ctx, x1, x2, y, tiempo) {
    ctx.strokeStyle = '#141e21';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.quadraticCurveTo((x1 + x2) / 2, y + 14, x2, y);
    ctx.stroke();

    const colores = [
      { base: '#ff5964', halo: 'rgba(255, 89, 100, 0.34)' },
      { base: '#ffd670', halo: 'rgba(255, 214, 112, 0.34)' },
      { base: '#5ce1b8', halo: 'rgba(92, 225, 184, 0.32)' },
      { base: '#7cc6ff', halo: 'rgba(124, 198, 255, 0.32)' }
    ];
    const pasos = 10;
    for (let i = 1; i < pasos; i++) {
      const t = i / pasos;
      const lx = Math.round(x1 + (x2 - x1) * t);
      const ly = Math.round(y + Math.sin(t * Math.PI) * 8);
      const onda = Math.sin(tiempo * 3.8 + i * 0.95);
      const brilla = onda > -0.30;
      const c = colores[i % colores.length];

      if (brilla) {
        ctx.fillStyle = c.halo;
        ctx.fillRect(lx - 2, ly - 2, 6, 6);
        ctx.fillStyle = c.base;
        ctx.fillRect(lx, ly, 2, 2);
        if (onda > 0.35) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(lx, ly, 1, 1);
        }
      } else {
        ctx.fillStyle = '#383f59';
        ctx.fillRect(lx, ly, 2, 2);
      }
    }
  }

  function dibujarPalmera(ctx, x, sueloY, altura, tiempo) {
    const rx = Math.round(x);
    const ry = Math.round(sueloY);
    const brisa = typeof tiempo === 'number' ? Math.round(Math.sin(tiempo * 1.4 + rx * 0.03)) : 0;

    // Tronco con segmentos
    ctx.fillStyle = '#24122b';
    ctx.fillRect(rx - 2, ry - altura, 4, altura);
    ctx.fillStyle = '#3a1e42';
    ctx.fillRect(rx - 1, ry - altura, 2, altura);
    ctx.fillStyle = '#4c2954';
    for (let ty = ry - altura + 5; ty < ry - 4; ty += 7) {
      ctx.fillRect(rx - 2, ty, 3, 1);
    }

    const topY = ry - altura;
    // Pencas oscuras de fondo
    ctx.fillStyle = '#1b0d21';
    ctx.fillRect(rx - 15 + brisa, topY - 1, 14, 3);
    ctx.fillRect(rx + 2 + brisa, topY - 1, 14, 3);
    ctx.fillRect(rx - 12 + brisa, topY - 6, 10, 3);
    ctx.fillRect(rx + 3 + brisa, topY - 6, 10, 3);

    // Pencas principales con luz
    ctx.fillStyle = '#2a1633';
    ctx.fillRect(rx - 14 + brisa, topY - 2, 13, 3);
    ctx.fillRect(rx - 18 + brisa, topY + 1, 7, 2);
    ctx.fillRect(rx + 2 + brisa, topY - 2, 13, 3);
    ctx.fillRect(rx + 12 + brisa, topY + 1, 7, 2);
    ctx.fillRect(rx - 11 + brisa, topY - 7, 9, 3);
    ctx.fillRect(rx + 3 + brisa, topY - 7, 9, 3);
    ctx.fillRect(rx - 4 + brisa, topY - 10, 8, 4);

    ctx.fillStyle = '#42234d';
    ctx.fillRect(rx - 12 + brisa, topY - 2, 10, 1);
    ctx.fillRect(rx + 3 + brisa, topY - 2, 10, 1);
    ctx.fillRect(rx - 3 + brisa, topY - 10, 6, 1);
  }

  function dibujarBancoPlaza(ctx, x, sueloY) {
    const rx = Math.round(x);
    const ry = Math.round(sueloY);

    // Sombra bajo el banco
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fillRect(rx - 18, ry - 1, 36, 3);

    // Patas de hierro forjado
    ctx.fillStyle = '#121624';
    ctx.fillRect(rx - 17, ry - 14, 4, 14);
    ctx.fillRect(rx + 13, ry - 14, 4, 14);
    ctx.fillStyle = '#2d354d';
    ctx.fillRect(rx - 16, ry - 13, 1, 12);
    ctx.fillRect(rx + 14, ry - 13, 1, 12);

    // Respaldo y asiento de madera con volumen
    ctx.fillStyle = '#121421';
    ctx.fillRect(rx - 19, ry - 15, 38, 6);
    ctx.fillRect(rx - 19, ry - 10, 38, 5);
    ctx.fillStyle = '#6b422a';
    ctx.fillRect(rx - 18, ry - 14, 36, 4);
    ctx.fillRect(rx - 18, ry - 9, 36, 3);
    ctx.fillStyle = '#996240';
    ctx.fillRect(rx - 18, ry - 14, 36, 1);
    ctx.fillRect(rx - 18, ry - 9, 36, 1);
    ctx.fillStyle = '#4d2e1c';
    ctx.fillRect(rx - 18, ry - 11, 36, 1);
  }

  function dibujarArbolPlaza(ctx, x, sueloY, tiempo, conLuces) {
    const rx = Math.round(x);
    const ry = Math.round(sueloY);
    const brisa = Math.round(Math.sin(tiempo * 1.5 + rx * 0.04) * 1);

    // Sombra en la base
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(rx, ry + 1, 20, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tronco con corteza
    ctx.fillStyle = '#2b1b18';
    ctx.fillRect(rx - 5, ry - 39, 10, 39);
    ctx.fillStyle = '#3f2822';
    ctx.fillRect(rx - 4, ry - 38, 8, 38);
    ctx.fillStyle = '#5c3c33';
    ctx.fillRect(rx - 2, ry - 36, 2, 34);

    // Copa en 3 capas de sombreado
    ctx.fillStyle = '#0e2823';
    ctx.fillRect(rx - 27 + brisa, ry - 68, 54, 33);
    ctx.fillRect(rx - 19 + brisa, ry - 79, 38, 15);
    ctx.fillStyle = '#173e35';
    ctx.fillRect(rx - 25 + brisa, ry - 67, 50, 29);
    ctx.fillRect(rx - 17 + brisa, ry - 77, 34, 14);
    ctx.fillStyle = '#22594b';
    ctx.fillRect(rx - 21 + brisa, ry - 65, 42, 20);
    ctx.fillRect(rx - 13 + brisa, ry - 75, 26, 11);
    ctx.fillStyle = '#2e7361';
    ctx.fillRect(rx - 14 + brisa, ry - 74, 16, 4);
    ctx.fillRect(rx - 18 + brisa, ry - 63, 14, 4);

    if (conLuces) {
      const luces = [
        [-16, -58, '#ffd670', 'rgba(255, 214, 112, 0.32)'],
        [-6,  -66, '#ff6b6b', 'rgba(255, 107, 107, 0.30)'],
        [8,   -62, '#ffd670', 'rgba(255, 214, 112, 0.32)'],
        [16,  -54, '#7cc6ff', 'rgba(124, 198, 255, 0.30)'],
        [-12, -46, '#5ce1b8', 'rgba(92, 225, 184, 0.30)'],
        [2,   -48, '#ffd670', 'rgba(255, 214, 112, 0.32)'],
        [12,  -44, '#ff6b6b', 'rgba(255, 107, 107, 0.30)'],
        [-2,  -72, '#fff0b3', 'rgba(255, 240, 179, 0.35)']
      ];
      luces.forEach(([dx, dy, col, halo], idx) => {
        if (Math.sin(tiempo * 3.8 + rx + idx) > -0.35) {
          ctx.fillStyle = halo;
          ctx.fillRect(rx + dx + brisa - 1, ry + dy - 1, 4, 4);
          ctx.fillStyle = col;
          ctx.fillRect(rx + dx + brisa, ry + dy, 2, 2);
        }
      });
    }
  }

  function dibujarPortalViaje(ctx, x, sueloY, tiempo, texto) {
    const rx = Math.round(x);
    const ry = Math.round(sueloY);
    const floatY = Math.round(Math.sin(tiempo * 4) * 3);

    // Base luminosa en el suelo
    ctx.save();
    const baseGrad = ctx.createRadialGradient(rx, ry, 2, rx, ry, 24);
    baseGrad.addColorStop(0, 'rgba(255, 224, 128, 0.55)');
    baseGrad.addColorStop(1, 'rgba(255, 214, 112, 0)');
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Haz vertical luminoso
    const grad = ctx.createLinearGradient(rx, ry - 76, rx, ry);
    grad.addColorStop(0, 'rgba(255, 214, 112, 0)');
    grad.addColorStop(0.5, 'rgba(255, 214, 112, 0.16)');
    grad.addColorStop(1, 'rgba(255, 214, 112, 0.42)');
    ctx.fillStyle = grad;
    ctx.fillRect(rx - 18, ry - 76, 36, 76);

    // Chispas ascendentes dentro del portal
    for (let i = 0; i < 6; i++) {
      const ciclo = (tiempo * 0.7 + i * 0.19) % 1;
      const px = rx - 12 + ((i * 11) % 25);
      const py = Math.round(ry - 4 - ciclo * 62);
      ctx.globalAlpha = Math.sin(ciclo * Math.PI) * 0.9;
      ctx.fillStyle = i % 2 === 0 ? '#fff5c2' : '#ffd670';
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.restore();

    // Cartel flotante estilo RPG 16-bit
    ctx.font = 'bold 8px monospace';
    const ancho = Math.max(92, Math.round(ctx.measureText(texto).width + 18));
    const bx = Math.round(rx - ancho * 0.5);
    const by = ry - 66 + floatY;

    ctx.fillStyle = 'rgba(8, 10, 22, 0.6)';
    ctx.fillRect(bx + 2, by + 2, ancho, 20);
    ctx.fillStyle = '#151c38';
    ctx.fillRect(bx, by, ancho, 20);
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, ancho - 1, 19);
    ctx.strokeStyle = 'rgba(255, 214, 112, 0.35)';
    ctx.strokeRect(bx + 2.5, by + 2.5, ancho - 5, 15);

    // Piquito inferior apuntando al haz
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(rx - 3, by + 20, 6, 1);
    ctx.fillRect(rx - 2, by + 21, 4, 1);
    ctx.fillRect(rx - 1, by + 22, 2, 1);

    ctx.fillStyle = '#fff5cc';
    ctx.textAlign = 'center';
    ctx.fillText(texto, rx, by + 13);
  }

  function dibujarAtmosfera(ctx, viewW, viewH, tiempo, escena) {
    // Partículas ambientales muy sutiles (polvo cálido o brillos navideños flotando)
    const esFrio = Boolean(escena && escena.pasosNieve);
    ctx.save();
    PARTICULAS_AMB.forEach((p) => {
      const px = (((p.x + tiempo * p.velX) % viewW) + viewW) % viewW;
      const py = (((p.y + tiempo * p.velY) % (viewH - 30)) + (viewH - 30)) % (viewH - 30);
      const a = 0.10 + (Math.sin(tiempo * 2.1 + p.fase) * 0.5 + 0.5) * 0.18;
      ctx.globalAlpha = a;
      ctx.fillStyle = esFrio ? '#d8f1ff' : '#ffe8a8';
      ctx.fillRect(Math.round(px), Math.round(py), p.tam, p.tam);
    });

    // Viñeta cinematográfica suave en los bordes (da profundidad sin oscurecer el centro)
    const vig = ctx.createRadialGradient(
      viewW * 0.5, viewH * 0.48, Math.min(viewW, viewH) * 0.38,
      viewW * 0.5, viewH * 0.5, Math.max(viewW, viewH) * 0.72
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(5, 8, 20, 0.32)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  const mapa = {};
  const orden = [];

  const api = {
    ESTRELLAS,
    dibujarEstrellas,
    dibujarFarol,
    dibujarGuirnaldaNavidena,
    dibujarPalmera,
    dibujarBancoPlaza,
    dibujarArbolPlaza,
    dibujarPortalViaje,
    dibujarAtmosfera,
    registrarEscena(escena) {
      if (!escena || !escena.id) return;
      if (!mapa[escena.id]) {
        orden.push(escena.id);
      }
      mapa[escena.id] = escena;
      api[escena.id] = escena;
    },
    obtener(id) {
      return mapa[id] || null;
    },
    listar() {
      return orden.map((id) => mapa[id]);
    }
  };

  return api;
})();
