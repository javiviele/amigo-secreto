window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const Escenas = window.JuegoNavidad.Escenas;
  const Sprites = window.JuegoNavidad.Sprites;
  const CONTORNO = Sprites.CONTORNO;

  // =========================================================
  // FERRARI ROJO ÚLTIMO MODELO (CRUCE A TODA VELOCIDAD)
  // =========================================================
  function dibujarFerrariEnCalle(ctx, sx, sueloY, tiempo) {
    const x = Math.round(sx);
    const y = Math.round(sueloY + 4);
    const vibracion = Math.sin(tiempo * 48) > 0 ? 0 : 1;

    ctx.save();
    ctx.translate(x, y + vibracion);

    // Estela de velocidad detrás del Ferrari
    ctx.fillStyle = 'rgba(255, 220, 120, 0.35)';
    ctx.fillRect(-76, -12, 34, 2);
    ctx.fillRect(-68, -7, 26, 2);
    ctx.fillStyle = 'rgba(255, 80, 95, 0.40)';
    ctx.fillRect(-58, -15, 20, 2);

    // Sombra aerodinámica
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 42, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Haz de faros delanteros LED
    const haz = ctx.createLinearGradient(38, -8, 108, -8);
    haz.addColorStop(0, 'rgba(255, 250, 210, 0.65)');
    haz.addColorStop(1, 'rgba(255, 250, 210, 0)');
    ctx.fillStyle = haz;
    ctx.beginPath();
    ctx.moveTo(38, -11);
    ctx.lineTo(108, -22);
    ctx.lineTo(108, 2);
    ctx.lineTo(38, -5);
    ctx.closePath();
    ctx.fill();

    // Alerón trasero deportivo
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-42, -21, 10, 4);
    ctx.fillStyle = '#b51422';
    ctx.fillRect(-41, -20, 8, 2);

    // Carrocería baja aerodinámica Rosso Corsa
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-40, -16, 80, 14);
    ctx.fillRect(-20, -24, 34, 10);
    ctx.fillStyle = '#e61c2e';
    ctx.fillRect(-39, -15, 78, 12);
    ctx.fillRect(-19, -23, 32, 9);

    ctx.fillStyle = '#ff5463';
    ctx.fillRect(-35, -15, 68, 2);
    ctx.fillRect(-16, -23, 24, 2);
    ctx.fillStyle = '#a3101d';
    ctx.fillRect(-39, -6, 78, 3);

    ctx.fillStyle = '#181b26';
    ctx.fillRect(-14, -12, 16, 4);

    ctx.fillStyle = '#1d2b45';
    ctx.fillRect(-14, -21, 24, 6);
    ctx.fillStyle = '#7ce0ff';
    ctx.fillRect(-11, -20, 18, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-9, -20, 6, 1);

    ctx.fillStyle = '#ffd633';
    ctx.fillRect(10, -13, 3, 4);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(34, -12, 5, 3);
    ctx.fillStyle = '#ff3849';
    ctx.fillRect(-39, -13, 3, 3);

    const rines = [-24, 22];
    rines.forEach((rx) => {
      ctx.fillStyle = CONTORNO;
      ctx.beginPath();
      ctx.arc(rx, -2, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#252a38';
      ctx.beginPath();
      ctx.arc(rx, -2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cfd8e8';
      ctx.beginPath();
      ctx.arc(rx, -2, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd633';
      ctx.fillRect(rx - 1, -3, 2, 2);
    });

    ctx.restore();
  }

  // =========================================================
  // PORTAL MUSICAL DE LUIS (AGUJERO DIMENSIONAL A QUITO)
  // =========================================================
  function dibujarPortalMusical(ctx, sx, sueloY, tiempo, escala, etiqueta) {
    const sc = Math.max(0.05, Math.min(1, escala));
    const cx = Math.round(sx);
    const cy = Math.round(sueloY - 30);
    const rx = 20 * sc;
    const ry = 30 * sc;

    ctx.save();

    // Halo exterior luminoso
    const halo = ctx.createRadialGradient(cx, cy, 3 * sc, cx, cy, 44 * sc);
    halo.addColorStop(0, 'rgba(255, 214, 112, 0.55)');
    halo.addColorStop(0.55, 'rgba(170, 92, 255, 0.38)');
    halo.addColorStop(1, 'rgba(92, 225, 184, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 44 * sc, 0, Math.PI * 2);
    ctx.fill();

    // Sombra energética en el suelo
    ctx.fillStyle = 'rgba(150, 82, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, sueloY + 1, 22 * sc, 5 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Borde exterior del vórtice
    ctx.fillStyle = '#ffd670';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 2.5, ry + 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Anillo violeta giratorio
    ctx.fillStyle = '#7338c2';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Espiral interna oscura (agujero dimensional)
    ctx.fillStyle = '#150e2b';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.68, ry * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chispas y ondas girando dentro del portal
    for (let i = 0; i < 6; i++) {
      const ang = tiempo * 4.2 + (i / 6) * Math.PI * 2;
      const px = cx + Math.cos(ang) * rx * 0.72;
      const py = cy + Math.sin(ang) * ry * 0.72;
      ctx.fillStyle = i % 2 === 0 ? '#ffd670' : '#5ce1b8';
      ctx.fillRect(Math.round(px - 1.5), Math.round(py - 1.5), 3, 3);
    }

    // Notitas musicales orbitando el portal
    const ny = Math.sin(tiempo * 4) * 4;
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(Math.round(cx - rx - 6), Math.round(cy - 12 + ny), 3, 3);
    ctx.fillRect(Math.round(cx - rx - 4), Math.round(cy - 17 + ny), 1, 6);
    ctx.fillStyle = '#7ce0ff';
    ctx.fillRect(Math.round(cx + rx + 3), Math.round(cy - 6 - ny), 3, 3);
    ctx.fillRect(Math.round(cx + rx + 5), Math.round(cy - 11 - ny), 1, 6);

    // Cartel flotante cuando el portal ya está listo para usarse
    if (etiqueta && sc >= 0.95) {
      const bob = Math.round(Math.sin(tiempo * 4) * 2);
      const ly = cy - 46 + bob;
      ctx.fillStyle = 'rgba(16, 19, 40, 0.92)';
      ctx.fillRect(cx - 46, ly, 92, 14);
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 45.5, ly + 0.5, 91, 13);
      ctx.fillStyle = '#ffd670';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(etiqueta, cx, ly + 10);
    }

    ctx.restore();
  }

  // =========================================================
  // GATITO BEBÉ NARANJA EN LA PLAZA (JUNTO A DANI)
  // =========================================================
  function dibujarGatitoNaranjaEnMundo(ctx, sx, sueloY, tiempo) {
    const x = Math.round(sx);
    const y = Math.round(sueloY);
    const colita = Math.sin(tiempo * 6) > 0 ? 1 : 0;
    const parpadeo = Math.sin(tiempo * 2.3) > 0.95;

    ctx.save();
    ctx.translate(x, y);

    // Sombra pequeñita
    ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Colita naranja levantada
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(4, -7 - colita, 4, 5);
    ctx.fillStyle = '#f28c38';
    ctx.fillRect(5, -6 - colita, 2, 4);

    // Cuerpito bebé sentado
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-5, -7, 10, 7);
    ctx.fillStyle = '#f28c38';
    ctx.fillRect(-4, -6, 8, 5);
    // Pechito crema + rayitas atigradas
    ctx.fillStyle = '#ffe6c7';
    ctx.fillRect(-3, -4, 4, 3);
    ctx.fillStyle = '#c9621a';
    ctx.fillRect(1, -5, 2, 1);
    ctx.fillRect(1, -3, 2, 1);

    // Cabecita redonda con orejitas puntiagudas
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(-6, -13, 10, 7);
    ctx.fillRect(-6, -15, 3, 2);
    ctx.fillRect(1, -15, 3, 2);
    ctx.fillStyle = '#f79c48';
    ctx.fillRect(-5, -12, 8, 5);
    ctx.fillRect(-5, -14, 2, 2);
    ctx.fillRect(1, -14, 2, 2);
    // Interior rosadito de orejas
    ctx.fillStyle = '#ffb5c0';
    ctx.fillRect(-5, -13, 1, 1);
    ctx.fillRect(2, -13, 1, 1);

    // Ojitos tiernos y naricita
    if (parpadeo) {
      ctx.fillStyle = '#1a1a24';
      ctx.fillRect(-4, -10, 2, 1);
      ctx.fillRect(0, -10, 2, 1);
    } else {
      ctx.fillStyle = '#1a1a24';
      ctx.fillRect(-4, -11, 2, 2);
      ctx.fillRect(0, -11, 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -11, 1, 1);
      ctx.fillRect(0, -11, 1, 1);
    }
    ctx.fillStyle = '#ff8a9b';
    ctx.fillRect(-2, -9, 2, 1);

    ctx.restore();
  }

  // =========================================================
  // CLOSE-UP PIXEL ART: FASE 1 HURGANDO BOLSILLO / FASE 2 DEDO
  // =========================================================
  function dibujarZoomHurgandoBolsillo(ctx, viewW, tiempo) {
    const w = Math.min(viewW - 22, 260);
    const h = 148;
    const x = Math.round((viewW - w) * 0.5);
    const y = 8;
    const meneoX = Math.round(Math.sin(tiempo * 15) * 4);
    const meneoY = Math.round(Math.cos(tiempo * 11) * 2);

    ctx.save();

    ctx.fillStyle = 'rgba(5, 7, 16, 0.72)';
    ctx.fillRect(x + 4, y + 4, w, h);

    const grad = ctx.createRadialGradient(x + w * 0.5, y + 76, 8, x + w * 0.5, y + 76, 120);
    grad.addColorStop(0, '#2a2d4f');
    grad.addColorStop(1, '#101426');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);

    const puntos = '.'.repeat(1 + (Math.floor(tiempo * 4) % 3));
    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🔍 Hurgando en el bolsillo' + puntos, x + w * 0.5, y + 18);

    const cx = Math.round(x + w * 0.5);
    const cy = Math.round(y + 84);

    // Chaqueta/bolsillo oscuro de Javi en primer plano
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(cx - 56, cy - 16, 112, 72);
    ctx.fillStyle = '#2d3752';
    ctx.fillRect(cx - 54, cy - 14, 108, 68);
    ctx.fillStyle = '#222a40';
    ctx.fillRect(cx - 54, cy + 28, 108, 26);

    // Costura y abertura del bolsillo
    ctx.fillStyle = '#131829';
    ctx.fillRect(cx - 34, cy - 2, 68, 10);
    ctx.fillStyle = '#53628a';
    ctx.fillRect(cx - 36, cy - 4, 72, 3);

    // Brazo y muñeca de Javi metidos dentro del bolsillo moviéndose
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(cx - 18 + meneoX, cy - 52 + meneoY, 36, 54);
    ctx.fillStyle = '#d4d8df';
    ctx.fillRect(cx - 16 + meneoX, cy - 50 + meneoY, 32, 36);
    ctx.fillStyle = '#1f232b';
    ctx.fillRect(cx - 16 + meneoX, cy - 18 + meneoY, 32, 5);
    ctx.fillStyle = '#f2c5a6';
    ctx.fillRect(cx - 14 + meneoX, cy - 13 + meneoY, 28, 15);

    // Borde inferior del bolsillo tapando la mano (para mantener el suspenso)
    ctx.fillStyle = '#384566';
    ctx.fillRect(cx - 38, cy + 4, 76, 36);
    ctx.fillStyle = '#53628a';
    ctx.fillRect(cx - 38, cy + 4, 76, 3);

    // Signos de interrogación flotando
    const qBob = Math.round(Math.sin(tiempo * 6) * 3);
    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('?', cx - 44, cy - 24 + qBob);
    ctx.fillText('?', cx + 44, cy - 20 - qBob);

    ctx.restore();
  }

  function dibujarZoomDedoFaby(ctx, viewW, tiempo, tCloseUp) {
    const w = Math.min(viewW - 22, 250);
    const h = 136;
    const x = Math.round((viewW - w) * 0.5);
    const y = 12;
    const t = typeof tCloseUp === 'number' ? tCloseUp : 1.5;
    const pMano = Math.max(0, Math.min(1, t / 0.65));
    const easeMano = 1 - Math.pow(1 - pMano, 3);
    const fabyEnojada = t >= 0.72;

    ctx.save();

    // Sombra y marco sobrio de close-up
    ctx.fillStyle = 'rgba(5, 7, 16, 0.72)';
    ctx.fillRect(x + 4, y + 4, w, h);

    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, '#17203d');
    grad.addColorStop(1, '#26243d');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    // Lucecitas desenfocadas de la plaza de Torino al fondo
    for (let i = 0; i < 6; i++) {
      const lx = x + 18 + i * Math.floor((w - 36) / 5);
      const ly = y + 20 + (i % 2) * 14;
      ctx.fillStyle = 'rgba(255, 214, 112, 0.22)';
      ctx.beginPath();
      ctx.arc(lx, ly, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Recorte interior para los personajes
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 2, y + 2, w - 4, h - 4);
    ctx.clip();

    const fJavi = Sprites.obtenerFicha('javi') || {
      piel: '#f2c5a6', pielSombra: '#d4a081', pielLuz: '#ffe0c7',
      pelo: '#241c1a', peloLuz: '#453835', barba: '#362a26',
      camisa: '#d4d8df', camisaSombra: '#aeb5c2', camisaBaja: '#1f232b'
    };
    const fFaby = Sprites.obtenerFicha('faby') || {
      piel: '#f3c7ad', pielSombra: '#d4a185', pielLuz: '#ffe2d1',
      pelo: '#8a6244', peloLuz: '#b08460',
      camisa: '#d998a8', camisaSombra: '#ba7889'
    };

    const jx = Math.round(x + w * 0.31);
    const jy = y + 72;
    const fx = Math.round(x + w * 0.72);
    const fy = y + 74;
    const bobJ = Math.round(Math.sin(tiempo * 3.5) * 1);
    const bobF = fabyEnojada ? 0 : Math.round(Math.sin(tiempo * 4 + 1) * 1);

    // --- JAVI (izquierda: camisa gris/negra + correa de bolso + barba + sin lentes, sonrisa pícara) ---
    // Torso (camisa gris claro arriba, franja negra abajo, igual a su sprite y retrato)
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(jx - 26, jy + 18, 52, 54);
    ctx.fillStyle = fJavi.camisa;
    ctx.fillRect(jx - 24, jy + 20, 48, 50);
    ctx.fillStyle = fJavi.camisaSombra;
    ctx.fillRect(jx - 24, jy + 20, 8, 50);
    ctx.fillRect(jx + 16, jy + 20, 8, 50);
    // Franja inferior oscura de la camisa
    ctx.fillStyle = fJavi.camisaBaja || '#1f232b';
    ctx.fillRect(jx - 24, jy + 46, 48, 24);
    // Correa diagonal del bolso cruzado
    ctx.fillStyle = '#14161c';
    ctx.fillRect(jx - 16, jy + 20, 7, 14);
    ctx.fillRect(jx - 11, jy + 32, 7, 14);
    ctx.fillRect(jx - 6, jy + 44, 7, 14);
    ctx.fillRect(jx - 1, jy + 56, 8, 14);
    // Cuello
    ctx.fillStyle = fJavi.pielSombra;
    ctx.fillRect(jx - 6, jy + 10, 12, 12);
    ctx.fillStyle = fJavi.piel;
    ctx.fillRect(jx - 4, jy + 12, 8, 9);
    // Cabeza
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(jx - 18, jy - 26 + bobJ, 36, 38);
    ctx.fillStyle = fJavi.piel;
    ctx.fillRect(jx - 16, jy - 24 + bobJ, 32, 34);
    ctx.fillStyle = fJavi.pielSombra;
    ctx.fillRect(jx - 16, jy - 24 + bobJ, 5, 34);
    ctx.fillStyle = fJavi.pielLuz;
    ctx.fillRect(jx - 8, jy - 19 + bobJ, 16, 4);
    // Barba característica de Javi
    ctx.fillStyle = fJavi.barba || '#362a26';
    ctx.fillRect(jx - 16, jy - 2 + bobJ, 32, 12);
    ctx.fillStyle = fJavi.piel;
    ctx.fillRect(jx - 7, jy - 1 + bobJ, 16, 7);
    ctx.fillStyle = fJavi.barba || '#362a26';
    ctx.fillRect(jx - 6, jy + 6 + bobJ, 14, 4);
    // Cabello oscuro con brillo
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(jx - 20, jy - 32 + bobJ, 40, 14);
    ctx.fillStyle = fJavi.pelo;
    ctx.fillRect(jx - 18, jy - 30 + bobJ, 36, 11);
    ctx.fillRect(jx - 18, jy - 20 + bobJ, 5, 11);
    ctx.fillRect(jx + 13, jy - 20 + bobJ, 5, 8);
    ctx.fillStyle = fJavi.peloLuz;
    ctx.fillRect(jx - 8, jy - 28 + bobJ, 15, 3);
    // Cejas y mirada pícara de reojo hacia Faby (sin lentes, igual a su sprite)
    ctx.fillStyle = fJavi.pelo;
    ctx.fillRect(jx - 9, jy - 14 + bobJ, 8, 2);
    ctx.fillRect(jx + 4, jy - 15 + bobJ, 8, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(jx - 8, jy - 10 + bobJ, 7, 6);
    ctx.fillRect(jx + 5, jy - 10 + bobJ, 7, 6);
    ctx.fillStyle = '#181824';
    ctx.fillRect(jx - 4, jy - 9 + bobJ, 3, 4);
    ctx.fillRect(jx + 9, jy - 9 + bobJ, 3, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(jx - 4, jy - 9 + bobJ, 1, 1);
    ctx.fillRect(jx + 9, jy - 9 + bobJ, 1, 1);
    // Sonrisa pícara de lado
    ctx.fillStyle = '#6b2e35';
    ctx.fillRect(jx - 2, jy + 2 + bobJ, 9, 2);
    ctx.fillRect(jx + 6, jy + 1 + bobJ, 3, 2);

    // --- MANO SUTIL DE JAVI (sube despacio a la altura del pecho entre los dos) ---
    const mx = Math.round(jx + 24 + easeMano * 12);
    const my = Math.round(jy + 44 - easeMano * 22);
    // Antebrazo discreto con manga gris de Javi
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(jx + 10, my + 8, mx - jx - 6, 12);
    ctx.fillStyle = fJavi.camisa;
    ctx.fillRect(jx + 12, my + 10, mx - jx - 10, 8);
    // Puño pequeño + dedito sutil levantado
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(mx - 6, my, 14, 14);
    ctx.fillStyle = fJavi.piel;
    ctx.fillRect(mx - 4, my + 2, 10, 10);
    if (easeMano > 0.35) {
      const hDedo = Math.round(Math.min(1, (easeMano - 0.35) / 0.65) * 11);
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(mx - 2, my - hDedo - 1, 6, hDedo + 3);
      ctx.fillStyle = fJavi.piel;
      ctx.fillRect(mx - 1, my - hDedo, 4, hDedo + 2);
    }

    // --- FABIANA (derecha: cabello castaño claro recogido + mechones + aros dorados + cárdigan rosa palo) ---
    const leanF = fabyEnojada ? 2 : -5;
    const fxDraw = fx + leanF;
    // Moño / recogido castaño claro detrás de la cabeza
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(fxDraw + 6, fy - 33 + bobF, 18, 17);
    ctx.fillStyle = fFaby.pelo;
    ctx.fillRect(fxDraw + 8, fy - 31 + bobF, 14, 13);
    ctx.fillStyle = fFaby.peloLuz;
    ctx.fillRect(fxDraw + 11, fy - 29 + bobF, 6, 4);
    // Cárdigan rosa palo abierto sobre top rosa suave (igual a su sprite y retrato)
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(fxDraw - 24, fy + 18, 48, 52);
    ctx.fillStyle = fFaby.camisa;
    ctx.fillRect(fxDraw - 22, fy + 20, 44, 48);
    ctx.fillStyle = fFaby.camisaSombra;
    ctx.fillRect(fxDraw - 22, fy + 20, 6, 48);
    ctx.fillRect(fxDraw + 16, fy + 20, 6, 48);
    // Franja interior rosa más claro + costuras del cárdigan
    ctx.fillStyle = '#e8b0be';
    ctx.fillRect(fxDraw - 9, fy + 20, 18, 48);
    ctx.fillStyle = '#b87687';
    ctx.fillRect(fxDraw - 11, fy + 20, 2, 48);
    ctx.fillRect(fxDraw + 9, fy + 20, 2, 48);
    // Cuello y rostro
    ctx.fillStyle = fFaby.pielSombra;
    ctx.fillRect(fxDraw - 5, fy + 10, 10, 10);
    ctx.fillStyle = fFaby.piel;
    ctx.fillRect(fxDraw - 4, fy + 12, 8, 8);
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(fxDraw - 17, fy - 24 + bobF, 34, 36);
    ctx.fillStyle = fFaby.piel;
    ctx.fillRect(fxDraw - 15, fy - 22 + bobF, 30, 32);
    ctx.fillStyle = fFaby.pielSombra;
    ctx.fillRect(fxDraw + 10, fy - 22 + bobF, 5, 32);
    ctx.fillStyle = fFaby.pielLuz;
    ctx.fillRect(fxDraw - 9, fy - 17 + bobF, 14, 4);
    // Cabello castaño claro superior + mechones finos a los lados del rostro
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(fxDraw - 19, fy - 28 + bobF, 38, 12);
    ctx.fillStyle = fFaby.pelo;
    ctx.fillRect(fxDraw - 17, fy - 26 + bobF, 34, 9);
    ctx.fillRect(fxDraw - 17, fy - 18 + bobF, 5, 22);
    ctx.fillRect(fxDraw + 12, fy - 18 + bobF, 5, 22);
    ctx.fillStyle = fFaby.peloLuz;
    ctx.fillRect(fxDraw - 9, fy - 24 + bobF, 15, 3);
    // Aros dorados característicos de Faby
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(fxDraw + 14, fy + 1 + bobF, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(fxDraw - 15, fy + 1 + bobF, 4.0, 0, Math.PI * 2);
    ctx.stroke();
    // Ojos y cejas (curiosa vs. fulminando con la mirada)
    if (fabyEnojada) {
      // Cejas fruncidas castañas
      ctx.fillStyle = '#5c3c26';
      ctx.fillRect(fxDraw - 12, fy - 12 + bobF, 8, 2);
      ctx.fillRect(fxDraw - 7, fy - 10 + bobF, 4, 2);
      ctx.fillRect(fxDraw + 1, fy - 10 + bobF, 4, 2);
      ctx.fillRect(fxDraw + 3, fy - 12 + bobF, 8, 2);
      // Ojos entrecerrados mirando hacia la mano de Javi
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fxDraw - 11, fy - 8 + bobF, 7, 4);
      ctx.fillRect(fxDraw + 2, fy - 8 + bobF, 7, 4);
      ctx.fillStyle = '#181824';
      ctx.fillRect(fxDraw - 11, fy - 7 + bobF, 3, 3);
      ctx.fillRect(fxDraw + 2, fy - 7 + bobF, 3, 3);
      // Boca seria/molesta
      ctx.fillStyle = '#7a2b38';
      ctx.fillRect(fxDraw - 6, fy + 2 + bobF, 10, 2);
      // Símbolo de fastidio sutil
      ctx.fillStyle = '#ff5964';
      ctx.fillRect(fxDraw + 18, fy - 24, 6, 2);
      ctx.fillRect(fxDraw + 20, fy - 26, 2, 6);
    } else {
      // Cejas suaves y mirada curiosa
      ctx.fillStyle = '#6b472e';
      ctx.fillRect(fxDraw - 11, fy - 13 + bobF, 7, 2);
      ctx.fillRect(fxDraw + 2, fy - 13 + bobF, 7, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fxDraw - 11, fy - 10 + bobF, 7, 6);
      ctx.fillRect(fxDraw + 2, fy - 10 + bobF, 7, 6);
      ctx.fillStyle = '#181824';
      ctx.fillRect(fxDraw - 11, fy - 8 + bobF, 3, 4);
      ctx.fillRect(fxDraw + 2, fy - 8 + bobF, 3, 4);
      ctx.fillStyle = '#a84a5a';
      ctx.fillRect(fxDraw - 4, fy + 2 + bobF, 6, 2);
    }

    ctx.restore();

    // Borde del recuadro
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    ctx.restore();
  }

  // =========================================================
  // CLOSE-UP PIXEL ART: GATITO BEBÉ NARANJA SALIENDO DEL KOALA
  // =========================================================
  function dibujarZoomGatitoNaranja(ctx, viewW, tiempo) {
    const w = Math.min(viewW - 22, 250);
    const h = 142;
    const x = Math.round((viewW - w) * 0.5);
    const y = 10;
    const bob = Math.round(Math.sin(tiempo * 5) * 2);

    ctx.save();

    ctx.fillStyle = 'rgba(5, 7, 16, 0.72)';
    ctx.fillRect(x + 4, y + 4, w, h);

    const grad = ctx.createRadialGradient(x + w * 0.5, y + 72, 10, x + w * 0.5, y + 72, 115);
    grad.addColorStop(0, '#4a2f24');
    grad.addColorStop(1, '#161b33');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);

    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🧡 ¡MIAU! FELIZ CUMPLEAÑOS, DANI 🧡', x + w * 0.5, y + 18);

    const cx = Math.round(x + w * 0.5);
    const cy = Math.round(y + 84);

    // Koala/mochila abierta de Javi en la parte inferior
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(cx - 44, cy + 4, 88, 40);
    ctx.fillStyle = '#252c40';
    ctx.fillRect(cx - 42, cy + 6, 84, 36);
    ctx.fillStyle = '#384361';
    ctx.fillRect(cx - 42, cy + 6, 84, 8);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(cx - 38, cy + 12, 76, 2); // cremallera

    // Gatito bebé naranja asomándose tierno
    const gy = cy - 10 + bob;
    // Orejitas
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(cx - 24, gy - 32, 14, 14);
    ctx.fillRect(cx + 10, gy - 32, 14, 14);
    ctx.fillStyle = '#f28c38';
    ctx.fillRect(cx - 22, gy - 30, 10, 12);
    ctx.fillRect(cx + 12, gy - 30, 10, 12);
    ctx.fillStyle = '#ffb5c0';
    ctx.fillRect(cx - 20, gy - 26, 6, 6);
    ctx.fillRect(cx + 14, gy - 26, 6, 6);

    // Cabeza redondita
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(cx - 26, gy - 20, 52, 36);
    ctx.fillStyle = '#f79c48';
    ctx.fillRect(cx - 24, gy - 18, 48, 32);
    // Rayitas atigradas en la frente
    ctx.fillStyle = '#c9621a';
    ctx.fillRect(cx - 8, gy - 18, 3, 7);
    ctx.fillRect(cx - 1, gy - 18, 3, 9);
    ctx.fillRect(cx + 6, gy - 18, 3, 7);
    // Hocico y mejillas crema
    ctx.fillStyle = '#ffe6c7';
    ctx.fillRect(cx - 14, gy - 2, 28, 14);

    // Ojitos grandes brillantes
    ctx.fillStyle = '#181824';
    ctx.fillRect(cx - 16, gy - 10, 8, 8);
    ctx.fillRect(cx + 8, gy - 10, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 15, gy - 9, 3, 3);
    ctx.fillRect(cx + 9, gy - 9, 3, 3);
    // Naricita rosada y boquita
    ctx.fillStyle = '#ff7b93';
    ctx.fillRect(cx - 3, gy - 1, 6, 4);
    ctx.fillStyle = '#73383c';
    ctx.fillRect(cx - 5, gy + 4, 10, 2);

    // Patitas naranjas agarradas al borde del koala
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(cx - 26, cy + 2, 14, 12);
    ctx.fillRect(cx + 12, cy + 2, 14, 12);
    ctx.fillStyle = '#ffe6c7';
    ctx.fillRect(cx - 24, cy + 4, 10, 8);
    ctx.fillRect(cx + 14, cy + 4, 10, 8);

    // Corazoncito flotando
    const cBob = Math.round(Math.sin(tiempo * 7) * 2);
    ctx.fillStyle = '#ff5964';
    ctx.fillRect(cx + 34, gy - 24 + cBob, 4, 4);
    ctx.fillRect(cx + 38, gy - 24 + cBob, 4, 4);
    ctx.fillRect(cx + 35, gy - 20 + cBob, 6, 3);
    ctx.fillRect(cx + 37, gy - 17 + cBob, 2, 2);

    ctx.restore();
  }

  // =========================================================
  // FOTO DEL FERRARI EN EL TELÉFONO DE CARTÓN Y FOAMI DE CARLITOS
  // =========================================================
  function dibujarFotoFerrari(ctx, viewW, tiempo) {
    const w = Math.min(viewW - 18, 282);
    const h = 148;
    const x = Math.round((viewW - w) * 0.5);
    const y = 7 + Math.round(Math.sin(tiempo * 3.0) * 1.1);

    ctx.save();

    ctx.fillStyle = 'rgba(5, 8, 18, 0.68)';
    ctx.fillRect(x + 4, y + 4, w, h);

    ctx.fillStyle = CONTORNO;
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#c89b63';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#a87a45';
    ctx.fillRect(x + w - 5, y, 5, h);
    ctx.fillRect(x, y + h - 4, w, 4);

    ctx.fillStyle = '#4ad1a7';
    ctx.fillRect(x + 4, y + 4, w - 10, h - 10);

    const sx = x + 10;
    const sy = y + 10;
    const sw = w - 22;
    const sh = h - 22;
    ctx.fillStyle = '#121d38';
    ctx.fillRect(sx, sy, sw, sh);

    ctx.fillStyle = '#0c1326';
    ctx.fillRect(sx, sy, sw, 14);
    ctx.fillStyle = '#5ce1b8';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('📶 5G+ ITALIA', sx + 6, sy + 10);
    ctx.fillStyle = '#ffd670';
    ctx.textAlign = 'right';
    ctx.fillText('18 PRO MAX • ∞%', sx + sw - 6, sy + 10);

    const fotoY = sy + 15;
    const fotoH = sh - 36;
    const cieloGrad = ctx.createLinearGradient(0, fotoY, 0, fotoY + fotoH);
    cieloGrad.addColorStop(0, '#0e1a3a');
    cieloGrad.addColorStop(0.65, '#2a3c69');
    cieloGrad.addColorStop(1, '#363b52');
    ctx.fillStyle = cieloGrad;
    ctx.fillRect(sx + 4, fotoY, sw - 8, fotoH);

    ctx.fillStyle = '#48608a';
    ctx.beginPath();
    ctx.moveTo(sx + 4, fotoY + 52);
    ctx.lineTo(sx + 48, fotoY + 20);
    ctx.lineTo(sx + 92, fotoY + 42);
    ctx.lineTo(sx + 148, fotoY + 16);
    ctx.lineTo(sx + 210, fotoY + 46);
    ctx.lineTo(sx + sw - 4, fotoY + 26);
    ctx.lineTo(sx + sw - 4, fotoY + 56);
    ctx.lineTo(sx + 4, fotoY + 56);
    ctx.fill();

    const mx = sx + sw - 54;
    ctx.fillStyle = '#804c3b';
    ctx.fillRect(mx - 10, fotoY + 34, 20, 22);
    ctx.fillRect(mx - 6, fotoY + 22, 12, 14);
    ctx.fillRect(mx - 1, fotoY + 8, 2, 15);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(mx - 2, fotoY + 6, 4, 3);

    ctx.fillStyle = '#252a3b';
    ctx.fillRect(sx + 4, fotoY + 54, sw - 8, fotoH - 54);
    ctx.fillStyle = '#ffd670';
    ctx.fillRect(sx + 16, fotoY + 66, 26, 2);
    ctx.fillRect(sx + 68, fotoY + 66, 26, 2);
    ctx.fillRect(sx + 120, fotoY + 66, 26, 2);

    dibujarFerrariEnCalle(ctx, sx + sw * 0.48, fotoY + 72, tiempo);

    const brillo = Math.sin(tiempo * 6) > 0;
    ctx.fillStyle = brillo ? '#ffffff' : '#ffd670';
    ctx.fillRect(sx + 14, fotoY + 10, 4, 4);

    ctx.fillStyle = '#14332d';
    ctx.fillRect(sx + 4, sy + sh - 19, sw - 8, 16);
    ctx.strokeStyle = '#5ce1b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 4.5, sy + sh - 18.5, sw - 9, 15);
    ctx.fillStyle = '#d9fff3';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('📤 ENVIADO AL CHAMO CARLITOS ✓✓', sx + sw * 0.5, sy + sh - 8);

    ctx.restore();
  }

  // =========================================================
  // MOVIMIENTO VIVO DE DANI EN MONOPATÍN CERCA DE LA FAMILIA
  // =========================================================
  function actualizarMonopatinDani(dt, api) {
    const { estado } = api;
    if (estado.modo === 'ANIMACION' || estado.modo === 'MINIJUEGO') return;
    if (estado.modo === 'DIALOGO' && !estado.flags.torino_resuelto) return;

    const npcDani = api.buscarNpcPorId('dani');
    if (!npcDani) return;
    const extra = api.obtenerExtraNpc(npcDani);
    if (extra.oculto) return;

    if (typeof extra.x !== 'number') extra.x = npcDani.x;
    if (typeof extra.dirPatines !== 'number') extra.dirPatines = 1;

    extra.x += extra.dirPatines * 42 * dt;
    if (extra.x > 612) {
      extra.x = 612;
      extra.dirPatines = -1;
    } else if (extra.x < 528) {
      extra.x = 528;
      extra.dirPatines = 1;
    }
    npcDani.dir = extra.dirPatines;
  }

  function actualizarDialogosIndividualesPostTorino(api) {
    if (!api.estado.flags.torino_resuelto) return;
    const mapa = {
      faby: 'torino_familia',
      fabrizio: 'torino_fabrizio',
      soly: 'torino_soly',
      luis: 'torino_luis',
      dani: 'torino_dani'
    };
    Object.keys(mapa).forEach((id) => {
      const npc = api.buscarNpcPorId(id);
      if (npc) npc.dialogoId = mapa[id];
    });
  }

  // =========================================================
  // REGISTRO DE LA ESCENA TORINO
  // =========================================================
  Escenas.registrarEscena({
    id: 'torino',
    nombreCorto: '🇮🇹 Torino',
    tituloHud: '🇮🇹 Torino — Piazza y Mole Antonelliana',
    etiquetaPrueba: '🇮🇹 Ir a Torino',
    anchoMundo: 880,
    sueloY: 220,
    inicioX: 118,
    destinoSiguiente: 'quito',
    vueloTexto: '🌀 Portal Musical ➔ Quito',
    vueloHaciaEuropa: false,
    portalX: 730,
    portalEtiqueta: '🌀 PORTAL A QUITO',
    npcs: [
      {
        id: 'faby',
        nombre: 'Fabiana',
        nombreGrupo: 'Faby, Soly y la familia',
        x: 368,
        dir: -1,
        poseBase: 'normal',
        requerido: true,
        dialogoId: 'torino_familia'
      },
      {
        id: 'fabrizio',
        nombre: 'Fabrizio',
        nombreGrupo: 'Faby, Soly y la familia',
        x: 406,
        dir: -1,
        poseBase: 'normal',
        requerido: false,
        dialogoId: 'torino_familia'
      },
      {
        id: 'soly',
        nombre: 'Soliana',
        nombreGrupo: 'Faby, Soly y la familia',
        x: 452,
        dir: -1,
        poseBase: 'normal',
        requerido: false,
        dialogoId: 'torino_familia'
      },
      {
        id: 'luis',
        nombre: 'Luis',
        nombreGrupo: 'Faby, Soly y la familia',
        x: 494,
        dir: -1,
        poseBase: 'guitarra',
        requerido: false,
        dialogoId: 'torino_familia'
      },
      {
        id: 'dani',
        nombre: 'Dani',
        nombreGrupo: 'Faby, Soly y la familia',
        x: 548,
        dir: -1,
        poseBase: 'monopatin',
        requerido: false,
        dialogoId: 'torino_familia'
      },
      {
        id: 'carterista',
        nombre: 'Carterista',
        x: 60,
        dir: 1,
        poseBase: 'caminando',
        requerido: false,
        dialogoId: 'torino_familia'
      }
    ],

    alEntrar(api) {
      const npcLadron = api.buscarNpcPorId('carterista');
      if (npcLadron) {
        const extraL = api.obtenerExtraNpc(npcLadron);
        extraL.oculto = true;
        extraL.llevaRegalo = false;
      }
      actualizarDialogosIndividualesPostTorino(api);
      return false;
    },

    alReiniciarPrueba(api) {
      const { estado } = api;
      estado.flags.torino_resuelto = false;
      estado.flags.pista_quito = false;
      estado.flags.foto_ferrari_enviada = false;
      estado.flags.portal_torino_abierto = false;
      estado.flags.gatito_dani_entregado = false;
      ['faby', 'fabrizio', 'soly', 'luis', 'dani', 'carterista'].forEach((id) => {
        delete estado.hablados['torino:' + id];
        delete estado.posesPersistentes['torino:' + id];
        delete estado.npcExtras['torino:' + id];
        const npc = api.buscarNpcPorId(id);
        if (npc) npc.dialogoId = 'torino_familia';
      });
    },

    alActualizar(dt, api) {
      actualizarMonopatinDani(dt, api);
    },

    obtenerObjetivoCamaraDialogo(api) {
      if (api.estado.extrasEscena.focoRoboX) {
        return api.estado.extrasEscena.focoRoboX;
      }
      if (api.estado.extrasEscena.focoPortalX) {
        return api.estado.extrasEscena.focoPortalX;
      }
      return 425;
    },

    alCerrarDialogo(api) {
      api.estado.extrasEscena.mostrarHurgandoBolsillo = false;
      api.estado.extrasEscena.mostrarDedoFaby = false;
      api.estado.extrasEscena.mostrarFotoFerrari = false;
      api.estado.extrasEscena.mostrarGatitoZoom = false;
      api.estado.extrasEscena.focoRoboX = null;
      api.estado.extrasEscena.focoPortalX = null;
      api.estado.extrasEscena.ferrariX = null;
      actualizarDialogosIndividualesPostTorino(api);
    },

    alCerrarAcciones: {
      minijuego_carterista(api) {
        return api.iniciarCinematica('dani_arranca_persecucion');
      }
    },

    cinematicas: {
      // 0a. Faby camina curiosa acercándose a Javi antes de la broma del dedo
      faby_se_acerca: {
        iniciar(api) {
          const { estado } = api;
          const npcFaby = api.buscarNpcPorId('faby');
          const extraF = npcFaby ? api.obtenerExtraNpc(npcFaby) : null;

          api.ocultarUIAnimacion();
          if (npcFaby && extraF) {
            if (typeof extraF.x !== 'number') extraF.x = npcFaby.x;
            npcFaby.dir = -1;
            estado.posesPersistentes[api.claveNpc(npcFaby)] = 'caminando';
          }

          return {
            npcFaby,
            extraF,
            destinoX: Math.max(estado.jugador.x + 28, 336)
          };
        },
        actualizar(c, dt, api) {
          const { estado } = api;
          if (c.extraF && c.extraF.x > c.destinoX) {
            c.extraF.x = Math.max(c.destinoX, c.extraF.x - 52 * dt);
            if (c.extraF.x <= c.destinoX) {
              estado.posesPersistentes[api.claveNpc(c.npcFaby)] = 'normal';
              api.finalizarCinematicaADialogo(false);
            }
          } else {
            if (c.npcFaby) estado.posesPersistentes[api.claveNpc(c.npcFaby)] = 'normal';
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 0b. Fase 1: Javi hurga el bolsillo con suspenso (~2.9s) antes de mostrar las 2 opciones
      broma_dedo_hurgar: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          api.ocultarUIAnimacion();
          AudioMod.cambiarMusica('torino_suspenso');
          estado.extrasEscena.mostrarHurgandoBolsillo = true;
          estado.extrasEscena.mostrarDedoFaby = false;
          estado.extrasEscena.tiempoCloseUpDedo = 0;
          return {};
        },
        actualizar(c, dt, api) {
          if (c.t >= 2.9) {
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 0c. Fase 2: Pequeño close-up de Javi y Fabiana donde Javi le muestra el dedo de forma sutil
      broma_dedo_closeup: {
        iniciar(api) {
          const { estado } = api;
          api.ocultarUIAnimacion();
          estado.extrasEscena.mostrarHurgandoBolsillo = false;
          estado.extrasEscena.mostrarDedoFaby = true;
          estado.extrasEscena.tiempoCloseUpDedo = 0;
          return { sonado: false };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          estado.extrasEscena.tiempoCloseUpDedo = c.t;
          if (!c.sonado && c.t >= 0.55) {
            c.sonado = true;
            AudioMod.reproducirEfecto('suspenso_broma');
          }
          if (c.t >= 1.75) {
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 1. El carterista cruza corriendo, arrebata el regalo a Javi y escapa hacia la derecha
      robo_carterista: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcLadron = api.buscarNpcPorId('carterista');
          const extraL = npcLadron ? api.obtenerExtraNpc(npcLadron) : null;

          api.ocultarUIAnimacion();
          AudioMod.setVolumenDialogo(false);

          if (npcLadron && extraL) {
            extraL.oculto = false;
            extraL.x = Math.max(40, estado.jugador.x - 165);
            extraL.llevaRegalo = false;
            npcLadron.dir = 1;
          }

          return {
            npcLadron,
            extraL,
            xJavi: estado.jugador.x,
            xParada: estado.jugador.x + 255,
            robado: false,
            timerPaso: 0
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          const vel = 275;

          if (c.extraL) {
            c.extraL.x += vel * dt;
            c.timerPaso += dt;
            if (c.timerPaso > 0.12) {
              c.timerPaso = 0;
              AudioMod.efectoPaso(false);
            }

            if (!c.robado && c.extraL.x >= c.xJavi - 6) {
              c.robado = true;
              c.extraL.llevaRegalo = true;
              estado.jugador.llevaRegalo = false;
              estado.jugador.posePersistente = 'sorprendido';
              estado.jugador.dir = 1;
              estado.shake = 0.25;
              AudioMod.efectoRobo();
              api.crearChispas(c.xJavi + 6, estado.escenaActual.sueloY - 26, '#ffd670', '#ff5964', 18);
            }

            api.enfocarCamara(Math.min(c.extraL.x, c.xJavi + 145), dt, 9);

            if (c.extraL.x >= c.xParada) {
              c.extraL.x = c.xParada;
              if (c.npcLadron) c.npcLadron.dir = -1;
              estado.extrasEscena.focoRoboX = (c.xJavi + c.xParada) * 0.5;
              api.finalizarCinematicaADialogo(false);
            }
          } else {
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 2. Dani arranca en monopatín tras el ladrón y dispara el minijuego
      dani_arranca_persecucion: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcLadron = api.buscarNpcPorId('carterista');
          const extraL = npcLadron ? api.obtenerExtraNpc(npcLadron) : null;
          const npcDani = api.buscarNpcPorId('dani');
          const extraD = npcDani ? api.obtenerExtraNpc(npcDani) : null;

          api.ocultarUIAnimacion();
          AudioMod.cambiarMusica('torino_persecucion');
          AudioMod.efectoOpcion();

          if (npcLadron && extraL) {
            npcLadron.dir = 1;
          }
          if (npcDani && extraD) {
            if (typeof extraD.x !== 'number') extraD.x = npcDani.x;
            npcDani.dir = 1;
          }

          return { npcLadron, extraL, npcDani, extraD };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          if (c.extraL) c.extraL.x += 270 * dt;
          if (c.extraD) c.extraD.x += 250 * dt;

          if (c.t >= 0.72) {
            if (c.extraL) c.extraL.oculto = true;
            if (c.extraD) c.extraD.oculto = true;
            estado.cinematica = null;

            const npcFaby = api.buscarNpcPorId('faby');
            api.iniciarMinijuego('carterista', {
              etiquetaBoton: '💥 ¡GOLPEAR!',
              onCompletar: () => {
                AudioMod.cambiarMusica('torino');
                api.iniciarCinematica('dani_regresa_regalo', npcFaby);
              }
            });
          }
        }
      },

      // 3. Dani vuelve en monopatín con el regalo recuperado
      dani_regresa_regalo: {
        iniciar(api, npcFaby) {
          const { estado, AudioMod } = api;
          const npcDani = api.buscarNpcPorId('dani');
          const extraD = npcDani ? api.obtenerExtraNpc(npcDani) : null;

          api.ocultarUIAnimacion();
          estado.jugador.posePersistente = 'feliz';
          estado.jugador.dir = 1;

          if (npcDani && extraD) {
            extraD.oculto = false;
            extraD.x = Math.min(estado.escenaActual.anchoMundo - 40, estado.jugador.x + 280);
            extraD.llevaRegalo = true;
            npcDani.dir = -1;
            estado.posesPersistentes[api.claveNpc(npcDani)] = 'monopatin';
          }

          AudioMod.efectoPista();
          return {
            npcDani,
            extraD,
            npcFaby,
            destinoX: estado.jugador.x + 36
          };
        },
        actualizar(c, dt, api) {
          const { estado } = api;
          if (c.extraD) {
            c.extraD.x -= 210 * dt;
            api.enfocarCamara((estado.jugador.x + c.extraD.x) * 0.5, dt, 7);

            if (c.extraD.x <= c.destinoX) {
              c.extraD.x = c.destinoX;
              c.extraD.llevaRegalo = false;
              estado.jugador.llevaRegalo = true;
              estado.jugador.posePersistente = null;
              if (c.npcDani) {
                estado.posesPersistentes[api.claveNpc(c.npcDani)] = 'feliz';
              }
              api.crearChispas(estado.jugador.x + 16, estado.escenaActual.sueloY - 28, '#ffd670', '#5ce1b8', 22);
              estado.cinematica = null;
              api.iniciarDialogoPorId('torino_post_persecucion', c.npcFaby || c.npcDani);
            }
          } else {
            estado.cinematica = null;
            api.iniciarDialogoPorId('torino_post_persecucion', c.npcFaby);
          }
        }
      },

      // 4. Un Ferrari último modelo rojo pasa rugiendo por Torino
      pasa_ferrari: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          api.ocultarUIAnimacion();
          estado.extrasEscena.ferrariX = estado.camX - 90;
          AudioMod.reproducirEfecto('ferrari_motor');
          return {
            vel: 490,
            finX: estado.camX + estado.viewW + 140
          };
        },
        actualizar(c, dt, api) {
          const { estado } = api;
          estado.extrasEscena.ferrariX += c.vel * dt;

          const mirandoDer = estado.extrasEscena.ferrariX >= estado.jugador.x;
          estado.jugador.dir = mirandoDer ? 1 : -1;

          if (estado.extrasEscena.ferrariX >= c.finX) {
            estado.extrasEscena.ferrariX = null;
            estado.jugador.dir = 1;
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 5. Luis toca un acordazo brutal con la guitarra y abre el portal a Quito
      portal_guitarra_luis: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          const npcLuis = api.buscarNpcPorId('luis');
          api.ocultarUIAnimacion();
          if (npcLuis) {
            npcLuis.dir = 1;
            estado.posesPersistentes[api.claveNpc(npcLuis)] = 'acorde_portal';
          }
          estado.shake = 0.35;
          estado.extrasEscena.escalaPortal = 0.05;
          estado.extrasEscena.ondaGuitarra = 0;
          AudioMod.reproducirEfecto('guitarra_portal');
          api.crearChispas(494, estado.escenaActual.sueloY - 26, '#ffd670', '#c97bff', 22);
          return { npcLuis, abierto: false };
        },
        actualizar(c, dt, api) {
          const { estado } = api;
          api.enfocarCamara(590, dt, 6);
          estado.extrasEscena.ondaGuitarra = Math.min(1, c.t / 0.7);

          if (c.t >= 0.35) {
            estado.flags.portal_torino_abierto = true;
            estado.extrasEscena.escalaPortal = Math.min(1, (c.t - 0.35) / 0.85);
            if (!c.abierto) {
              c.abierto = true;
              api.crearChispas(estado.escenaActual.portalX, estado.escenaActual.sueloY - 30, '#ffd670', '#5ce1b8', 28);
            }
          }

          if (c.t >= 1.55) {
            if (c.npcLuis) {
              c.npcLuis.dir = -1;
              estado.posesPersistentes[api.claveNpc(c.npcLuis)] = 'guitarra';
            }
            estado.extrasEscena.ondaGuitarra = null;
            estado.extrasEscena.focoPortalX = 520;
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 6. Javi saca el gatito bebé naranja del koala/mochila para Dani
      entrega_gatito_dani: {
        iniciar(api) {
          const { estado, AudioMod } = api;
          api.ocultarUIAnimacion();
          estado.extrasEscena.focoPortalX = null;
          estado.extrasEscena.mostrarGatitoZoom = true;
          estado.flags.gatito_dani_entregado = true;
          AudioMod.reproducirEfecto('maullido_gatito');
          api.crearChispas(estado.jugador.x + 22, estado.escenaActual.sueloY - 24, '#ffd670', '#f79c48', 20);
          return {};
        },
        actualizar(c, dt, api) {
          const { estado } = api;
          if (c.t >= 1.85) {
            estado.extrasEscena.mostrarGatitoZoom = false;
            api.finalizarCinematicaADialogo(false);
          }
        }
      }
    },

    alDibujarMundo(ctx, api) {
      const { estado } = api;
      const sueloY = estado.escenaActual.sueloY;
      const camX = estado.camX;
      const tiempo = estado.tiempo;

      // Onda musical viajando desde la guitarra de Luis hasta el portal
      if (typeof estado.extrasEscena.ondaGuitarra === 'number') {
        const p = estado.extrasEscena.ondaGuitarra;
        const ox = 494 + (estado.escenaActual.portalX - 494) * p - camX;
        const oy = sueloY - 26;
        ctx.save();
        ctx.strokeStyle = '#ffd670';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ox, oy, 8 + p * 14, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        ctx.strokeStyle = '#c97bff';
        ctx.beginPath();
        ctx.arc(ox - 6, oy, 5 + p * 10, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        ctx.restore();
      }

      // Portal musical abierto por Luis (permanece activo para caminar hacia él)
      if (estado.flags.portal_torino_abierto || estado.flags.torino_resuelto) {
        const sc = typeof estado.extrasEscena.escalaPortal === 'number'
          ? estado.extrasEscena.escalaPortal
          : 1;
        dibujarPortalMusical(
          ctx,
          estado.escenaActual.portalX - camX,
          sueloY,
          tiempo,
          sc,
          estado.flags.torino_resuelto ? estado.escenaActual.portalEtiqueta : null
        );
      }

      // Gatito bebé naranja acompañando a Dani en la plaza
      if (estado.flags.gatito_dani_entregado) {
        const npcDani = api.buscarNpcPorId('dani');
        const extraD = npcDani ? api.obtenerExtraNpc(npcDani) : null;
        const dx = (extraD && typeof extraD.x === 'number') ? extraD.x : (npcDani ? npcDani.x : 548);
        dibujarGatitoNaranjaEnMundo(ctx, dx + 18 - camX, sueloY, tiempo);
      }

      const fx = estado.extrasEscena.ferrariX;
      if (typeof fx === 'number') {
        dibujarFerrariEnCalle(ctx, fx - camX, sueloY, tiempo);
      }
    },

    alDibujarOverlay(ctx, api) {
      const { estado } = api;
      const c = estado.cinematica;

      if (c && c.tipo === 'pasa_ferrari') {
        api.dibujarBannerArcade('🏎️ ¡VROOOM! ¡UN FERRARI ÚLTIMO MODELO!', 12, '#ff5964', '#ffd670');
      }

      if (estado.extrasEscena.mostrarHurgandoBolsillo) {
        dibujarZoomHurgandoBolsillo(ctx, estado.viewW, estado.tiempo);
      }

      if (estado.extrasEscena.mostrarDedoFaby) {
        dibujarZoomDedoFaby(ctx, estado.viewW, estado.tiempo, estado.extrasEscena.tiempoCloseUpDedo);
      }

      if (estado.extrasEscena.mostrarFotoFerrari) {
        dibujarFotoFerrari(ctx, estado.viewW, estado.tiempo);
      }

      if (estado.extrasEscena.mostrarGatitoZoom) {
        dibujarZoomGatitoNaranja(ctx, estado.viewW, estado.tiempo);
      }
    },

    dibujarFondo(ctx, camX, tiempo, listoParaViajar) {
      // 1. Cielo invernal atardecer-noche de Torino
      const cielo = ctx.createLinearGradient(0, 0, 0, 220);
      cielo.addColorStop(0, '#0a1026');
      cielo.addColorStop(0.52, '#1f2b52');
      cielo.addColorStop(1, '#4d3a5c');
      ctx.fillStyle = cielo;
      ctx.fillRect(0, 0, 480, 220);

      Escenas.dibujarEstrellas(ctx, tiempo, 118);

      const lunaX = 395 - camX * 0.04;
      const haloLuna = ctx.createRadialGradient(lunaX, 36, 4, lunaX, 36, 34);
      haloLuna.addColorStop(0, 'rgba(255, 240, 200, 0.30)');
      haloLuna.addColorStop(1, 'rgba(255, 240, 200, 0)');
      ctx.fillStyle = haloLuna;
      ctx.beginPath();
      ctx.arc(lunaX, 36, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5d4';
      ctx.beginPath();
      ctx.arc(lunaX, 36, 8, 0, Math.PI * 2);
      ctx.fill();

      // 2. Alpes nevados en parallax lejano
      ctx.save();
      ctx.translate(-Math.round(camX * 0.14), 0);

      ctx.fillStyle = '#243154';
      ctx.beginPath();
      ctx.moveTo(-20, 220);
      ctx.lineTo(55, 114);
      ctx.lineTo(135, 140);
      ctx.lineTo(225, 88);
      ctx.lineTo(315, 132);
      ctx.lineTo(420, 96);
      ctx.lineTo(520, 138);
      ctx.lineTo(630, 102);
      ctx.lineTo(720, 220);
      ctx.fill();

      const picos = [
        [55, 114, 18],
        [225, 88, 24],
        [420, 96, 22],
        [630, 102, 20]
      ];
      picos.forEach(([px, py, rw]) => {
        ctx.fillStyle = '#d9ebff';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - rw, py + rw * 0.95);
        ctx.lineTo(px - rw * 0.3, py + rw * 0.72);
        ctx.lineTo(px, py + rw * 1.05);
        ctx.lineTo(px + rw * 0.4, py + rw * 0.75);
        ctx.lineTo(px + rw, py + rw * 0.92);
        ctx.closePath();
        ctx.fill();
      });

      // 3. Mole Antonelliana iluminada
      const mx = 278;
      const myBase = 216;
      const haloMole = ctx.createRadialGradient(mx, 118, 10, mx, 118, 86);
      haloMole.addColorStop(0, 'rgba(255, 210, 130, 0.22)');
      haloMole.addColorStop(1, 'rgba(255, 210, 130, 0)');
      ctx.fillStyle = haloMole;
      ctx.beginPath();
      ctx.arc(mx, 118, 86, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5c3c47';
      ctx.fillRect(mx - 28, myBase - 54, 56, 54);
      ctx.fillStyle = '#754d59';
      ctx.fillRect(mx - 28, myBase - 54, 28, 54);
      ctx.fillStyle = '#d9b589';
      ctx.fillRect(mx - 30, myBase - 56, 60, 4);
      for (let cx = -22; cx <= 20; cx += 7) {
        ctx.fillStyle = '#ffe599';
        ctx.fillRect(mx + cx, myBase - 46, 3, 14);
      }

      ctx.beginPath();
      ctx.moveTo(mx - 24, myBase - 56);
      ctx.quadraticCurveTo(mx - 20, myBase - 96, mx - 6, myBase - 112);
      ctx.lineTo(mx + 6, myBase - 112);
      ctx.quadraticCurveTo(mx + 20, myBase - 96, mx + 24, myBase - 56);
      ctx.closePath();
      ctx.fillStyle = '#824b4d';
      ctx.fill();

      ctx.strokeStyle = '#ffd68a';
      ctx.lineWidth = 1;
      [-12, 0, 12].forEach((nx) => {
        ctx.beginPath();
        ctx.moveTo(mx + nx, myBase - 56);
        ctx.quadraticCurveTo(mx + nx * 0.6, myBase - 86, mx + nx * 0.2, myBase - 112);
        ctx.stroke();
      });

      ctx.fillStyle = '#c4966c';
      ctx.fillRect(mx - 6, myBase - 126, 12, 14);
      ctx.fillStyle = '#fff0b3';
      ctx.fillRect(mx - 3, myBase - 123, 2, 8);
      ctx.fillRect(mx + 1, myBase - 123, 2, 8);

      ctx.fillStyle = '#8c5a4d';
      ctx.fillRect(mx - 2, myBase - 152, 4, 26);
      ctx.fillRect(mx - 1, myBase - 166, 2, 14);
      const brilloEstrella = Math.sin(tiempo * 5) > -0.2;
      ctx.fillStyle = brilloEstrella ? '#ffea80' : '#d9981e';
      ctx.fillRect(mx - 2, myBase - 170, 4, 4);
      if (brilloEstrella) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mx - 1, myBase - 169, 2, 2);
      }

      ctx.restore();

      // 4. Pórticos y edificios clásicos turineses en plano medio
      ctx.save();
      ctx.translate(-Math.round(camX * 0.45), 0);

      const edificios = [
        { x: 10,  w: 118, h: 92, col: '#69473e', luz: '#825a4e' },
        { x: 138, w: 104, h: 84, col: '#5c464a', luz: '#73585d' },
        { x: 356, w: 122, h: 94, col: '#6e4e42', luz: '#8a6456' },
        { x: 488, w: 112, h: 86, col: '#57424a', luz: '#6e545e' },
        { x: 608, w: 108, h: 88, col: '#6b4a3e', luz: '#855d4f' }
      ];

      edificios.forEach((ed) => {
        const topY = 220 - ed.h;
        ctx.fillStyle = ed.col;
        ctx.fillRect(ed.x, topY, ed.w, ed.h);
        ctx.fillStyle = ed.luz;
        ctx.fillRect(ed.x, topY, ed.w, 6);
        ctx.fillStyle = '#d9be9c';
        ctx.fillRect(ed.x - 2, topY - 4, ed.w + 4, 4);

        for (let wx = ed.x + 12; wx < ed.x + ed.w - 16; wx += 22) {
          ctx.fillStyle = '#ffd580';
          ctx.fillRect(wx, topY + 14, 10, 18);
          ctx.fillStyle = '#472c27';
          ctx.fillRect(wx + 4, topY + 14, 2, 18);
          ctx.fillRect(wx, topY + 22, 10, 2);
        }

        for (let ax = ed.x + 10; ax < ed.x + ed.w - 20; ax += 26) {
          ctx.fillStyle = '#261d29';
          ctx.fillRect(ax, 182, 16, 38);
          ctx.fillStyle = '#ffe299';
          ctx.fillRect(ax + 3, 190, 10, 14);
        }
      });

      ctx.fillStyle = '#18243d';
      ctx.fillRect(388, 170, 56, 11);
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 1;
      ctx.strokeRect(388.5, 170.5, 55, 10);
      ctx.fillStyle = '#ffd670';
      ctx.font = 'bold 6px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CAFFÈ TORINO', 416, 178);

      ctx.restore();

      // 5. Primer plano: Piazza adoquinada, árbol navideño, faroles y guirnaldas
      ctx.save();
      ctx.translate(-Math.round(camX), 0);

      ctx.fillStyle = '#292d3d';
      ctx.fillRect(0, 220, this.anchoMundo, 50);
      ctx.fillStyle = '#6c728a';
      ctx.fillRect(0, 217, this.anchoMundo, 4);
      ctx.fillStyle = '#9aa2bd';
      ctx.fillRect(0, 217, this.anchoMundo, 1);

      ctx.fillStyle = '#383e54';
      for (let sx = 0; sx < this.anchoMundo; sx += 22) {
        ctx.fillRect(sx, 226, 16, 3);
        ctx.fillRect(sx + 10, 236, 16, 3);
      }

      ctx.fillStyle = '#1b2238';
      ctx.fillRect(210, 182, 74, 15);
      ctx.strokeStyle = '#ffd670';
      ctx.lineWidth = 1;
      ctx.strokeRect(210.5, 182.5, 73, 14);
      ctx.fillStyle = '#4d3a2c';
      ctx.fillRect(245, 197, 4, 23);
      ctx.fillStyle = '#ffd670';
      ctx.font = 'bold 7px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TORINO • ITALIA', 247, 192);

      const bx = 247;
      ctx.fillStyle = '#1f9e55';
      ctx.fillRect(bx - 12, 177, 8, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 4, 177, 8, 4);
      ctx.fillStyle = '#d93848';
      ctx.fillRect(bx + 4, 177, 8, 4);

      Escenas.dibujarBancoPlaza(ctx, 430, 220);
      Escenas.dibujarBancoPlaza(ctx, 680, 220);

      const ax = 305;
      ctx.fillStyle = '#4d2f23';
      ctx.fillRect(ax - 3, 204, 6, 16);
      ctx.fillStyle = '#195e44';
      ctx.fillRect(ax - 17, 190, 34, 15);
      ctx.fillRect(ax - 13, 177, 26, 14);
      ctx.fillRect(ax - 9, 165, 18, 13);
      ctx.fillRect(ax - 5, 156, 10, 10);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(ax - 2, 150, 4, 5);
      const lucesA = [
        [ax - 9, 196, '#ff5964'], [ax + 7, 194, '#ffd670'],
        [ax - 6, 182, '#ffffff'], [ax + 5, 181, '#1f9e55'],
        [ax, 170, '#ffd670']
      ];
      lucesA.forEach(([lx, ly, col], idx) => {
        if (Math.sin(tiempo * 4.4 + idx) > -0.3) {
          ctx.fillStyle = col;
          ctx.fillRect(lx, ly, 2, 2);
        }
      });

      const faroles = [75, 275, 475, 675, 845];
      faroles.forEach((fx) => Escenas.dibujarFarol(ctx, fx, 220, tiempo, '#ffebb3'));
      Escenas.dibujarGuirnaldaNavidena(ctx, 75, 275, 170, tiempo);
      Escenas.dibujarGuirnaldaNavidena(ctx, 275, 475, 170, tiempo);
      Escenas.dibujarGuirnaldaNavidena(ctx, 475, 675, 170, tiempo);

      ctx.restore();
    }
  });
})();