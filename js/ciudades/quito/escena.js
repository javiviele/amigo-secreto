window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const Escenas = window.JuegoNavidad.Escenas;
  const Sprites = window.JuegoNavidad.Sprites;
  const AudioMod = window.JuegoNavidad.Audio;
  const CONTORNO = Sprites.CONTORNO;

  const PUBLICO_PISTA = [
    { x: 326, camisa: '#ff5964', pelo: '#261d1c', fase: 0.0 },
    { x: 356, camisa: '#5ce1b8', pelo: '#3b2820', fase: 0.9 },
    { x: 382, camisa: '#ffd670', pelo: '#1d1924', fase: 1.7 },
    { x: 510, camisa: '#7cc6ff', pelo: '#2e1f1c', fase: 2.3 },
    { x: 538, camisa: '#ff85d0', pelo: '#1c1822', fase: 3.1 },
    { x: 566, camisa: '#a47cff', pelo: '#362620', fase: 4.0 }
  ];

  const IDS_EXCLUIDOS_FINAL = new Set([
    'carterista', 'coral', 'geto', 'taz', 'oz', 'nilo', 'koda', 'sam', 'gala', 'dash'
  ]);

  // Referencia viva del tema del Mundo Mágico para subir su volumen gradualmente (de baja a alta)
  const TEMA_MUNDO_MAGICO = {
    ms: 295,
    estiloMel: 'coro',
    campanaEnRitmo: true,
    volMel: 0.27,
    volBajo: 0.18,
    volNormal: 0.44,
    volDialogo: 0.26,
    melodia: [
      392, -1, 440, 392, 330, -1, -1, 0,
      392, -1, 440, 392, 330, -1, -1, 0,
      587, -1, 587, -1, 494, -1, -1, 0,
      523, -1, 523, -1, 392, -1, -1, 0,
      440, -1, 440, -1, 523, 494, 440, -1,
      392, -1, 440, 392, 330, -1, -1, 0,
      587, -1, 587, 659, 587, 494, 523, -1,
      392, -1, 330, -1, 262, -1, -1, 0
    ],
    armonia: [
      262, -1, 294, 262, 262, -1, -1, 0,
      262, -1, 294, 262, 262, -1, -1, 0,
      392, -1, 392, -1, 349, -1, -1, 0,
      330, -1, 330, -1, 262, -1, -1, 0,
      294, -1, 294, -1, 349, 330, 294, -1,
      262, -1, 294, 262, 262, -1, -1, 0,
      392, -1, 392, 440, 392, 349, 330, -1,
      262, -1, 247, -1, 196, -1, -1, 0
    ],
    bajo: [
      131, -1, -1, -1, 131, -1, -1, -1,
      131, -1, -1, -1, 131, -1, -1, -1,
      196, -1, -1, -1, 196, -1, -1, -1,
      131, -1, -1, -1, 131, -1, -1, -1,
      175, -1, -1, -1, 175, -1, -1, -1,
      131, -1, -1, -1, 131, -1, -1, -1,
      196, -1, -1, -1, 147, -1, -1, -1,
      196, -1, 147, -1, 131, -1, -1, -1
    ],
    ritmo: [1, 0, 0, 0, 0, 0, 0, 0],
    tipoRitmo: 'campana'
  };
  AudioMod.registrarTemas({ mundo_magico: TEMA_MUNDO_MAGICO });

  // =========================================================
  // 1. CINEMÁTICA FOOTLOOSE A PANTALLA COMPLETA (5 PLANOS)
  // =========================================================
  function dibujarEstrellaColgante(ctx, x, y, tam, tiempo, fase) {
    const osc = Math.sin(tiempo * 2.2 + fase) * 2.5;
    const sx = Math.round(x + osc);
    ctx.strokeStyle = 'rgba(255, 224, 140, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(sx, y);
    ctx.stroke();

    const br = Math.sin(tiempo * 5 + fase) > 0 ? '#fff6c8' : '#ffd670';
    ctx.fillStyle = br;
    ctx.fillRect(sx - tam, y - 1, tam * 2 + 1, 3);
    ctx.fillRect(sx - 1, y - tam, 3, tam * 2 + 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, y, 1, 1);
  }

  function dibujarConfetiBrillos(ctx, viewW, viewH, tiempo, cantidad, velocidad) {
    const colores = ['#ffd670', '#ff5ec4', '#5ce1e6', '#ffffff', '#ff7b54', '#a78bfa'];
    for (let i = 0; i < cantidad; i++) {
      const x = ((i * 73 + Math.sin(tiempo * 2.1 + i) * 18 + tiempo * (velocidad * 0.35)) % (viewW + 20)) - 10;
      const y = ((i * 41 + tiempo * (velocidad + (i % 5) * 9)) % (viewH + 16)) - 8;
      const w = (i % 3 === 0) ? 4 : 3;
      const h = Math.sin(tiempo * 9 + i) > 0 ? 2 : 4;
      ctx.fillStyle = colores[i % colores.length];
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    }
  }

  function dibujarSalonFootlooseBase(ctx, viewW, viewH, tiempo, panX, yHorizonte) {
    const hor = yHorizonte || 170;

    // Fondo cálido/nocturno de salón festivo estilo Footloose
    const fondo = ctx.createLinearGradient(0, 0, 0, hor);
    fondo.addColorStop(0, '#0a091f');
    fondo.addColorStop(0.45, '#241438');
    fondo.addColorStop(1, '#47224a');
    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, viewW, hor);

    // Vigas / arcos del salón en parallax
    ctx.save();
    const pasoArco = 96;
    const offArco = ((panX * 0.45) % pasoArco + pasoArco) % pasoArco;
    for (let ax = -pasoArco; ax < viewW + pasoArco; ax += pasoArco) {
      const rx = Math.round(ax - offArco);
      ctx.fillStyle = '#181029';
      ctx.fillRect(rx, 0, 12, hor);
      ctx.fillStyle = '#33204d';
      ctx.fillRect(rx + 2, 0, 3, hor);
      // Ventanal luminoso nocturno entre columnas
      ctx.fillStyle = 'rgba(255, 205, 130, 0.08)';
      ctx.fillRect(rx + 22, 34, 52, hor - 50);
    }
    ctx.restore();

    // Guirnaldas cálidas cruzando todo el techo
    const lucesCol = ['#ffd670', '#ff82c4', '#7ce0ff', '#fff0b8'];
    for (let fila = 0; fila < 2; fila++) {
      const yBase = 16 + fila * 22;
      ctx.strokeStyle = 'rgba(255, 224, 160, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= viewW; x += 16) {
        const sag = Math.sin(((x + panX * (0.3 + fila * 0.2)) / 80) * Math.PI) * 8;
        if (x === 0) ctx.moveTo(x, yBase + sag);
        else ctx.lineTo(x, yBase + sag);
      }
      ctx.stroke();

      for (let x = 8; x < viewW; x += 22) {
        const sag = Math.sin(((x + panX * (0.3 + fila * 0.2)) / 80) * Math.PI) * 8;
        const bx = x;
        const by = Math.round(yBase + sag);
        const col = lucesCol[(Math.floor(x / 22) + fila) % lucesCol.length];
        ctx.fillStyle = col;
        ctx.fillRect(bx - 1, by - 1, 3, 3);
      }
    }

    // Estrellas colgantes del salón
    for (let i = 0; i < 7; i++) {
      const ex = (((i * 88 - panX * 0.6) % (viewW + 40)) + (viewW + 40)) % (viewW + 40) - 20;
      const ey = 32 + (i % 3) * 18;
      dibujarEstrellaColgante(ctx, ex, ey, i % 2 === 0 ? 4 : 3, tiempo, i * 1.3);
    }

    // Haces de reflectores de fiesta barriendo la pista
    const focos = [
      { fx: viewW * 0.14, col: 'rgba(255, 214, 112, 0.20)', fase: 0.0 },
      { fx: viewW * 0.38, col: 'rgba(255, 94, 196, 0.20)', fase: 1.4 },
      { fx: viewW * 0.64, col: 'rgba(76, 224, 255, 0.20)', fase: 2.7 },
      { fx: viewW * 0.86, col: 'rgba(255, 162, 92, 0.20)', fase: 4.1 }
    ];
    focos.forEach((f) => {
      const barrido = Math.sin(tiempo * 3.4 + f.fase) * 85;
      ctx.fillStyle = f.col;
      ctx.beginPath();
      ctx.moveTo(f.fx, 0);
      ctx.lineTo(f.fx + barrido - 44, viewH);
      ctx.lineTo(f.fx + barrido + 44, viewH);
      ctx.closePath();
      ctx.fill();
    });

    // Pista de baile brillante (madera pulida con reflejos de luces)
    const suelo = ctx.createLinearGradient(0, hor, 0, viewH);
    suelo.addColorStop(0, '#2e1c38');
    suelo.addColorStop(0.35, '#422845');
    suelo.addColorStop(1, '#21142b');
    ctx.fillStyle = suelo;
    ctx.fillRect(0, hor, viewW, viewH - hor);

    // Línea luminosa del borde del salón
    ctx.fillStyle = 'rgba(255, 214, 112, 0.45)';
    ctx.fillRect(0, hor, viewW, 2);

    // Tablas / reflejos en perspectiva en la pista
    const offTabla = ((panX * 0.9) % 44 + 44) % 44;
    ctx.strokeStyle = 'rgba(255, 215, 165, 0.12)';
    ctx.lineWidth = 1;
    for (let tx = -44; tx < viewW + 44; tx += 44) {
      const topX = tx - offTabla;
      const botX = viewW * 0.5 + (topX - viewW * 0.5) * 1.9;
      ctx.beginPath();
      ctx.moveTo(topX, hor);
      ctx.lineTo(botX, viewH);
      ctx.stroke();
    }

    // Reflejos de colores bailando sobre la pista
    for (let i = 0; i < 4; i++) {
      const rx = viewW * (0.18 + i * 0.22) + Math.sin(tiempo * 3.2 + i * 1.5) * 34;
      const ry = hor + 28 + (i % 2) * 26;
      const gradR = ctx.createRadialGradient(rx, ry, 4, rx, ry, 46);
      gradR.addColorStop(0, i % 2 === 0 ? 'rgba(255, 214, 112, 0.22)' : 'rgba(255, 94, 196, 0.20)');
      gradR.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradR;
      ctx.fillRect(rx - 48, ry - 26, 96, 52);
    }
  }

  function dibujarBailarinMultitud(ctx, x, sueloY, escala, camisa, pelo, tiempo, fase, esPrimerPlano) {
    const salta = Math.abs(Math.sin(tiempo * 11.2 + fase)) * -9 * escala;
    const vaiven = Math.sin(tiempo * 5.6 + fase) * 5 * escala;
    const brazoIzq = Math.sin(tiempo * 11.2 + fase) > 0 ? -10 : -2;
    const brazoDer = Math.sin(tiempo * 11.2 + fase + 1.4) > 0 ? -10 : -2;

    ctx.save();
    ctx.translate(Math.round(x + vaiven), Math.round(sueloY + salta));
    ctx.scale(escala, escala);

    const colTraje = esPrimerPlano ? '#140f24' : camisa;
    const colPiel = esPrimerPlano ? '#2a1d36' : '#e6b89c';
    const colPelo = esPrimerPlano ? '#0d0917' : pelo;

    // Piernas en movimiento
    const paso = Math.sin(tiempo * 11.2 + fase) * 3;
    ctx.fillStyle = esPrimerPlano ? '#0c0814' : '#181c30';
    ctx.fillRect(-6, -18 + Math.max(0, paso), 5, 18);
    ctx.fillRect(1, -18 + Math.max(0, -paso), 5, 18);

    // Torso
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-9, -37, 18, 20);
    ctx.fillStyle = colTraje;
    ctx.fillRect(-8, -36, 16, 18);

    // Brillo de contorno (rim light) en primer plano para efecto cinematográfico
    if (esPrimerPlano) {
      ctx.fillStyle = 'rgba(255, 214, 112, 0.42)';
      ctx.fillRect(-8, -36, 2, 18);
      ctx.fillRect(6, -36, 2, 18);
    }

    // Brazos celebrando y aplaudiendo arriba
    ctx.fillStyle = colTraje;
    ctx.fillRect(-13, -34 + brazoIzq, 5, 13);
    ctx.fillRect(8, -34 + brazoDer, 5, 13);
    ctx.fillStyle = colPiel;
    ctx.fillRect(-13, -37 + brazoIzq, 4, 4);
    ctx.fillRect(9, -37 + brazoDer, 4, 4);

    // Cabeza
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-7, -51, 14, 14);
    ctx.fillStyle = colPiel;
    ctx.fillRect(-6, -50, 12, 12);
    ctx.fillStyle = colPelo;
    ctx.fillRect(-7, -52, 14, 7);

    if (esPrimerPlano) {
      ctx.fillStyle = 'rgba(255, 130, 210, 0.35)';
      ctx.fillRect(-7, -52, 14, 2);
    }

    ctx.restore();
  }

  // PLANO 1 (0.0 - 4.8 s): Cámara en movimiento atravesando a la multitud desenfrenada
  function dibujarPlanoMultitudMovimiento(ctx, viewW, viewH, t, tiempo) {
    const pan = t * 66;
    const bounceY = Math.abs(Math.sin(t * 9.2)) * -3.5;

    ctx.save();
    ctx.translate(0, Math.round(bounceY));
    dibujarSalonFootlooseBase(ctx, viewW, viewH, tiempo, pan, 168);

    // Al fondo en el centro de la pista, se divisa a Angelo y Paola encendiendo la fiesta
    const cxCentro = viewW * 0.56 - (t - 2.2) * 18;
    ctx.save();
    ctx.translate(Math.round(cxCentro), 184);
    ctx.scale(1.18, 1.18);
    Sprites.dibujarPersonaje(ctx, 'angelo', -26, 0, { dir: 1, tiempo: tiempo * 1.05, pose: 'bailando_show' });
    Sprites.dibujarPersonaje(ctx, 'paola', 26, 0, { dir: -1, tiempo: tiempo * 1.05, pose: 'bailando_show' });
    ctx.restore();

    // Capa intermedia: multitud bailando con locura por toda la pista
    const coloresGente = ['#ff5964', '#5ce1b8', '#ffd670', '#7cc6ff', '#ff85d0', '#a47cff', '#ff9f43', '#48dbfb'];
    const pelosGente = ['#261d1c', '#3d281f', '#1a1724', '#523626', '#1e1920'];
    const pasoMid = 64;
    for (let i = -1; i < 11; i++) {
      const bx = (((i * pasoMid - pan * 0.95) % (viewW + 140)) + (viewW + 140)) % (viewW + 140) - 70;
      const by = 204 + (i % 3) * 11;
      dibujarBailarinMultitud(
        ctx,
        bx,
        by,
        0.92 + (i % 2) * 0.14,
        coloresGente[(i + 8) % coloresGente.length],
        pelosGente[(i + 5) % pelosGente.length],
        tiempo,
        i * 1.1,
        false
      );
    }

    // Confeti atravesando las capas
    dibujarConfetiBrillos(ctx, viewW, viewH, tiempo, 32, 46);

    // Primer plano muy cercano (efecto cámara deslizándose ENTRE la gente)
    const pasoFg = 148;
    for (let i = 0; i < 6; i++) {
      const fx = (((i * pasoFg - pan * 2.15) % (viewW + 260)) + (viewW + 260)) % (viewW + 260) - 130;
      const fy = 286 + (i % 2) * 14;
      dibujarBailarinMultitud(
        ctx,
        fx,
        fy,
        2.15,
        '#140f24',
        '#0c0817',
        tiempo,
        i * 1.7 + 0.5,
        true
      );
    }

    ctx.restore();
  }

  // PLANO 2 (4.8 - 8.8 s): Close-up dinámico en movimiento sobre Angelo (deportivo/elegante sin lentes)
  function dibujarPlanoCloseupAngelo(ctx, viewW, viewH, tLocal, tiempo) {
    const pan = tLocal * 78;
    const zoom = 1.0 + Math.sin(tLocal * 1.4) * 0.06 + (tLocal / 4.0) * 0.08;
    const swX = Math.sin(tLocal * 3.1) * 14;
    const beat = Math.abs(Math.sin(tLocal * 9.2));

    ctx.save();
    dibujarSalonFootlooseBase(ctx, viewW, viewH, tiempo, pan, 198);

    // Gente animando y saltando detrás (en parallax rápido)
    const colBg = ['#ff5964', '#ffd670', '#5ce1b8', '#ff85d0', '#7cc6ff'];
    for (let i = 0; i < 8; i++) {
      const gx = (((i * 76 - pan * 1.15) % (viewW + 120)) + (viewW + 120)) % (viewW + 120) - 60;
      dibujarBailarinMultitud(ctx, gx, 224 + (i % 2) * 10, 0.82, colBg[i % colBg.length], '#1c1824', tiempo, i * 0.9, false);
    }

    // Angelo en gran close-up bailando con energía
    const cx = Math.round(viewW * 0.5 + swX);
    const cy = Math.round(viewH * 0.56 - beat * 8);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);

    // Halo de luz cálida detrás de Angelo
    const halo = ctx.createRadialGradient(0, -10, 12, 0, -10, 96);
    halo.addColorStop(0, 'rgba(255, 224, 130, 0.36)');
    halo.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -10, 96, 0, Math.PI * 2);
    ctx.fill();

    const P = 4; // Pixel art grande y súper nítido para close-up
    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };

    const fase = Math.floor((tLocal * 4.6) % 4);
    const inclinacion = Math.sin(tLocal * 6.0) * 0.055;
    ctx.rotate(inclinacion);

    // Brazos deportivos elegantes en coreografía Footloose
    if (fase === 0 || fase === 2) {
      // Brazo derecho arriba señalando / chasqueando, izquierdo flexionado al ritmo
      px(-16, 4, 5, 14, '#162138');
      px(-16, 16, 5, 4, '#f2c7ac');
      px(11, -13, 5, 18, '#223254');
      px(11, -13, 1.5, 18, '#3b517d');
      px(11, -18, 5, 5, '#f2c7ac');
      // Destello de chasquido sobre la mano
      px(12, -22, 3, 2, '#ffd670');
    } else {
      // Ambos brazos bombeando con flow
      px(-18, -3, 6, 13, '#162138');
      px(-19, -7, 5, 5, '#f2c7ac');
      px(12, -3, 6, 13, '#223254');
      px(14, -7, 5, 5, '#f2c7ac');
    }

    // Torso: chaqueta deportiva elegante azul marino abierta sobre camiseta blanca
    px(-12, 2, 24, 24, CONTORNO);
    px(-11, 3, 22, 22, '#223254');
    px(-11, 3, 4, 22, '#162138');
    px(7, 3, 4, 22, '#162138');
    // Camiseta blanca central
    px(-4.5, 3, 9, 22, '#f5f7fc');
    // Solapas / ribetes deportivos elegantes
    px(-6.5, 3, 2, 22, '#3b517d');
    px(4.5, 3, 2, 22, '#3b517d');
    // Cadenita plateada sobre la camiseta
    px(-3, 7, 6, 1, '#cfd9ed');

    // Cuello
    px(-3, -2, 6, 5, '#d6a489');
    px(-2.2, -1, 4.4, 4, '#f2c7ac');

    // Cabeza (afeitado, cejas marcadas, SIN lentes)
    px(-9, -20, 18, 19, CONTORNO);
    px(-8, -19, 16, 17, '#f2c7ac');
    px(-8, -19, 2.5, 17, '#d6a489');
    px(5.5, -19, 2.5, 17, '#d6a489');
    px(-5, -16, 10, 2.5, '#ffe2cc');

    // Cabello corto oscuro con degradado lateral y rizos al frente
    px(-9.5, -24, 19, 6.5, CONTORNO);
    px(-8.5, -23, 17, 5.5, '#1f1b1d');
    px(-6, -18, 4, 2, '#1f1b1d');
    px(0, -18, 5, 2.2, '#1f1b1d');
    px(-8.5, -18, 2, 4, '#3a3438');
    px(6.5, -18, 2, 4, '#3a3438');
    px(-5, -21.5, 8, 1.5, '#40373c');

    // Cejas definidas y ojos expresivos (SIN lentes)
    px(-6, -13.5, 4.5, 1.3, '#1f191a');
    px(1.5, -13.5, 4.5, 1.3, '#1f191a');

    // Ojos llenos de energía
    px(-5.5, -11.5, 4, 3.2, '#ffffff');
    px(-4, -10.8, 2.4, 2.4, '#181824');
    px(-4, -10.8, 1, 1, '#ffffff');
    px(1.5, -11.5, 4, 3.2, '#ffffff');
    px(3, -10.8, 2.4, 2.4, '#181824');
    px(3, -10.8, 1, 1, '#ffffff');

    // Gran sonrisa cantando/bailando Footloose
    px(-4, -6, 8, fase % 2 === 0 ? 3.2 : 2.2, '#7a2534');
    px(-3.2, -5.8, 6.4, 1.1, '#ffffff');

    ctx.restore();

    dibujarConfetiBrillos(ctx, viewW, viewH, tiempo, 28, 52);
    ctx.restore();
  }

  // PLANO 3 (8.8 - 12.8 s): Close-up dinámico en movimiento sobre Paola (total black + cola alta)
  function dibujarPlanoCloseupPaola(ctx, viewW, viewH, tLocal, tiempo) {
    const pan = -tLocal * 78;
    const zoom = 1.0 + Math.sin(tLocal * 1.6 + 1) * 0.06 + (tLocal / 4.0) * 0.08;
    const swX = Math.sin(tLocal * 3.3 + 0.8) * 14;
    const beat = Math.abs(Math.sin(tLocal * 9.2 + 0.4));

    ctx.save();
    dibujarSalonFootlooseBase(ctx, viewW, viewH, tiempo, pan, 198);

    // Gente detrás aplaudiendo y acompañando
    const colBg = ['#5ce1b8', '#ff85d0', '#ffd670', '#7cc6ff', '#ff5964'];
    for (let i = 0; i < 8; i++) {
      const gx = (((i * 76 - pan * 1.15) % (viewW + 120)) + (viewW + 120)) % (viewW + 120) - 60;
      dibujarBailarinMultitud(ctx, gx, 224 + (i % 2) * 10, 0.82, colBg[i % colBg.length], '#221922', tiempo, i * 1.2, false);
    }

    const cx = Math.round(viewW * 0.5 + swX);
    const cy = Math.round(viewH * 0.57 - beat * 8);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);

    // Halo magenta/dorado elegante detrás de Paola
    const halo = ctx.createRadialGradient(0, -10, 12, 0, -10, 96);
    halo.addColorStop(0, 'rgba(255, 130, 210, 0.34)');
    halo.addColorStop(1, 'rgba(255, 130, 210, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -10, 96, 0, Math.PI * 2);
    ctx.fill();

    const P = 4;
    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };

    const fase = Math.floor((tLocal * 4.6 + 1) % 4);
    const inclinacion = Math.sin(tLocal * 6.0 + 1.2) * 0.06;
    ctx.rotate(inclinacion);

    // Cola de caballo alta moviéndose con el baile detrás de la cabeza
    const colaSwing = Math.sin(tLocal * 9.2) * 3.2;
    px(-7 + colaSwing * 0.4, -31, 14, 9, CONTORNO);
    px(-6 + colaSwing * 0.4, -30, 12, 7.5, '#1d181c');
    px(-10 + colaSwing, -24, 6, 13, '#1d181c');
    px(4 + colaSwing, -24, 6, 13, '#1d181c');
    px(-3.5, -24.5, 7, 1.8, '#cfd8e8'); // colita plateada

    // Brazos descubiertos (top halter negro) moviéndose con estilo
    if (fase === 0 || fase === 2) {
      px(-16, -9, 4.5, 15, '#d4a38a');
      px(-16, -13, 4.5, 4.5, '#f3c9b0');
      px(11.5, 5, 4.5, 13, '#f3c9b0');
    } else {
      px(-16, 5, 4.5, 13, '#d4a38a');
      px(11.5, -9, 4.5, 15, '#f3c9b0');
      px(11.5, -13, 4.5, 4.5, '#ffe4cf');
    }

    // Hombros descubiertos + top halter negro
    px(-11.5, 3, 23, 22, CONTORNO);
    px(-10.5, 4, 21, 20, '#f3c9b0');
    px(-10.5, 4, 3.5, 20, '#d4a38a');
    px(7, 4, 3.5, 20, '#d4a38a');
    // Tela top halter negra
    px(-7, 4.5, 14, 19.5, '#171922');
    px(-4.5, 2, 9, 3.2, '#171922');
    px(-6, 6, 2, 16, '#262938');

    // Cuello + gargantilla plateada
    px(-3, -2, 6, 5, '#d4a38a');
    px(-2.2, -1, 4.4, 4, '#f3c9b0');
    px(-4, 0.8, 8, 1.4, '#e6eefc');

    // Cabeza
    px(-9, -20, 18, 18.5, CONTORNO);
    px(-8, -19, 16, 16.5, '#f3c9b0');
    px(-8, -19, 2.5, 16.5, '#d4a38a');
    px(5.5, -19, 2.5, 16.5, '#d4a38a');
    px(-5, -16, 10, 2.5, '#ffe4cf');

    // Cabello recogido tirante hacia arriba
    px(-9.5, -22.5, 19, 5.5, CONTORNO);
    px(-8.5, -21.5, 17, 4.5, '#1d181c');
    px(-8.5, -17.5, 2.2, 5, '#1d181c');
    px(6.3, -17.5, 2.2, 5, '#1d181c');
    px(-4.5, -20, 9, 1.4, '#433840');

    // Cejas y ojos expresivos
    px(-6, -13.2, 4.5, 1.0, '#1d181c');
    px(1.5, -13.2, 4.5, 1.0, '#1d181c');

    px(-5.5, -11.5, 4, 3.2, '#ffffff');
    px(-4, -10.8, 2.4, 2.4, '#181824');
    px(-4, -10.8, 1, 1, '#ffffff');
    px(1.5, -11.5, 4, 3.2, '#ffffff');
    px(3, -10.8, 2.4, 2.4, '#181824');
    px(3, -10.8, 1, 1, '#ffffff');

    // Labios rojos sonriendo a tope
    px(-4.2, -6, 8.4, fase % 2 === 0 ? 3.2 : 2.3, '#d92638');
    px(-3, -5.2, 6, 1.0, '#ffffff');

    ctx.restore();

    dibujarConfetiBrillos(ctx, viewW, viewH, tiempo, 28, 52);
    ctx.restore();
  }

  // PLANO 4 (12.8 - 16.2 s): Plano raso de pies zapateando estilo Footloose
  function dibujarPlanoPiesFootloose(ctx, viewW, viewH, tLocal, tiempo) {
    const pan = tLocal * 88;
    const stomp = Math.abs(Math.sin(tLocal * 10.5));
    const shakeY = stomp < 0.16 ? 2.5 : 0;

    ctx.save();
    ctx.translate(0, Math.round(shakeY));

    // Cámara baja: el horizonte queda muy arriba (y = 86) y la pista brillante ocupa toda la pantalla
    dibujarSalonFootlooseBase(ctx, viewW, viewH, tiempo, pan, 86);

    // Pies del público bailando en segundo plano sobre la pista
    for (let i = 0; i < 9; i++) {
      const px = (((i * 66 - pan * 0.85) % (viewW + 100)) + (viewW + 100)) % (viewW + 100) - 50;
      const py = 128 + (i % 2) * 14;
      const up = Math.abs(Math.sin(tiempo * 11 + i)) * -10;
      ctx.fillStyle = '#181c30';
      ctx.fillRect(Math.round(px - 10), Math.round(py - 46 + up), 8, 42);
      ctx.fillRect(Math.round(px + 2), Math.round(py - 46 - up * 0.5), 8, 42);
      ctx.fillStyle = i % 2 === 0 ? '#e6ebf5' : '#2b2238';
      ctx.fillRect(Math.round(px - 11), Math.round(py - 6 + up), 13, 7);
      ctx.fillRect(Math.round(px + 1), Math.round(py - 6 - up * 0.5), 13, 7);
    }

    // --- PRIMER PLANO: Zapatillas blancas de Angelo (izquierda-centro) ---
    const ax = Math.round(viewW * 0.34 + Math.sin(tLocal * 5.2) * 18);
    const ay = 224;
    const kickA = Math.max(0, Math.sin(tLocal * 10.5));
    const stepA = Math.max(0, -Math.sin(tLocal * 10.5));

    // Pierna trasera Angelo (pantalón oscuro entallado + sneaker blanco)
    ctx.fillStyle = '#191d2b';
    ctx.fillRect(ax - 34, 48, 22, 160 - Math.round(stepA * 18));
    ctx.fillStyle = '#f2f4fa';
    ctx.fillRect(ax - 36, 202 - Math.round(stepA * 18), 38, 18);
    ctx.fillStyle = '#c5cfe0';
    ctx.fillRect(ax - 36, 215 - Math.round(stepA * 18), 38, 5);
    ctx.fillStyle = '#223254';
    ctx.fillRect(ax - 24, 206 - Math.round(stepA * 18), 14, 4);

    // Pierna delantera Angelo haciendo patada Footloose
    ctx.save();
    ctx.translate(ax + 16, 150);
    ctx.rotate(-kickA * 0.38);
    ctx.fillStyle = '#232736';
    ctx.fillRect(-11, -104, 23, 156);
    ctx.fillStyle = '#333a4f';
    ctx.fillRect(-6, -104, 6, 156);
    // Sneaker blanco con suela y detalle azul marino
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-14, 48, 46, 22);
    ctx.fillStyle = '#f5f7fc';
    ctx.fillRect(-12, 50, 42, 18);
    ctx.fillStyle = '#c5cfe0';
    ctx.fillRect(-12, 63, 42, 5);
    ctx.fillStyle = '#223254';
    ctx.fillRect(2, 54, 16, 4);
    ctx.restore();

    // --- PRIMER PLANO: Pasos de Paola (derecha-centro, falda negra + zapatos negros) ---
    const pxBase = Math.round(viewW * 0.67 - Math.sin(tLocal * 5.2 + 0.5) * 18);
    const kickP = Math.max(0, Math.sin(tLocal * 10.5 + 1.5));
    const stepP = Math.max(0, -Math.sin(tLocal * 10.5 + 1.5));

    // Piernas de Paola
    ctx.fillStyle = '#d4a38a';
    ctx.fillRect(pxBase - 24, 96, 15, 110 - Math.round(stepP * 16));
    ctx.fillStyle = '#f3c9b0';
    ctx.fillRect(pxBase + 8, 96 - Math.round(kickP * 24), 15, 108);

    // Dobladillo de falda negra moviéndose arriba
    ctx.fillStyle = '#171922';
    ctx.fillRect(pxBase - 38, 20, 74, 82);
    ctx.fillStyle = '#2a2e3d';
    ctx.fillRect(pxBase - 38, 92, 74, 8);

    // Zapatos negros elegantes de Paola
    ctx.fillStyle = '#12131a';
    ctx.fillRect(pxBase - 30, 202 - Math.round(stepP * 16), 30, 14);
    ctx.fillStyle = '#484f69';
    ctx.fillRect(pxBase - 26, 204 - Math.round(stepP * 16), 10, 3);

    ctx.fillStyle = '#12131a';
    ctx.fillRect(pxBase + 2, 198 - Math.round(kickP * 24), 32, 14);
    ctx.fillStyle = '#484f69';
    ctx.fillRect(pxBase + 6, 200 - Math.round(kickP * 24), 10, 3);

    // Chispas y destellos al golpear la pista brillante
    if (stomp < 0.25) {
      for (let i = 0; i < 8; i++) {
        const sx = (i < 4 ? ax : pxBase) + (Math.sin(tiempo * 40 + i * 3) * 34);
        const sy = ay - 6 - (i % 3) * 7;
        ctx.fillStyle = i % 2 === 0 ? '#ffd670' : '#ffffff';
        ctx.fillRect(Math.round(sx), Math.round(sy), 4, 4);
      }
    }

    dibujarConfetiBrillos(ctx, viewW, viewH, tiempo, 22, 60);
    ctx.restore();
  }

  // PLANO 5 (16.2 - 20.8 s): Clímax en dúo (Angelo y Paola juntos) + Portal de Luis abriéndose
  function dibujarPlanoClimaxDuo(ctx, viewW, viewH, tLocal, tiempo, escalaPortal) {
    const pan = Math.sin(tLocal * 1.8) * 32;
    const zoom = 1.48 + Math.min(0.22, tLocal * 0.055);
    const bounceY = Math.abs(Math.sin(tLocal * 10.2)) * -3;

    ctx.save();
    ctx.translate(0, Math.round(bounceY));
    dibujarSalonFootlooseBase(ctx, viewW, viewH, tiempo, pan, 174);

    // Gente formando un semicírculo detrás aplaudiendo y saltando
    const colBg = ['#ff5964', '#5ce1b8', '#ffd670', '#7cc6ff', '#ff85d0', '#a47cff'];
    const posiciones = [-175, -135, -96, 96, 135, 175];
    posiciones.forEach((dx, idx) => {
      dibujarBailarinMultitud(
        ctx,
        viewW * 0.5 + dx - pan * 0.35,
        200 + (idx % 2) * 8,
        0.95,
        colBg[idx % colBg.length],
        idx % 2 === 0 ? '#1e1924' : '#3a271f',
        tiempo,
        idx * 1.1,
        false
      );
    });

    // Angelo y Paola juntos en plano medio-cercano tirando los mejores pasos sincronizados
    ctx.save();
    ctx.translate(Math.round(viewW * 0.5 - pan * 0.2), 232);
    ctx.scale(zoom, zoom);

    // Brillo de pista bajo ellos
    const spot = ctx.createRadialGradient(0, -4, 6, 0, -4, 64);
    spot.addColorStop(0, 'rgba(255, 224, 130, 0.35)');
    spot.addColorStop(1, 'rgba(255, 224, 130, 0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.ellipse(0, -2, 64, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Si el portal está abriéndose en medio, se dibuja justo entre Angelo y Paola
    if (escalaPortal > 0.02) {
      dibujarPortalLlegadaQuito(ctx, 0, -34, tiempo, escalaPortal * 1.15);
    }

    Sprites.dibujarPersonaje(ctx, 'angelo', -36, 0, {
      dir: 1,
      tiempo: tiempo * 1.08,
      pose: 'bailando_show'
    });
    Sprites.dibujarPersonaje(ctx, 'paola', 36, 0, {
      dir: -1,
      tiempo: tiempo * 1.08,
      pose: 'bailando_show'
    });
    ctx.restore();

    // Lluvia intensa de confeti en el clímax
    dibujarConfetiBrillos(ctx, viewW, viewH, tiempo, 46, 62);
    ctx.restore();
  }

  // =========================================================
  // 2. UTILIDADES VISUALES DE QUITO (PISTA SIN TARIMA, PORTAL, HUMITO)
  // =========================================================
  function dibujarPublicoPista(ctx, camX, tiempo, modoPublico, opacidad, huida) {
    if (opacidad <= 0.02) return;
    const gritos = ['¡AHH!', '¡¿QUÉ?!', '¡UN PORTAL!', '¡AUXILIO!', '?!', '¡CORRAN!'];
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, opacidad));

    PUBLICO_PISTA.forEach((p, idx) => {
      const dirHuida = p.x < 445 ? -1 : 1;
      const asustado = modoPublico === 'asustado' || modoPublico === 'congelado';
      const temblorX = asustado ? Math.round(Math.sin(tiempo * 34 + idx * 2.1) * 1.8) : 0;
      const saltoSusto = asustado ? Math.round(Math.abs(Math.sin(tiempo * 14 + idx * 1.3)) * -4) : 0;
      const sx = Math.round(p.x + dirHuida * (huida || 0) - camX + temblorX);
      const sy = 216 + saltoSusto;
      const brazos = asustado ? -5 : 2;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
      ctx.beginPath();
      ctx.ellipse(sx, 216, 8, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1b2033';
      ctx.fillRect(sx - 4, sy - 10, 3, 10);
      ctx.fillRect(sx + 1, sy - 10, 3, 10);
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(sx - 6, sy - 21, 12, 12);
      ctx.fillStyle = p.camisa;
      ctx.fillRect(sx - 5, sy - 20, 10, 10);
      ctx.fillStyle = p.camisa;
      ctx.fillRect(sx - 8, sy - 19 + brazos, 3, 7);
      ctx.fillRect(sx + 5, sy - 19 + brazos, 3, 7);
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(sx - 5, sy - 30, 10, 9);
      ctx.fillStyle = '#e5b99b';
      ctx.fillRect(sx - 4, sy - 29, 8, 7);
      ctx.fillStyle = p.pelo;
      ctx.fillRect(sx - 5, sy - 30, 10, 6);

      if (asustado) {
        ctx.fillStyle = idx % 2 === 0 ? '#ffd670' : '#ff8c94';
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(gritos[idx % gritos.length], sx, sy - 35);
      }
    });

    ctx.restore();
  }

  // Fuegos artificiales para la revelación de Angelo
  function crearExplosionFuego(viewW) {
    const colores = ['#ffd670', '#ff5964', '#5ce1b8', '#7cc6ff', '#ff7ae5', '#b8ff66'];
    const cx = 56 + Math.random() * Math.max(120, (viewW || 480) - 112);
    const cy = 28 + Math.random() * 78;
    const color = colores[Math.floor(Math.random() * colores.length)];
    const color2 = colores[Math.floor(Math.random() * colores.length)];
    const particulas = [];
    const total = 22;
    for (let i = 0; i < total; i++) {
      const ang = (i / total) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const vel = 28 + Math.random() * 54;
      particulas.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        vida: 0.75 + Math.random() * 0.45,
        maxVida: 1.2,
        color: i % 3 === 0 ? color2 : color,
        tam: i % 4 === 0 ? 3 : 2
      });
    }
    return particulas;
  }

  function actualizarFuegosArtificiales(estado, dt, AudioMod) {
    const lista = estado.extrasEscena.fuegosArtificiales;
    if (!lista) return;

    if (estado.extrasEscena.celebracionActiva) {
      estado.extrasEscena.timerFuegos = (estado.extrasEscena.timerFuegos || 0) - dt;
      if (estado.extrasEscena.timerFuegos <= 0) {
        estado.extrasEscena.timerFuegos = 0.48 + Math.random() * 0.28;
        lista.push(...crearExplosionFuego(estado.viewW));
        estado.shake = Math.max(estado.shake || 0, 0.16);
        if (AudioMod) AudioMod.reproducirEfecto('explosion_fuego');
      }
    }

    for (let i = lista.length - 1; i >= 0; i--) {
      const p = lista[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 42 * dt;
      p.vx *= 0.985;
      p.vida -= dt;
      if (p.vida <= 0) {
        lista.splice(i, 1);
      }
    }
  }

  function dibujarFuegosArtificiales(ctx, lista) {
    if (!lista || !lista.length) return;
    ctx.save();
    lista.forEach((p) => {
      const a = Math.max(0, Math.min(1, p.vida / p.maxVida));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.tam, p.tam);
    });
    ctx.restore();
  }

  function dibujarPortalLlegadaQuito(ctx, sx, yCentro, tiempo, escala) {
    const sc = Math.max(0.05, Math.min(1.25, escala));
    const cx = Math.round(sx);
    const cy = Math.round(yCentro);
    const rx = 20 * sc;
    const ry = 30 * sc;

    ctx.save();
    const halo = ctx.createRadialGradient(cx, cy, 3 * sc, cx, cy, 46 * sc);
    halo.addColorStop(0, 'rgba(255, 214, 112, 0.70)');
    halo.addColorStop(0.55, 'rgba(170, 92, 255, 0.48)');
    halo.addColorStop(1, 'rgba(92, 225, 184, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 46 * sc, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffd670';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 2.5, ry + 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7338c2';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#150e2b';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const ang = tiempo * 5.2 + (i / 6) * Math.PI * 2;
      const px = cx + Math.cos(ang) * rx * 0.72;
      const py = cy + Math.sin(ang) * ry * 0.72;
      ctx.fillStyle = i % 2 === 0 ? '#ffd670' : '#5ce1b8';
      ctx.fillRect(Math.round(px - 1.5), Math.round(py - 1.5), 3, 3);
    }
    ctx.restore();
  }

  function dibujarCajaEnVuelo(ctx, sx, sy) {
    const x = Math.round(sx);
    const y = Math.round(sy);
    ctx.save();
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(x - 7, y - 6, 14, 12);
    ctx.fillStyle = '#d93043';
    ctx.fillRect(x - 6, y - 5, 12, 10);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(x - 1, y - 5, 2, 10);
    ctx.fillRect(x - 6, y - 1, 12, 2);
    ctx.fillRect(x - 3, y - 8, 6, 3);
    ctx.restore();
  }

  // Humito aromático solemne subiendo de la botella y recubriendo suavemente la pantalla sobre los personajes
  function dibujarHumitoPantalla(ctx, viewW, viewH, origenX, origenY, tiempo, intensidad) {
    if (intensidad <= 0.01) return;
    const a = Math.max(0, Math.min(1, intensidad));

    ctx.save();

    // 1. Velo atmosférico luminoso y suave que va envolviendo toda la pantalla
    const velo = ctx.createRadialGradient(origenX, origenY, 12, viewW * 0.5, viewH * 0.45, Math.max(viewW, viewH) * 0.85);
    velo.addColorStop(0, `rgba(255, 240, 178, ${0.26 * a})`);
    velo.addColorStop(0.45, `rgba(170, 238, 224, ${0.22 * a})`);
    velo.addColorStop(1, `rgba(195, 225, 255, ${0.18 * a})`);
    ctx.fillStyle = velo;
    ctx.fillRect(0, 0, viewW, viewH);

    // 2. Columnas de humito naciendo directo de la botella en la mano de Angelo
    for (let i = 0; i < 16; i++) {
      const ciclo = ((tiempo * 0.34 + i * 0.13) % 1);
      const spread = (i % 2 === 0 ? 1 : -1) * (8 + ciclo * 90) + Math.sin(tiempo * 1.4 + i * 1.9) * (12 + ciclo * 24);
      const px = origenX + spread * (0.45 + a * 0.55);
      const py = origenY - ciclo * (135 + (i % 3) * 28);
      const rad = (7 + ciclo * 30) * (0.55 + a * 0.45);
      const alpha = Math.sin(ciclo * Math.PI) * 0.28 * a;

      const nube = ctx.createRadialGradient(px, py, 2, px, py, rad);
      if (i % 3 === 0) {
        nube.addColorStop(0, `rgba(255, 236, 168, ${alpha})`);
        nube.addColorStop(1, 'rgba(255, 236, 168, 0)');
      } else if (i % 3 === 1) {
        nube.addColorStop(0, `rgba(165, 245, 228, ${alpha})`);
        nube.addColorStop(1, 'rgba(165, 245, 228, 0)');
      } else {
        nube.addColorStop(0, `rgba(232, 244, 255, ${alpha})`);
        nube.addColorStop(1, 'rgba(232, 244, 255, 0)');
      }
      ctx.fillStyle = nube;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Nubes de bruma flotando suavemente por toda la pantalla al cubrirla
    if (a > 0.25) {
      const factor = (a - 0.25) / 0.75;
      for (let i = 0; i < 12; i++) {
        const bx = ((i * 89 + tiempo * (11 + (i % 3) * 4)) % (viewW + 120)) - 60;
        const by = 26 + ((i * 47) % (viewH - 52)) + Math.sin(tiempo * 0.9 + i) * 10;
        const rad = 34 + (i % 4) * 14;
        const gradB = ctx.createRadialGradient(bx, by, 4, bx, by, rad);
        gradB.addColorStop(0, i % 2 === 0
          ? `rgba(255, 242, 196, ${0.19 * factor})`
          : `rgba(176, 242, 234, ${0.18 * factor})`);
        gradB.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gradB;
        ctx.beginPath();
        ctx.arc(bx, by, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Destellitos sutiles de fragancia flotando en el aire
    for (let i = 0; i < 14; i++) {
      const sx = ((i * 61 + Math.sin(tiempo * 1.1 + i) * 26) % viewW + viewW) % viewW;
      const sy = ((viewH - ((tiempo * 18 + i * 33) % viewH)) + viewH) % viewH;
      const br = (Math.sin(tiempo * 4 + i * 1.7) * 0.5 + 0.5) * 0.75 * a;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255, 244, 192, ${br})` : `rgba(210, 255, 248, ${br})`;
      ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
    }

    ctx.restore();
  }

  // =========================================================
  // 3. MUNDO MÁGICO: HORIZONTE DE 4 PAÍSES + TODOS JUNTOS
  // =========================================================
  function construirElencoReunion() {
    const vistos = new Set();

    function recogerDeEscena(idEscena) {
      const sc = Escenas.obtener(idEscena);
      if (!sc || !sc.npcs) return [];
      const lista = [];
      sc.npcs.forEach((npc) => {
        if (IDS_EXCLUIDOS_FINAL.has(npc.id)) return;
        if (vistos.has(npc.id)) return;
        if (!Sprites.obtenerFicha(npc.id)) return;
        vistos.add(npc.id);
        lista.push(npc.id);
      });
      return lista;
    }

    ['javi', 'angelo', 'paola'].forEach((id) => vistos.add(id));

    const bqto = recogerDeEscena('barquisimeto'); // Sorelys
    const paris = recogerDeEscena('paris');       // Lucianna, Kevin, Adrián
    const merida = recogerDeEscena('merida');     // Rossana, Sofía, Camila, Viviana, Ricardo, CF, Gianna
    const torino = recogerDeEscena('torino');     // Fabiana, Fabrizio, Soliana, Luis, Dani

    // Javi, Angelo y Paola permanecen en su lugar exacto de Quito; París (Adrián, Kevin, Luci) queda cerca de Angelo hacia el centro
    const parisOrden = ['adrian', 'kevin', 'luci'].filter((id) => paris.includes(id));
    paris.forEach((id) => { if (!parisOrden.includes(id)) parisOrden.push(id); });

    const ordenVisual = [
      // Mérida (izquierda)
      ...merida.map((id, i) => ({
        id,
        x: 104 + i * 24,
        dir: i % 2 === 0 ? 1 : -1,
        yaVisible: false,
        pose: i % 2 === 0 ? 'feliz' : 'normal'
      })),
      // París (centro-izquierda, justo al lado de Angelo)
      ...parisOrden.map((id, i) => ({
        id,
        x: 294 + i * 33,
        dir: id === 'luci' ? -1 : 1,
        yaVisible: false,
        pose: id === 'luci' ? 'feliz' : 'normal'
      })),
      // Núcleo central (ya presentes, sin salto de posición respecto a Quito)
      { id: 'angelo', x: 398, dir: 1,  yaVisible: true, pose: 'feliz' },
      { id: 'javi',   x: 445, dir: 1,  yaVisible: true, pose: 'feliz' },
      // Sorelys aparece justo al lado de Javi
      ...bqto.map((id, i) => ({
        id,
        x: 472 + i * 24,
        dir: -1,
        yaVisible: false,
        pose: 'feliz'
      })),
      { id: 'paola',  x: 500, dir: -1, yaVisible: true, pose: 'feliz' },
      // Torino (derecha)
      ...torino.map((id, i) => ({
        id,
        x: 544 + i * 34,
        dir: i % 2 === 0 ? 1 : -1,
        yaVisible: false,
        pose: id === 'luis' ? 'guitarra' : (i % 2 === 0 ? 'feliz' : 'normal')
      }))
    ];

    return ordenVisual.map((m, idx) => ({
      id: m.id,
      x: m.x,
      dir: m.dir,
      yaVisible: m.yaVisible,
      pose: m.pose,
      fase: idx * 0.85
    }));
  }

  function dibujarFondoQuitoNormal(ctx, camX, tiempo, anchoMundo) {
    // 1. Cielo nocturno andino de Quito
    const cielo = ctx.createLinearGradient(0, 0, 0, 220);
    cielo.addColorStop(0, '#070b1e');
    cielo.addColorStop(0.55, '#171f42');
    cielo.addColorStop(1, '#2d2b52');
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, 480, 220);

    Escenas.dibujarEstrellas(ctx, tiempo, 118);

    // Luna llena suave
    const lunaX = 390 - camX * 0.04;
    ctx.fillStyle = 'rgba(255, 242, 205, 0.24)';
    ctx.beginPath();
    ctx.arc(lunaX, 34, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(lunaX, 34, 8, 0, Math.PI * 2);
    ctx.fill();

    // 2. Volcán Pichincha y El Panecillo en parallax lejano
    ctx.save();
    ctx.translate(-Math.round(camX * 0.16), 0);

    ctx.fillStyle = '#182140';
    ctx.beginPath();
    ctx.moveTo(-20, 220);
    ctx.lineTo(70, 128);
    ctx.lineTo(180, 96);
    ctx.lineTo(295, 144);
    ctx.lineTo(420, 120);
    ctx.lineTo(560, 148);
    ctx.lineTo(680, 220);
    ctx.fill();

    // Cerro El Panecillo + Virgen alada iluminada
    const px = 385;
    ctx.fillStyle = '#20284a';
    ctx.beginPath();
    ctx.arc(px, 218, 56, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#5f688a';
    ctx.fillRect(px - 6, 144, 12, 20);
    ctx.fillStyle = '#fff0c4';
    ctx.fillRect(px - 3, 128, 6, 16);
    ctx.fillRect(px - 10, 132, 20, 4);
    ctx.fillRect(px - 2, 124, 4, 4);
    ctx.restore();

    // 3. Luces del valle de Quito titilando
    ctx.save();
    ctx.translate(-Math.round(camX * 0.35), 0);
    ctx.fillStyle = '#121730';
    ctx.fillRect(0, 172, 760, 48);

    for (let i = 0; i < 95; i++) {
      const lx = (i * 29) % 740;
      const ly = 178 + ((i * 17) % 34);
      if (Math.sin(tiempo * 2.5 + i) <= -0.4) continue;
      ctx.fillStyle = i % 5 === 0 ? '#7ce0ff' : (i % 3 === 0 ? '#ffcf70' : '#fff0c4');
      ctx.fillRect(lx, ly, 2, 1);
    }
    ctx.restore();

    // 4. Primer plano: Terraza-pista nocturna de Quito (SIN tarima), luces cálidas y letrero
    ctx.save();
    ctx.translate(-Math.round(camX), 0);

    // Barandal del mirador-pista
    ctx.fillStyle = '#262d47';
    ctx.fillRect(0, 198, anchoMundo, 3);
    for (let bx = 10; bx < anchoMundo; bx += 28) {
      ctx.fillRect(bx, 198, 3, 22);
    }

    // Pista de baile pulida a nivel del suelo (sin tarima)
    ctx.fillStyle = '#261e36';
    ctx.fillRect(0, 220, anchoMundo, 50);
    ctx.fillStyle = '#59486e';
    ctx.fillRect(0, 217, anchoMundo, 4);
    ctx.fillStyle = '#9982b8';
    ctx.fillRect(0, 217, anchoMundo, 1);

    // Zona central de pista pulida con brillo cálido sutil
    ctx.fillStyle = '#332545';
    ctx.fillRect(300, 221, 290, 49);
    ctx.fillStyle = 'rgba(255, 214, 112, 0.22)';
    ctx.fillRect(300, 220, 290, 2);

    // Postes con guirnaldas festivas sobre la pista
    const postes = [160, 310, 580, 730];
    postes.forEach((fx) => Escenas.dibujarFarol(ctx, fx, 220, tiempo, '#ffebb3'));
    Escenas.dibujarGuirnaldaNavidena(ctx, 310, 580, 152, tiempo);
    Escenas.dibujarGuirnaldaNavidena(ctx, 160, 310, 164, tiempo);
    Escenas.dibujarGuirnaldaNavidena(ctx, 580, 730, 164, tiempo);

    // Letrero de Quito con bandera de Ecuador
    ctx.fillStyle = '#151c36';
    ctx.fillRect(202, 176, 96, 16);
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 1;
    ctx.strokeRect(202.5, 176.5, 95, 15);
    ctx.fillStyle = '#4d3a2c';
    ctx.fillRect(248, 192, 4, 28);
    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 6.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('QUITO • MITAD DEL MUNDO', 250, 187);

    ctx.fillStyle = '#ffd633';
    ctx.fillRect(238, 169, 24, 3);
    ctx.fillStyle = '#1f5cd6';
    ctx.fillRect(238, 172, 24, 2);
    ctx.fillStyle = '#d92b3a';
    ctx.fillRect(238, 174, 24, 2);

    ctx.restore();
  }

  function dibujarFondoMundoMagico(ctx, camX, tiempo, anchoMundo) {
    // 1. Cielo nocturno mágico con aurora cálida
    const cielo = ctx.createLinearGradient(0, 0, 0, 222);
    cielo.addColorStop(0, '#070a1f');
    cielo.addColorStop(0.38, '#191a45');
    cielo.addColorStop(0.75, '#332459');
    cielo.addColorStop(1, '#4c3563');
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, 480, 222);

    // Aurora navideña suave
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const yBase = 48 + i * 18;
      const gradA = ctx.createLinearGradient(0, yBase - 16, 0, yBase + 22);
      if (i === 0) {
        gradA.addColorStop(0, 'rgba(92, 225, 184, 0)');
        gradA.addColorStop(0.5, 'rgba(92, 225, 184, 0.14)');
        gradA.addColorStop(1, 'rgba(92, 225, 184, 0)');
      } else if (i === 1) {
        gradA.addColorStop(0, 'rgba(255, 214, 112, 0)');
        gradA.addColorStop(0.5, 'rgba(255, 214, 112, 0.13)');
        gradA.addColorStop(1, 'rgba(255, 214, 112, 0)');
      } else {
        gradA.addColorStop(0, 'rgba(180, 120, 255, 0)');
        gradA.addColorStop(0.5, 'rgba(180, 120, 255, 0.14)');
        gradA.addColorStop(1, 'rgba(180, 120, 255, 0)');
      }
      ctx.fillStyle = gradA;
      ctx.beginPath();
      ctx.moveTo(0, yBase + 24);
      for (let x = 0; x <= 480; x += 24) {
        const y = yBase + Math.sin(tiempo * 0.7 + x * 0.015 + i * 1.4) * 10;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(480, yBase + 24);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    Escenas.dibujarEstrellas(ctx, tiempo, 145);

    // 2. Horizonte unido con los 4 países en parallax suave
    ctx.save();
    ctx.translate(-Math.round(camX * 0.30), 0);

    // Montañas andinas (Pico Bolívar + Pichincha)
    ctx.fillStyle = '#1e274a';
    ctx.beginPath();
    ctx.moveTo(-20, 220);
    ctx.lineTo(75, 130);
    ctx.lineTo(175, 152);
    ctx.lineTo(275, 112);
    ctx.lineTo(375, 154);
    ctx.lineTo(490, 126);
    ctx.lineTo(620, 156);
    ctx.lineTo(740, 134);
    ctx.lineTo(860, 220);
    ctx.fill();

    // Nieve del Pico Bolívar
    ctx.fillStyle = '#dceeff';
    ctx.beginPath();
    ctx.moveTo(275, 112);
    ctx.lineTo(254, 136);
    ctx.lineTo(268, 130);
    ctx.lineTo(276, 138);
    ctx.lineTo(288, 131);
    ctx.lineTo(298, 137);
    ctx.closePath();
    ctx.fill();

    // Torre Eiffel (Francia)
    const ex = 136;
    ctx.fillStyle = '#473c5e';
    ctx.beginPath();
    ctx.moveTo(ex, 86);
    ctx.lineTo(ex - 20, 214);
    ctx.lineTo(ex - 10, 214);
    ctx.lineTo(ex, 168);
    ctx.lineTo(ex + 10, 214);
    ctx.lineTo(ex + 20, 214);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(ex - 12, 166, 24, 3);
    ctx.fillRect(ex - 7, 136, 14, 2);
    if (Math.sin(tiempo * 4) > -0.2) {
      ctx.fillStyle = '#fff5cc';
      ctx.fillRect(ex - 1, 84, 3, 3);
    }

    // Obelisco de Barquisimeto (Venezuela)
    const ox = 236;
    ctx.fillStyle = '#5c4d73';
    ctx.fillRect(ox - 8, 116, 16, 98);
    ctx.fillStyle = '#7b6896';
    ctx.fillRect(ox - 8, 116, 7, 98);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(ox - 5, 128, 10, 10);
    ctx.fillStyle = '#1b2036';
    ctx.fillRect(ox - 1, 130, 2, 4);
    ctx.fillRect(ox - 1, 133, 4, 1);
    ctx.fillStyle = Math.sin(tiempo * 3.5) > 0 ? '#ff4f5e' : '#9c2430';
    ctx.fillRect(ox - 1, 112, 3, 4);

    // El Panecillo (Ecuador)
    const px = 398;
    ctx.fillStyle = '#242d52';
    ctx.beginPath();
    ctx.arc(px, 224, 52, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#6f658c';
    ctx.fillRect(px - 6, 152, 12, 22);
    ctx.fillStyle = '#fff0c4';
    ctx.fillRect(px - 3, 136, 6, 16);
    ctx.fillRect(px - 10, 140, 20, 4);
    ctx.fillRect(px - 2, 132, 4, 4);

    // Mole Antonelliana (Italia)
    const mx = 532;
    ctx.fillStyle = '#5e3f52';
    ctx.fillRect(mx - 18, 174, 36, 40);
    ctx.beginPath();
    ctx.moveTo(mx - 16, 174);
    ctx.quadraticCurveTo(mx - 12, 140, mx - 4, 126);
    ctx.lineTo(mx + 4, 126);
    ctx.quadraticCurveTo(mx + 12, 140, mx + 16, 174);
    ctx.closePath();
    ctx.fillStyle = '#7d4d5e';
    ctx.fill();
    ctx.fillStyle = '#d9b589';
    ctx.fillRect(mx - 2, 92, 4, 34);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(mx - 2, 88, 4, 4);

    ctx.restore();

    // 3. Suelo iluminado, faroles y guirnaldas
    ctx.save();
    ctx.translate(-Math.round(camX), 0);

    ctx.fillStyle = '#1b1f38';
    ctx.fillRect(0, 220, anchoMundo, 50);
    ctx.fillStyle = '#474f7d';
    ctx.fillRect(0, 217, anchoMundo, 4);
    ctx.fillStyle = '#8b96cc';
    ctx.fillRect(0, 217, anchoMundo, 1);

    const faroles = [80, 250, 430, 610, 770];
    faroles.forEach((fx) => Escenas.dibujarFarol(ctx, fx, 220, tiempo, '#ffebb3'));
    for (let i = 0; i < faroles.length - 1; i++) {
      Escenas.dibujarGuirnaldaNavidena(ctx, faroles[i], faroles[i + 1], 168, tiempo);
    }

    for (let i = 0; i < 28; i++) {
      const sx = ((i * 79 + tiempo * 8) % anchoMundo);
      const sy = ((i * 43 + tiempo * 14) % 215);
      const a = 0.25 + (Math.sin(tiempo * 3 + i) * 0.5 + 0.5) * 0.5;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255, 224, 140, ${a})` : `rgba(180, 240, 255, ${a})`;
      ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
    }

    ctx.restore();
  }

  function dibujarCorazonPixel(ctx, cx, cy, escala) {
    const mapa = [
      '01100110',
      '11111111',
      '11111111',
      '11111111',
      '01111110',
      '00111100',
      '00011000'
    ];
    const s = escala || 2;
    const ox = Math.round(cx - (8 * s) * 0.5);
    const oy = Math.round(cy - (7 * s) * 0.5);

    ctx.save();
    for (let r = 0; r < mapa.length; r++) {
      for (let c = 0; c < mapa[r].length; c++) {
        if (mapa[r][c] === '1') {
          ctx.fillStyle = (r === 1 && c === 2) ? '#ffb3be' : '#ff4057';
          ctx.fillRect(ox + c * s, oy + r * s, s, s);
        }
      }
    }
    ctx.restore();
  }

  function calcularAlphaVentana(t, inicio, fin, fadeIn, fadeOut) {
    if (t < inicio || t > fin) return 0;
    const aIn = Math.min(1, (t - inicio) / (fadeIn || 0.35));
    const aOut = Math.min(1, (fin - t) / (fadeOut || 0.5));
    return Math.max(0, Math.min(aIn, aOut));
  }

  function dibujarGloboMensaje(ctx, anchorX, baseY, texto, alpha, offsetX, viewW, opts) {
    if (alpha <= 0.02) return;
    const sutil = Boolean(opts && opts.sutil);
    const maxW = (opts && opts.maxAncho) || 148;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha)) * (sutil ? 0.90 : 0.98);
    ctx.font = sutil ? '6.5px monospace' : 'bold 7px monospace';

    // Ajuste automático en 1 o 2 líneas si el texto es largo
    const palabras = texto.split(' ');
    const lineas = [];
    let actual = '';
    palabras.forEach((pal) => {
      const prueba = actual ? actual + ' ' + pal : pal;
      if (actual && ctx.measureText(prueba).width > maxW) {
        lineas.push(actual);
        actual = pal;
      } else {
        actual = prueba;
      }
    });
    if (actual) lineas.push(actual);

    let maxLineaW = 0;
    lineas.forEach((l) => {
      maxLineaW = Math.max(maxLineaW, Math.ceil(ctx.measureText(l).width));
    });

    const padX = sutil ? 5 : 6;
    const padY = 4;
    const altoLinea = sutil ? 9 : 10;
    const w = maxLineaW + padX * 2;
    const h = lineas.length * altoLinea + padY * 2 - 1;

    let bx = Math.round(anchorX + (offsetX || 0) - w * 0.5);
    const minX = 4;
    const maxX = Math.max(minX, (viewW || 480) - w - 4);
    bx = Math.max(minX, Math.min(maxX, bx));
    const by = Math.round(baseY - h);

    // Sombra sutil del globo
    ctx.fillStyle = 'rgba(8, 10, 26, 0.36)';
    ctx.fillRect(bx + 1, by + 2, w, h);

    // Caja del globo estilo pixel art
    ctx.fillStyle = sutil ? '#f7f5eb' : '#fffdf2';
    ctx.fillRect(bx, by, w, h);
    ctx.strokeStyle = sutil ? '#38405c' : '#1b1f38';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, h - 1);

    // Puntero hacia el personaje
    const px = Math.max(bx + 5, Math.min(bx + w - 6, Math.round(anchorX)));
    ctx.fillStyle = sutil ? '#f7f5eb' : '#fffdf2';
    ctx.fillRect(px - 2, by + h - 1, 5, 2);
    ctx.fillRect(px - 1, by + h + 1, 3, 2);
    ctx.fillStyle = sutil ? '#38405c' : '#1b1f38';
    ctx.fillRect(px - 3, by + h, 1, 1);
    ctx.fillRect(px + 3, by + h, 1, 1);
    ctx.fillRect(px - 2, by + h + 1, 1, 1);
    ctx.fillRect(px + 2, by + h + 1, 1, 1);
    ctx.fillRect(px - 1, by + h + 2, 3, 1);

    // Texto centrado
    ctx.fillStyle = '#1b1f38';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lineas.forEach((l, i) => {
      ctx.fillText(l, bx + w * 0.5, by + padY + altoLinea * (i + 0.5));
    });
    ctx.textBaseline = 'alphabetic';

    ctx.restore();
  }

  function dibujarDedicatoriaFinal(ctx, viewW, tiempo, alpha) {
    if (alpha <= 0.02) return;
    const w = Math.min(viewW - 18, 368);
    const h = 58;
    const x = Math.round((viewW - w) * 0.5);
    const y = 12;
    const latido = 1 + Math.sin(tiempo * 4.2) * 0.08;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    ctx.fillStyle = 'rgba(12, 16, 38, 0.86)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    ctx.fillStyle = '#ffe9a8';
    ctx.font = viewW <= 340 ? 'bold 8px monospace' : 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Feliz Navidad, primo y amigo secreto Angelo.', viewW * 0.5, y + 22);

    ctx.fillStyle = '#ffffff';
    ctx.font = viewW <= 340 ? 'bold 9px monospace' : 'bold 11px monospace';
    ctx.fillText('Te quiero mucho', viewW * 0.5 - 12, y + 43);

    ctx.save();
    ctx.translate(viewW * 0.5 + (viewW <= 340 ? 48 : 56), y + 39);
    ctx.scale(latido, latido);
    dibujarCorazonPixel(ctx, 0, 0, 2);
    ctx.restore();

    ctx.restore();
  }

  // =========================================================
  // 4. REGISTRO DE LA ESCENA QUITO + MUNDO MÁGICO
  // =========================================================
  Escenas.registrarEscena({
    id: 'quito',
    nombreCorto: '🇪🇨 Quito',
    tituloHud: '🇪🇨 Quito — Pista de la Mitad del Mundo',
    etiquetaPrueba: '🇪🇨 Ir a Quito + Final',
    anchoMundo: 840,
    sueloY: 220,
    inicioX: 445,
    destinoSiguiente: null,
    vueloTexto: '',
    vueloHaciaEuropa: false,
    portalX: 800,
    portalEtiqueta: '',
    npcs: [
      {
        id: 'angelo',
        nombre: 'Angelo',
        nombreGrupo: 'Angelo y Paola',
        x: 398,
        dir: 1,
        poseBase: 'normal',
        requerido: true,
        dialogoId: 'quito_encuentro'
      },
      {
        id: 'paola',
        nombre: 'Paola',
        nombreGrupo: 'Angelo y Paola',
        x: 500,
        dir: -1,
        poseBase: 'normal',
        requerido: false,
        dialogoId: 'quito_encuentro'
      }
    ],

    alEntrar(api) {
      const { estado, AudioMod } = api;
      AudioMod.detenerClip();

      estado.jugador.oculto = false;
      estado.jugador.yOffset = 0;
      estado.jugador.rotacion = 0;
      estado.escenaActual.npcs.forEach((npc) => {
        const extra = api.obtenerExtraNpc(npc);
        extra.oculto = false;
        extra.yOffset = 0;
      });

      estado.extrasEscena.enPlanoCinematico = false;
      estado.extrasEscena.tiempoIntro = 0;
      estado.extrasEscena.escalaPortalLlegada = 0;
      estado.extrasEscena.modoPublico = 'oculto';
      estado.extrasEscena.opacidadPublico = 0;
      estado.extrasEscena.cajaVolando = null;
      estado.extrasEscena.humoActivo = false;
      estado.extrasEscena.intensidadHumo = 0;
      estado.extrasEscena.disiparHumo = false;
      estado.extrasEscena.esMundoMagico = false;
      estado.extrasEscena.mezclaMundoMagico = 0;
      estado.extrasEscena.reunion = null;
      estado.extrasEscena.alphaFamilia = 0;
      estado.extrasEscena.alphaDedicatoria = 0;
      estado.extrasEscena.tiempoReunion = 0;
      estado.extrasEscena.huidaPublico = 0;
      estado.extrasEscena.ondaPortalLlegada = 0;
      estado.extrasEscena.celebracionActiva = false;
      estado.extrasEscena.fuegosArtificiales = [];
      estado.extrasEscena.timerFuegos = 0;

      if (!estado.flags.quito_intro_vista) {
        return api.iniciarCinematica('intro_bailoterapia');
      }

      AudioMod.cambiarMusica('quito');
      return false;
    },

    alReiniciarPrueba(api) {
      const { estado, AudioMod } = api;
      AudioMod.detenerClip();
      estado.flags.quito_intro_vista = false;
      estado.flags.quito_resuelto = false;
      estado.flags.angelo_tiene_regalo = false;
      ['angelo', 'paola'].forEach((id) => {
        delete estado.hablados['quito:' + id];
        delete estado.posesPersistentes['quito:' + id];
        delete estado.npcExtras['quito:' + id];
      });
    },

    alActualizar(dt, api) {
      actualizarFuegosArtificiales(api.estado, dt, api.AudioMod);
    },

    obtenerObjetivoCamaraDialogo() {
      return 445;
    },

    alCerrarAcciones: {
      minijuego_escarcha(api) {
        const { AudioMod } = api;
        const npcAngelo = api.buscarNpcPorId('angelo');
        api.iniciarMinijuego('escarcha', {
          etiquetaBoton: '❄️ RASPAR',
          onCompletar: () => {
            AudioMod.cambiarMusica('quito');
            api.iniciarDialogoPorId('quito_post_escarcha', npcAngelo);
          }
        });
        return true;
      },

      iniciar_mundo_magico(api) {
        return api.iniciarCinematica('mundo_magico_final');
      }
    },

    cinematicas: {
      // 1. APERTURA ESPECTACULAR FOOTLOOSE (audio/footlose.mp3 + 5 planos en movimiento + corte abrupto)
      intro_bailoterapia: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcAngelo = api.buscarNpcPorId('angelo');
          const npcPaola = api.buscarNpcPorId('paola');
          const extraA = npcAngelo ? api.obtenerExtraNpc(npcAngelo) : null;
          const extraP = npcPaola ? api.obtenerExtraNpc(npcPaola) : null;

          api.ocultarUIAnimacion();

          // Reproduce tu recorte MP3 (footlose.mp3); si faltara el archivo, cae al respaldo Web Audio
          AudioMod.cambiarMusica('silencio');
          const clip = AudioMod.reproducirClip('audio/footlose.mp3', { volumen: 0.90, loop: false });
          if (clip) {
            clip.addEventListener('error', () => {
              if (estado.cinematica && estado.cinematica.tipo === 'intro_bailoterapia' && !estado.cinematica.javiSalio) {
                AudioMod.cambiarMusica('quito_bailo');
              }
            }, { once: true });
          }

          estado.jugador.oculto = true;
          estado.jugador.x = 445;
          estado.jugador.yOffset = 0;
          estado.jugador.rotacion = 0;
          estado.jugador.llevaRegalo = true;

          if (npcAngelo && extraA) {
            extraA.x = 398;
            extraA.yOffset = 0;
            npcAngelo.dir = 1;
            estado.posesPersistentes[api.claveNpc(npcAngelo)] = 'bailando_show';
          }
          if (npcPaola && extraP) {
            extraP.x = 500;
            extraP.yOffset = 0;
            npcPaola.dir = -1;
            estado.posesPersistentes[api.claveNpc(npcPaola)] = 'bailando_show';
          }

          estado.extrasEscena.enPlanoCinematico = true;
          estado.extrasEscena.tiempoIntro = 0;
          estado.extrasEscena.escalaPortalLlegada = 0;
          estado.extrasEscena.modoPublico = 'congelado';
          estado.extrasEscena.opacidadPublico = 1;

          api.enfocarCamara(445, 1, 60);

          return {
            npcAngelo,
            npcPaola,
            extraA,
            extraP,
            portalAbierto: false,
            javiSalio: false,
            descongelado: false
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          estado.extrasEscena.tiempoIntro = c.t;
          api.enfocarCamara(445, dt, 6);

          // 19.6 s: En pleno clímax del coro de Footloose se abre el portal musical de Luis en medio de la pista
          if (c.t >= 19.6 && c.t < 22.2) {
            if (!c.portalAbierto) {
              c.portalAbierto = true;
              AudioMod.reproducirEfecto('portal_llegada');
              api.crearChispas(445, 184, '#ffd670', '#c97bff', 24);
            }
            if (c.t < 20.6) {
              estado.extrasEscena.escalaPortalLlegada = Math.min(1, (c.t - 19.6) / 0.85);
            } else if (c.t > 21.4) {
              estado.extrasEscena.escalaPortalLlegada = Math.max(0, 1 - (c.t - 21.4) / 0.7);
            }
          }

          // 20.8 s (~4 s antes del final de footlose.mp3): ¡ENTRADA ESPECTACULAR!
          // Portal explota en onda expansiva, Javi cae del cielo, corte seco + bullicio de gente asustada
          if (!c.javiSalio && c.t >= 20.8) {
            c.javiSalio = true;
            estado.extrasEscena.enPlanoCinematico = false;
            estado.extrasEscena.ondaPortalLlegada = 0.02;
            estado.extrasEscena.huidaPublico = 0;

            estado.jugador.oculto = false;
            estado.jugador.x = 445;
            estado.jugador.yOffset = -42;
            estado.jugador.rotacion = 0.32;
            estado.jugador.posePersistente = 'sorprendido';
            estado.shake = 0.52;
            estado.flash = 0.38;
            estado.flashColor = '#fff0b3';

            AudioMod.detenerClip();
            AudioMod.cambiarMusica('silencio');
            AudioMod.reproducirEfecto('record_scratch');
            AudioMod.reproducirEfecto('bullicio_asustado');
            api.crearChispas(445, 184, '#ffd670', '#c97bff', 38);
            api.crearChispas(445, 212, '#ffffff', '#5ce1b8', 22);

            estado.extrasEscena.modoPublico = 'asustado';
            estado.extrasEscena.opacidadPublico = 1;
            if (c.npcAngelo) estado.posesPersistentes[api.claveNpc(c.npcAngelo)] = 'congelado';
            if (c.npcPaola) estado.posesPersistentes[api.claveNpc(c.npcPaola)] = 'congelado';
          }

          // Onda expansiva y aterrizaje dramático con rebote de Javi
          if (c.javiSalio) {
            const tImpacto = c.t - 20.8;
            if (estado.extrasEscena.ondaPortalLlegada > 0 && estado.extrasEscena.ondaPortalLlegada < 1) {
              estado.extrasEscena.ondaPortalLlegada = Math.min(1, estado.extrasEscena.ondaPortalLlegada + dt * 1.9);
            }
            if (tImpacto < 0.32) {
              const pCaida = tImpacto / 0.32;
              estado.jugador.yOffset = Math.round(-42 * (1 - pCaida * pCaida));
              estado.jugador.rotacion = 0.32 * (1 - pCaida);
            } else if (tImpacto < 0.62) {
              const pReb = (tImpacto - 0.32) / 0.30;
              estado.jugador.yOffset = Math.round(-Math.sin(pReb * Math.PI) * 11);
              estado.jugador.rotacion = Math.sin(pReb * Math.PI * 2) * 0.16;
            } else if (tImpacto < 1.3) {
              estado.jugador.yOffset = 0;
              estado.jugador.rotacion = Math.sin((tImpacto - 0.62) * 16) * 0.14 * Math.max(0, 1 - (tImpacto - 0.62) / 0.68);
            } else {
              estado.jugador.yOffset = 0;
              estado.jugador.rotacion = 0;
            }
          }

          // 22.1 s: La gente asustada corre hacia los lados saliendo de la pista y quedan sudados conversando
          if (c.t >= 22.1) {
            if (!c.descongelado) {
              c.descongelado = true;
              estado.extrasEscena.escalaPortalLlegada = 0;
              estado.extrasEscena.ondaPortalLlegada = 0;
              estado.jugador.posePersistente = null;
              if (c.npcAngelo) estado.posesPersistentes[api.claveNpc(c.npcAngelo)] = 'sudando';
              if (c.npcPaola) estado.posesPersistentes[api.claveNpc(c.npcPaola)] = 'sudando';
            }
            estado.extrasEscena.huidaPublico = (c.t - 22.1) * 78;
            estado.extrasEscena.opacidadPublico = Math.max(0, 1 - (c.t - 22.4) / 1.1);
          }

          if (c.t >= 23.7) {
            estado.extrasEscena.modoPublico = 'oculto';
            estado.extrasEscena.opacidadPublico = 0;
            estado.extrasEscena.huidaPublico = 0;
            estado.extrasEscena.ondaPortalLlegada = 0;
            estado.jugador.yOffset = 0;
            estado.jugador.rotacion = 0;
            estado.flags.quito_intro_vista = true;
            estado.cinematica = null;

            AudioMod.cambiarMusica('quito');
            api.iniciarDialogoPorId('quito_encuentro', c.npcAngelo);
          }
        }
      },

      // 1b. CELEBRACIÓN EXPLOSIVA AL REVELAR QUE ANGELO ES EL GANADOR (vibración, saltos y fuegos artificiales)
      celebracion_ganador_angelo: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcAngelo = api.buscarNpcPorId('angelo');
          const npcPaola = api.buscarNpcPorId('paola');
          const extraA = npcAngelo ? api.obtenerExtraNpc(npcAngelo) : null;
          const extraP = npcPaola ? api.obtenerExtraNpc(npcPaola) : null;

          api.ocultarUIAnimacion();
          estado.shake = 0.55;
          estado.flash = 0.28;
          estado.flashColor = '#ffd670';
          estado.jugador.posePersistente = 'feliz';
          if (npcAngelo) estado.posesPersistentes[api.claveNpc(npcAngelo)] = 'feliz';
          if (npcPaola) estado.posesPersistentes[api.claveNpc(npcPaola)] = 'feliz';

          estado.extrasEscena.celebracionActiva = true;
          estado.extrasEscena.fuegosArtificiales = [
            ...crearExplosionFuego(estado.viewW),
            ...crearExplosionFuego(estado.viewW)
          ];
          estado.extrasEscena.timerFuegos = 0.35;

          AudioMod.reproducirEfecto('fuegos_artificiales');
          api.crearChispas(398, 185, '#ffd670', '#ff5964', 28);
          api.crearChispas(445, 185, '#5ce1b8', '#ffd670', 22);
          api.crearChispas(500, 185, '#ff7ae5', '#ffd670', 22);

          return { extraA, extraP };
        },
        actualizar(c, dt, api) {
          const { estado } = api;
          // Saltitos llenos de emoción para Angelo, Paola y Javi
          const saltoA = Math.round(Math.abs(Math.sin(c.t * 11.5)) * -15);
          const saltoP = Math.round(Math.abs(Math.sin(c.t * 11.5 + 0.8)) * -12);
          const saltoJ = Math.round(Math.abs(Math.sin(c.t * 11.5 + 1.6)) * -10);

          if (c.extraA) c.extraA.yOffset = saltoA;
          if (c.extraP) c.extraP.yOffset = saltoP;
          estado.jugador.yOffset = saltoJ;

          if (c.t >= 2.25) {
            if (c.extraA) c.extraA.yOffset = 0;
            if (c.extraP) c.extraP.yOffset = 0;
            estado.jugador.yOffset = 0;
            estado.jugador.posePersistente = null;
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 2. PASO 1 DEL REGALO: Javi le pasa la caja CERRADA a Angelo con arco animado y pausa
      entregar_caja_angelo: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcAngelo = api.buscarNpcPorId('angelo');
          const extraA = npcAngelo ? api.obtenerExtraNpc(npcAngelo) : null;

          api.ocultarUIAnimacion();
          estado.extrasEscena.celebracionActiva = false;
          estado.jugador.dir = -1;
          estado.jugador.llevaRegalo = false;
          AudioMod.efectoOpcion();

          estado.extrasEscena.cajaVolando = {
            x: 442,
            y: 194
          };

          return {
            npcAngelo,
            extraA,
            recibida: false
          };
        },
        actualizar(c, dt, api) {
          const { estado } = api;
          const p = Math.min(1, c.t / 0.62);

          if (p < 1) {
            const xIni = 442;
            const xFin = 408;
            const x = xIni + (xFin - xIni) * p;
            const y = 194 - Math.sin(p * Math.PI) * 20;
            estado.extrasEscena.cajaVolando = { x, y };
          } else if (!c.recibida) {
            c.recibida = true;
            estado.extrasEscena.cajaVolando = null;
            estado.flags.angelo_tiene_regalo = true;
            if (c.extraA) c.extraA.llevaRegalo = true;
            if (c.npcAngelo) estado.posesPersistentes[api.claveNpc(c.npcAngelo)] = 'normal';
            api.crearChispas(408, 194, '#ffd670', '#ffffff', 12);
          }

          // Pausa breve con emoción sosteniendo la caja todavía cerrada
          if (c.t >= 1.35) {
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 3. PASO 2 DEL REGALO: Angelo abre la caja con suspenso y saca la botella del "perfume"
      abrir_caja_angelo: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcAngelo = api.buscarNpcPorId('angelo');
          const extraA = npcAngelo ? api.obtenerExtraNpc(npcAngelo) : null;

          api.ocultarUIAnimacion();
          if (extraA) extraA.llevaRegalo = false;
          if (npcAngelo) estado.posesPersistentes[api.claveNpc(npcAngelo)] = 'abriendo_caja';
          AudioMod.reproducirEfecto('abrir_caja');

          return {
            npcAngelo,
            sacado: false
          };
        },
        actualizar(c, dt, api) {
          const { estado } = api;

          if (!c.sacado && c.t >= 0.95) {
            c.sacado = true;
            if (c.npcAngelo) estado.posesPersistentes[api.claveNpc(c.npcAngelo)] = 'sosteniendo_frasco';
            api.crearChispas(410, 186, '#ffd670', '#a8e2ff', 18);
          }

          if (c.t >= 1.75) {
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 4. PASO 3 DEL REGALO: Destapa la botella -> humito solemne cubriendo la pantalla sobre los personajes
      destapar_botella: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcAngelo = api.buscarNpcPorId('angelo');
          if (npcAngelo) estado.posesPersistentes[api.claveNpc(npcAngelo)] = 'oliendo_frasco';

          api.ocultarUIAnimacion();
          AudioMod.cambiarMusica('quito_solemne');
          AudioMod.reproducirEfecto('destape_solemne');

          estado.extrasEscena.humoActivo = true;
          estado.extrasEscena.disiparHumo = false;
          estado.extrasEscena.intensidadHumo = 0.05;

          api.crearChispas(412, 182, '#ffd670', '#9ef0ff', 22);

          return {};
        },
        actualizar(c, dt, api) {
          const { estado } = api;
          // El humito va creciendo y cubriendo suavemente toda la pantalla
          estado.extrasEscena.intensidadHumo = Math.min(1, c.t / 1.9);

          if (c.t >= 2.15) {
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 5. GRAN FINAL: Transición lenta sin sonidito + música navideña de baja a alta + todos aparecen juntos
      mundo_magico_final: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          api.ocultarUIAnimacion();

          // Oculta los sprites base y usa el elenco unificado sin mover de sitio a Javi, Angelo y Paola
          estado.jugador.oculto = true;
          estado.escenaActual.npcs.forEach((npc) => {
            api.obtenerExtraNpc(npc).oculto = true;
          });

          estado.extrasEscena.humoActivo = false;
          estado.extrasEscena.intensidadHumo = 0;
          estado.extrasEscena.disiparHumo = false;
          estado.extrasEscena.modoPublico = 'oculto';
          estado.extrasEscena.opacidadPublico = 0;
          estado.extrasEscena.esMundoMagico = true;
          estado.extrasEscena.mezclaMundoMagico = 0;
          estado.extrasEscena.reunion = construirElencoReunion();
          estado.extrasEscena.alphaFamilia = 0;
          estado.extrasEscena.alphaDedicatoria = 0;
          estado.extrasEscena.tiempoReunion = 0;

          // CERO sonidito de logrado: la música navideña arranca muy bajita y sube lentamente
          TEMA_MUNDO_MAGICO.volNormal = 0.02;
          TEMA_MUNDO_MAGICO.volDialogo = 0.02;
          AudioMod.setVolumenDialogo(false);
          AudioMod.cambiarMusica('mundo_magico');

          return {};
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          estado.extrasEscena.tiempoReunion = c.t;

          // 1. La música navideña sube gradualmente de baja a alta (0.0 s -> 4.2 s)
          const pVol = Math.min(1, c.t / 4.2);
          const volActual = 0.02 + (pVol * pVol) * 0.44;
          TEMA_MUNDO_MAGICO.volNormal = volActual;
          TEMA_MUNDO_MAGICO.volDialogo = volActual;
          AudioMod.setVolumenDialogo(false);

          // 2. La pantalla cambia lentamente de Quito al Mundo Mágico (0.0 s -> 2.8 s)
          estado.extrasEscena.mezclaMundoMagico = Math.min(1, c.t / 2.8);

          // 3. Todos los demás familiares aparecen JUNTOS de golpe, de invisibles a visibles (1.8 s -> 4.6 s)
          if (c.t >= 1.8) {
            estado.extrasEscena.alphaFamilia = Math.min(1, (c.t - 1.8) / 2.8);
          }

          // 4. El mensaje final aparece justo al terminar de aparecer la gente (4.6 s -> 6.1 s)
          if (c.t >= 4.6) {
            estado.extrasEscena.alphaDedicatoria = Math.min(1, (c.t - 4.6) / 1.5);
          }

          // 5. Movimiento suave y ágil de cámara para contemplar a toda la familia reunida
          const maxCam = Math.max(0, estado.escenaActual.anchoMundo - estado.viewW);
          let focoMundo = 445;
          if (c.t < 5.0) {
            focoMundo = 445;
          } else {
            // Paneo natural hacia la izquierda primero (Mérida/París) y luego hacia la derecha (Torino),
            // de modo que Luci y Kevin quedan dentro de cámara durante su intercambio sin forzar el encuadre
            const tPan = c.t - 5.0;
            const ciclo = -Math.sin(tPan * 0.19);
            focoMundo = 435 + ciclo * 195;
          }

          const targetCam = Math.max(0, Math.min(maxCam, focoMundo - estado.viewW * 0.5));
          estado.camX += (targetCam - estado.camX) * Math.min(1, dt * 1.4);
        }
      }
    },

    alDibujarMundo(ctx, api) {
      const { estado } = api;
      const camX = estado.camX;
      const tiempo = estado.tiempo;
      const sueloY = estado.escenaActual.sueloY;

      // Modo Quito normal (portal, público tras el corte y caja en vuelo)
      if (!estado.extrasEscena.esMundoMagico) {
        if (estado.extrasEscena.escalaPortalLlegada > 0.02 && !estado.extrasEscena.enPlanoCinematico) {
          dibujarPortalLlegadaQuito(
            ctx,
            445 - camX,
            sueloY - 34,
            tiempo,
            estado.extrasEscena.escalaPortalLlegada
          );
        }

        if (estado.extrasEscena.ondaPortalLlegada > 0.01 && estado.extrasEscena.ondaPortalLlegada < 0.99 && !estado.extrasEscena.enPlanoCinematico) {
          const pOnda = estado.extrasEscena.ondaPortalLlegada;
          ctx.save();
          ctx.globalAlpha = 1 - pOnda;
          ctx.strokeStyle = '#ffd670';
          ctx.lineWidth = 3 * (1 - pOnda * 0.6);
          ctx.beginPath();
          ctx.arc(445 - camX, sueloY - 26, 12 + pOnda * 115, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#c97bff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(445 - camX, sueloY - 26, 6 + pOnda * 88, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (estado.extrasEscena.opacidadPublico > 0.02 && !estado.extrasEscena.enPlanoCinematico) {
          dibujarPublicoPista(
            ctx,
            camX,
            tiempo,
            estado.extrasEscena.modoPublico,
            estado.extrasEscena.opacidadPublico,
            estado.extrasEscena.huidaPublico || 0
          );
        }

        if (estado.extrasEscena.cajaVolando) {
          dibujarCajaEnVuelo(
            ctx,
            estado.extrasEscena.cajaVolando.x - camX,
            estado.extrasEscena.cajaVolando.y
          );
        }
        return;
      }

      // Modo Mundo Mágico: todos los familiares juntos apareciendo de invisibles a visibles a la vez
      const reunion = estado.extrasEscena.reunion || [];
      const alphaFamilia = estado.extrasEscena.alphaFamilia || 0;
      const tReunion = estado.extrasEscena.tiempoReunion || 0;
      const alphaGloboLuci = calcularAlphaVentana(tReunion, 8.0, 14.5, 0.4, 0.6);
      const alphaGloboKevin = calcularAlphaVentana(tReunion, 10.3, 15.8, 0.4, 0.6);
      const alphaGloboJavi1 = calcularAlphaVentana(tReunion, 20.8, 28.5, 0.35, 0.5);
      const alphaGloboJavi2 = tReunion >= 30.8 ? Math.min(1, (tReunion - 30.8) / 0.4) : 0;
      let miembroLuci = null;
      let miembroKevin = null;
      let miembroJavi = null;

      reunion.forEach((m) => {
        if (m.id === 'luci') miembroLuci = m;
        if (m.id === 'kevin') miembroKevin = m;
        if (m.id === 'javi') miembroJavi = m;

        const alpha = m.yaVisible ? 1 : alphaFamilia;
        if (alpha <= 0.01) return;

        ctx.save();
        ctx.globalAlpha = alpha;

        const cicloAnimo = Math.sin(tiempo * 1.4 + m.fase);
        const poseViva = m.pose === 'guitarra'
          ? 'guitarra'
          : (cicloAnimo > 0.25 ? 'feliz' : 'normal');

        Sprites.dibujarPersonaje(ctx, m.id, m.x - camX, sueloY, {
          dir: m.dir,
          tiempo: tiempo + m.fase,
          pose: poseViva,
          llevaRegalo: false
        });

        const ocultaCorazon = (m.id === 'luci' && alphaGloboLuci > 0.05) ||
          (m.id === 'kevin' && alphaGloboKevin > 0.05) ||
          (m.id === 'javi' && (alphaGloboJavi1 > 0.05 || alphaGloboJavi2 > 0.05));

        if (!ocultaCorazon && alpha > 0.9 && Math.sin(tiempo * 1.2 + m.fase * 1.7) > 0.72) {
          const sx = Math.round(m.x - camX);
          const sy = sueloY - 56 - Math.round(Math.sin(tiempo * 3 + m.fase) * 2);
          ctx.fillStyle = 'rgba(20, 24, 52, 0.78)';
          ctx.fillRect(sx - 6, sy - 6, 12, 10);
          ctx.strokeStyle = 'rgba(255, 214, 112, 0.75)';
          ctx.lineWidth = 1;
          ctx.strokeRect(sx - 5.5, sy - 5.5, 11, 9);
          ctx.fillStyle = m.id === 'luis' ? '#ffd670' : '#ff8ca1';
          ctx.font = 'bold 7px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(m.id === 'luis' ? '♪' : '♥', sx, sy + 2);
        }

        ctx.restore();
      });

      // Comentarios discretos entre Luci y Kevin cerca de Angelo (sin forzar la cámara)
      if (miembroLuci && alphaGloboLuci > 0.02) {
        const bobL = Math.round(Math.sin(tiempo * 2.8) * 1);
        dibujarGloboMensaje(
          ctx,
          miembroLuci.x - camX,
          sueloY - 56 + bobL,
          'Huele a peo',
          alphaGloboLuci,
          4,
          estado.viewW,
          { sutil: true }
        );
      }
      if (miembroKevin && alphaGloboKevin > 0.02) {
        const bobK = Math.round(Math.sin(tiempo * 2.8 + 1.2) * 1);
        dibujarGloboMensaje(
          ctx,
          miembroKevin.x - camX,
          sueloY - 76 + bobK,
          'Creo que Angelo se cagó',
          alphaGloboKevin,
          -10,
          estado.viewW,
          { sutil: true }
        );
      }

      // Globos finales de despedida sobre Javi
      if (miembroJavi && alphaGloboJavi1 > 0.02) {
        const bobJ1 = Math.round(Math.sin(tiempo * 3) * 1);
        dibujarGloboMensaje(
          ctx,
          miembroJavi.x - camX,
          sueloY - 58 + bobJ1,
          '¿Qué esperas para salir del juego? Ya se acabó todo.',
          alphaGloboJavi1,
          0,
          estado.viewW,
          { maxAncho: 158 }
        );
      } else if (miembroJavi && alphaGloboJavi2 > 0.02) {
        const bobJ2 = Math.round(Math.sin(tiempo * 3) * 1);
        dibujarGloboMensaje(
          ctx,
          miembroJavi.x - camX,
          sueloY - 58 + bobJ2,
          'Shu, shu. Ve al chat.',
          alphaGloboJavi2,
          0,
          estado.viewW
        );
      }
    },

    alDibujarOverlay(ctx, api) {
      const { estado } = api;
      const viewW = estado.viewW;
      const viewH = 270;

      // 1. Cinemática de apertura Footloose a pantalla completa (5 planos dinámicos)
      if (estado.extrasEscena.enPlanoCinematico) {
        const t = estado.extrasEscena.tiempoIntro || 0;
        if (t < 4.8) {
          dibujarPlanoMultitudMovimiento(ctx, viewW, viewH, t, estado.tiempo);
        } else if (t < 8.8) {
          dibujarPlanoCloseupAngelo(ctx, viewW, viewH, t - 4.8, estado.tiempo);
        } else if (t < 12.8) {
          dibujarPlanoCloseupPaola(ctx, viewW, viewH, t - 8.8, estado.tiempo);
        } else if (t < 16.2) {
          dibujarPlanoPiesFootloose(ctx, viewW, viewH, t - 12.8, estado.tiempo);
        } else {
          dibujarPlanoClimaxDuo(
            ctx,
            viewW,
            viewH,
            t - 16.2,
            estado.tiempo,
            estado.extrasEscena.escalaPortalLlegada || 0
          );
        }
        return;
      }

      // 2. Humito aromático sobre la pantalla donde están los personajes (sin cuadro aparte)
      if (estado.extrasEscena.humoActivo) {
        if (estado.extrasEscena.disiparHumo) {
          estado.extrasEscena.intensidadHumo = Math.max(0, (estado.extrasEscena.intensidadHumo || 0) - 0.014);
          if (estado.extrasEscena.intensidadHumo <= 0.01) {
            estado.extrasEscena.humoActivo = false;
          }
        }
        const npcAngelo = api.buscarNpcPorId('angelo');
        const extraA = npcAngelo ? api.obtenerExtraNpc(npcAngelo) : null;
        const ax = (extraA && typeof extraA.x === 'number') ? extraA.x : 398;
        const origenX = Math.round(ax + 16 - estado.camX);
        const origenY = estado.escenaActual.sueloY - 34;

        dibujarHumitoPantalla(
          ctx,
          viewW,
          viewH,
          origenX,
          origenY,
          estado.tiempo,
          estado.extrasEscena.intensidadHumo || 0
        );
      }

      // 2b. Fuegos artificiales de celebración al revelar que Angelo es el ganador
      if (estado.extrasEscena.fuegosArtificiales && estado.extrasEscena.fuegosArtificiales.length) {
        dibujarFuegosArtificiales(ctx, estado.extrasEscena.fuegosArtificiales);
      }

      // 3. Dedicatoria final justo al terminar de aparecer la familia
      if (estado.extrasEscena.esMundoMagico && estado.extrasEscena.alphaDedicatoria > 0.02) {
        dibujarDedicatoriaFinal(ctx, viewW, estado.tiempo, estado.extrasEscena.alphaDedicatoria);
      }
    },

    dibujarFondo(ctx, camX, tiempo, listoParaViajar, extras) {
      const mezcla = (extras && extras.esMundoMagico) ? (extras.mezclaMundoMagico || 0) : 0;

      if (mezcla < 0.99) {
        dibujarFondoQuitoNormal(ctx, camX, tiempo, this.anchoMundo);
      }

      if (mezcla > 0.01) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, mezcla));
        dibujarFondoMundoMagico(ctx, camX, tiempo, this.anchoMundo);
        ctx.restore();
      }
    }
  });
})();