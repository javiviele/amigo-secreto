window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const AudioMod = window.JuegoNavidad.Audio;
  const Sprites = window.JuegoNavidad.Sprites;
  const Historia = window.JuegoNavidad.Historia;

  // --- VOZ DE SORELYS ---
  AudioMod.registrarPerfiles({
    sorelys: { base: 345, rango: 80, tipo: 'triangle', formante: 1380, dur: 0.062, vol: 0.28 }
  });

  // --- SONIDOS REALES DE GATOS EN WEB AUDIO (SIN TOCAR audio.js) ---
  // 1. Maullido vocal ("mi-aaauu~") con barrido de tono y formantes
  AudioMod.registrarEfecto('gato_maullido', function (env, tono) {
    const ctx = env.ctx;
    const sfxGain = env.sfxGain;
    const ahora = ctx.currentTime;
    const mult = typeof tono === 'number' ? tono : 1;
    const base = 560 * mult;
    const dur = 0.38;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';

    [osc1, osc2].forEach((osc, idx) => {
      const det = idx === 0 ? 1 : 1.006;
      osc.frequency.setValueAtTime(base * 0.86 * det, ahora);
      osc.frequency.exponentialRampToValueAtTime(base * 1.28 * det, ahora + 0.11);
      osc.frequency.exponentialRampToValueAtTime(base * 1.14 * det, ahora + 0.21);
      osc.frequency.exponentialRampToValueAtTime(base * 0.76 * det, ahora + dur);
    });

    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.setValueAtTime(3.2, ahora);
    f1.frequency.setValueAtTime(750 * mult, ahora);
    f1.frequency.exponentialRampToValueAtTime(1180 * mult, ahora + 0.12);
    f1.frequency.exponentialRampToValueAtTime(560 * mult, ahora + dur);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.setValueAtTime(4.0, ahora);
    f2.frequency.setValueAtTime(1850 * mult, ahora);
    f2.frequency.exponentialRampToValueAtTime(2400 * mult, ahora + 0.10);
    f2.frequency.exponentialRampToValueAtTime(1050 * mult, ahora + dur);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.85, ahora);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.55, ahora);

    const envGain = ctx.createGain();
    envGain.gain.setValueAtTime(0.001, ahora);
    envGain.gain.linearRampToValueAtTime(0.28, ahora + 0.045);
    envGain.gain.setValueAtTime(0.24, ahora + 0.22);
    envGain.gain.exponentialRampToValueAtTime(0.001, ahora + dur);

    osc1.connect(f1);
    osc2.connect(f1);
    osc1.connect(f2);
    f1.connect(g1);
    f2.connect(g2);
    g1.connect(envGain);
    g2.connect(envGain);
    envGain.connect(sfxGain);

    osc1.start(ahora);
    osc2.start(ahora);
    osc1.stop(ahora + dur + 0.03);
    osc2.stop(ahora + dur + 0.03);
  });

  // 2. Ronroneo ("prrrrr~") con vibración grave + trino audible en teléfono
  AudioMod.registrarEfecto('gato_ronroneo', function (env, tono) {
    const ctx = env.ctx;
    const sfxGain = env.sfxGain;
    const ahora = ctx.currentTime;
    const mult = typeof tono === 'number' ? tono : 1;
    const dur = 0.62;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(92 * Math.min(1.15, Math.max(0.85, mult)), ahora);

    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.setValueAtTime(240, ahora);
    filtro.Q.setValueAtTime(2.2, ahora);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(25, ahora);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.11, ahora);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.001, ahora);
    amp.gain.linearRampToValueAtTime(0.16, ahora + 0.08);
    amp.gain.setValueAtTime(0.15, ahora + 0.44);
    amp.gain.exponentialRampToValueAtTime(0.001, ahora + dur);

    lfo.connect(lfoGain);
    lfoGain.connect(amp.gain);
    osc.connect(filtro);
    filtro.connect(amp);
    amp.connect(sfxGain);

    osc.start(ahora);
    lfo.start(ahora);
    osc.stop(ahora + dur + 0.03);
    lfo.stop(ahora + dur + 0.03);

    const trino = ctx.createOscillator();
    const tFiltro = ctx.createBiquadFilter();
    const tGain = ctx.createGain();
    trino.type = 'triangle';
    trino.frequency.setValueAtTime(370 * mult, ahora + 0.02);
    trino.frequency.exponentialRampToValueAtTime(590 * mult, ahora + 0.18);
    tFiltro.type = 'bandpass';
    tFiltro.frequency.setValueAtTime(1150 * mult, ahora + 0.02);
    tFiltro.Q.setValueAtTime(2.5, ahora + 0.02);
    tGain.gain.setValueAtTime(0.001, ahora + 0.02);
    tGain.gain.linearRampToValueAtTime(0.18, ahora + 0.06);
    tGain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.21);

    trino.connect(tFiltro);
    tFiltro.connect(tGain);
    tGain.connect(sfxGain);
    trino.start(ahora + 0.02);
    trino.stop(ahora + 0.23);
  });

  // 3. Trino juguetón ("¡Mrrp!") al brincar o ser acariciado
  AudioMod.registrarEfecto('gato_trino', function (env, tono) {
    const ctx = env.ctx;
    const sfxGain = env.sfxGain;
    const ahora = ctx.currentTime;
    const mult = typeof tono === 'number' ? tono : 1;
    const dur = 0.24;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420 * mult, ahora);
    osc.frequency.exponentialRampToValueAtTime(820 * mult, ahora + 0.15);
    osc.frequency.exponentialRampToValueAtTime(640 * mult, ahora + dur);

    const vib = ctx.createOscillator();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(30, ahora);
    const vibGain = ctx.createGain();
    vibGain.gain.setValueAtTime(34, ahora);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.setValueAtTime(1450 * mult, ahora);
    filtro.Q.setValueAtTime(2.4, ahora);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ahora);
    gain.gain.linearRampToValueAtTime(0.24, ahora + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + dur);

    osc.connect(filtro);
    filtro.connect(gain);
    gain.connect(sfxGain);

    osc.start(ahora);
    vib.start(ahora);
    osc.stop(ahora + dur + 0.02);
    vib.stop(ahora + dur + 0.02);
  });

  // --- MÚSICA: Campana sobre Campana en clave de aguinaldo/parranda venezolana ---
  AudioMod.registrarTemas({
    barquisimeto: {
      ms: 215,
      tipoMel: 'triangle',
      corteFiltro: 1700,
      volMel: 0.28,
      volBajo: 0.24,
      melodia: [
        262, 262, 262, 262, 247, 262, 294, 247,
        196, 0,   0,   0,   0,   0,   0,   0,
        294, 294, 294, 294, 262, 294, 330, 262,
        0,   0,   0,   0,   0,   0,   0,   0,
        262, 262, 262, 262, 247, 262, 294, 247,
        196, 0,   0,   0,   0,   0,   0,   0,
        294, 294, 294, 294, 262, 294, 330, 262,
        0,   0,   0,   0,   0,   0,   0,   0,
        330, 0,   392, 0,   392, 392, 440, 392,
        349, 0,   294, 0,   0,   0,   0,   0,
        349, 349, 349, 392, 349, 330, 262, 0,
        294, 294, 330, 294, 262, 0,   0,   0
      ],
      bajo: [
        131, 0, 196, 131, 0, 196, 147, 0,
        98,  0, 147, 98,  0, 147, 123, 0,
        147, 0, 196, 147, 0, 196, 131, 0,
        131, 0, 196, 131, 0, 165, 196, 0,
        131, 0, 196, 131, 0, 196, 147, 0,
        98,  0, 147, 98,  0, 147, 123, 0,
        147, 0, 196, 147, 0, 196, 131, 0,
        131, 0, 165, 196, 131, 0, 196, 0,
        131, 0, 165, 196, 131, 0, 196, 0,
        175, 0, 147, 175, 147, 0, 196, 0,
        175, 0, 147, 196, 131, 0, 165, 0,
        147, 0, 196, 147, 131, 0, 196, 0
      ],
      ritmo: [1, 0, 1, 1, 0, 1, 1, 0],
      tipoRitmo: 'maraca'
    }
  });

  // --- DIBUJO PERSONALIZADO DE SORELYS (cabello rizado a los hombros, top halter negro, pantalón palazzo a rayas y zapatos blancos) ---
  function dibujarCuerpoSorelys(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const { U, rect, px, bloque, dibujarIndicadorNpc } = H;
    const pose = (opts && opts.pose) || 'normal';
    const feliz = pose === 'feliz';
    const sorprendido = pose === 'sorprendido';

    let rebote = Math.sin(tiempo * 2.8) * 0.22;
    if (feliz) {
      rebote = Math.abs(Math.sin(tiempo * 8)) * -1.15;
    } else if (sorprendido) {
      rebote = -0.7;
    }

    ctx.save();
    ctx.translate(Math.round(x), Math.round(sueloY));

    // Sombra suave
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);

    const ox = -6 * U;
    const oy = -f.altura * U + Math.round(rebote * U);

    // Melena rizada oscura trasera hasta los hombros (volumen y bordes rizados)
    bloque(ctx, ox, oy, 1.2, 2.0, 9.6, 8.2, f.pelo);
    bloque(ctx, ox, oy, 0.5, 3.8, 2.2, 5.6, f.pelo);
    bloque(ctx, ox, oy, 9.2, 4.0, 2.0, 4.8, f.pelo);
    rect(ctx, ox, oy, 1.0, 9.0, 2.5, 1.7, f.pelo);
    rect(ctx, ox, oy, 8.4, 8.8, 2.0, 1.4, f.pelo);
    px(ctx, ox, oy, 3, 11, 2, 2, f.peloLuz);
    px(ctx, ox, oy, 2, 16, 2, 2, f.peloLuz);

    // Zapatos deportivos blancos
    bloque(ctx, ox, oy, 3.1, 18.8, 2.7, 1.7, f.zapatos);
    bloque(ctx, ox, oy, 6.2, 18.8, 2.9, 1.7, f.zapatos);
    px(ctx, ox, oy, 6, 40, 6, 1, '#cfd6e0');
    px(ctx, ox, oy, 12, 40, 6, 1, '#cfd6e0');

    // Pantalón palazzo ancho de talle alto con rayas verticales finas
    bloque(ctx, ox, oy, 2.3, 12.6, 7.4, 6.4, f.pantalon);
    rect(ctx, ox, oy, 2.3, 12.6, 1.5, 6.4, '#d3d5cf');
    // Pretina sutil de talle alto
    rect(ctx, ox, oy, 2.3, 12.6, 7.4, 0.7, '#dcddd6');
    // Rayas verticales finas (1 px)
    px(ctx, ox, oy, 6, 26, 1, 12, '#474c59');
    px(ctx, ox, oy, 9, 26, 1, 12, '#474c59');
    px(ctx, ox, oy, 12, 26, 1, 12, '#3a3f4d');
    px(ctx, ox, oy, 15, 26, 1, 12, '#474c59');
    px(ctx, ox, oy, 18, 26, 1, 12, '#474c59');

    // Top halter negro sin mangas (silueta entallada y hombros descubiertos)
    bloque(ctx, ox, oy, 3.0, 8.6, 6.0, 4.2, f.camisa);
    rect(ctx, ox, oy, 3.0, 8.6, 1.4, 4.2, f.camisaSombra);
    rect(ctx, ox, oy, 4.5, 7.9, 3.0, 0.9, f.camisa);
    // Hombros descubiertos
    rect(ctx, ox, oy, 2.1, 8.7, 1.1, 1.5, f.pielSombra);
    rect(ctx, ox, oy, 8.8, 8.7, 1.1, 1.5, f.piel);

    // Brazos delgados descubiertos
    if (feliz) {
      const alto = Math.round(Math.sin(tiempo * 9) * 0.6);
      bloque(ctx, ox, oy, 1.4, 7.8 + alto, 1.5, 4.0, f.pielSombra);
      bloque(ctx, ox, oy, 9.1, 7.2 - alto, 1.5, 4.2, f.piel);
    } else if (sorprendido) {
      bloque(ctx, ox, oy, 1.4, 7.6, 1.5, 3.8, f.pielSombra);
      bloque(ctx, ox, oy, 9.1, 7.6, 1.5, 3.8, f.piel);
    } else {
      bloque(ctx, ox, oy, 1.5, 9.6, 1.5, 4.4, f.pielSombra);
      bloque(ctx, ox, oy, 9.0, 9.6, 1.5, 4.4, f.piel);
    }

    // Cabeza y rostro femenino
    bloque(ctx, ox, oy, 3.2, 2.0, 5.6, 6.2, f.piel);
    rect(ctx, ox, oy, 3.2, 2.0, 1.0, 6.2, f.pielSombra);
    px(ctx, ox, oy, 10, 6, 4, 2, f.pielLuz);

    // Ojos expresivos, pestañas y rubor sutil
    const parpadea = Math.sin(tiempo * 1.9 + oy) > 0.97 && !sorprendido;
    if (parpadea) {
      px(ctx, ox, oy, 12, 10, 2, 1, '#5a3a2c');
      px(ctx, ox, oy, 15, 10, 2, 1, '#5a3a2c');
    } else if (feliz) {
      px(ctx, ox, oy, 12, 9, 2, 1, '#1a1620');
      px(ctx, ox, oy, 15, 9, 2, 1, '#1a1620');
    } else {
      px(ctx, ox, oy, 12, 9, 2, 2, '#1a1620');
      px(ctx, ox, oy, 15, 9, 2, 2, '#1a1620');
      px(ctx, ox, oy, 12, 9, 1, 1, '#ffffff');
      px(ctx, ox, oy, 15, 9, 1, 1, '#ffffff');
      // Pestañita sutil
      px(ctx, ox, oy, 11, 9, 1, 1, '#1a1620');
      px(ctx, ox, oy, 17, 9, 1, 1, '#1a1620');
    }
    // Rubor y sonrisa cálida
    px(ctx, ox, oy, 11, 12, 2, 1, 'rgba(225, 115, 125, 0.45)');
    px(ctx, ox, oy, 16, 12, 2, 1, 'rgba(225, 115, 125, 0.45)');
    if (sorprendido) {
      px(ctx, ox, oy, 14, 13, 2, 2, '#8c3240');
    } else {
      px(ctx, ox, oy, 13, 13, 3, 1, '#c45b68');
    }

    // Cabello rizado frontal enmarcando el rostro + mechones con brillo
    bloque(ctx, ox, oy, 2.2, 0.8, 7.2, 2.1, f.pelo);
    rect(ctx, ox, oy, 1.8, 2.2, 2.1, 6.2, f.pelo);
    rect(ctx, ox, oy, 2.8, 2.2, 1.8, 1.3, f.pelo);
    rect(ctx, ox, oy, 8.3, 2.2, 1.3, 2.8, f.pelo);
    px(ctx, ox, oy, 7, 2, 4, 1, f.peloLuz);
    px(ctx, ox, oy, 5, 6, 2, 2, f.peloLuz);
    px(ctx, ox, oy, 5, 11, 2, 2, f.peloLuz);

    // Aretico dorado asomando entre los rizos
    px(ctx, ox, oy, 7, 13, 2, 2, '#f2c94c');
    px(ctx, ox, oy, 7, 13, 1, 1, '#fff3b0');

    ctx.restore();

    if (opts && opts.indicador) {
      dibujarIndicadorNpc(ctx, x, sueloY - f.altura * U - 16, opts.indicador, tiempo);
    }
  }

  function dibujarRetratoSorelys(ctx, f, opts, H) {
    const CONTORNO = H.CONTORNO;
    const emocion = (opts && opts.emocion) || 'normal';
    const hablando = Boolean(opts && opts.hablando);
    const tiempo = (opts && opts.tiempo) || 0;

    const P = 2;
    const r = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };
    const r1 = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    // Fondo cálido ciruela navideño
    ctx.fillStyle = f.fondoRetrato || '#3e2347';
    ctx.fillRect(0, 0, 48, 48);
    const grad = ctx.createRadialGradient(24, 20, 4, 24, 24, 26);
    grad.addColorStop(0, 'rgba(255, 215, 165, 0.24)');
    grad.addColorStop(1, 'rgba(10, 8, 22, 0.48)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);

    const bob = hablando ? (Math.floor(tiempo * 12) % 2 === 0 ? 0 : 0.45) : Math.sin(tiempo * 2.5) * 0.25;
    const baseY = bob;

    // Melena rizada oscura trasera hasta los hombros (silueta con bucles)
    r(3.0, 5.2 + baseY, 18.0, 17.5, CONTORNO);
    r(3.5, 5.7 + baseY, 17.0, 16.8, f.pelo);
    // Bucles laterales que dan volumen rizado femenino
    r(2.2, 8.2 + baseY, 2.2, 4.5, f.pelo);
    r(2.5, 13.6 + baseY, 2.2, 5.2, f.pelo);
    r(19.6, 8.4 + baseY, 2.2, 4.5, f.pelo);
    r(19.3, 13.8 + baseY, 2.2, 5.0, f.pelo);
    // Brillos en los rizos laterales
    r(4.2, 8.5 + baseY, 1.4, 2.2, f.peloLuz);
    r(3.8, 13.0 + baseY, 1.6, 2.4, f.peloLuz);
    r(4.4, 17.4 + baseY, 1.5, 2.2, f.peloLuz);
    r(18.4, 8.8 + baseY, 1.4, 2.2, f.peloLuz);
    r(18.6, 13.4 + baseY, 1.5, 2.4, f.peloLuz);
    r(18.2, 17.6 + baseY, 1.4, 2.0, f.peloLuz);

    // Hombros descubiertos + top halter negro sin mangas
    r(5.0, 18.4 + baseY, 14.0, 6.0, CONTORNO);
    r(5.5, 18.9 + baseY, 13.0, 5.6, f.piel);
    r(5.5, 18.9 + baseY, 2.2, 5.6, f.pielSombra);
    r(16.3, 18.9 + baseY, 2.2, 5.6, f.pielSombra);
    r(7.6, 18.9 + baseY, 8.8, 5.6, f.camisa);
    r(7.6, 18.9 + baseY, 1.6, 5.6, f.camisaSombra);
    r(9.6, 17.7 + baseY, 4.8, 1.5, f.camisa);

    // Cuello delicado
    r(10.2, 15.6 + baseY, 3.6, 2.8, f.pielSombra);
    r(10.7, 16.0 + baseY, 2.6, 2.2, f.piel);

    // Rostro femenino (contorno más estilizado)
    r(6.8, 5.8 + baseY, 10.4, 10.5, CONTORNO);
    r(7.3, 6.3 + baseY, 9.4, 9.5, f.piel);
    r(7.3, 6.3 + baseY, 1.3, 9.5, f.pielSombra);
    r(15.4, 6.3 + baseY, 1.3, 9.5, f.pielSombra);
    r(8.8, 14.9 + baseY, 6.4, 0.9, f.pielSombra);
    r(9.2, 7.6 + baseY, 5.6, 1.4, f.pielLuz);

    // Aretes dorados asomando a ambos lados
    r1(12, Math.round((12.4 + baseY) * P), 3, 4, '#d9a426');
    r1(12, Math.round((12.4 + baseY) * P), 2, 2, '#ffe88a');
    r1(33, Math.round((12.4 + baseY) * P), 3, 4, '#d9a426');
    r1(33, Math.round((12.4 + baseY) * P), 2, 2, '#ffe88a');

    // Cabello superior rizado con raya sutil a un lado y mechones cayendo
    r(5.0, 2.8 + baseY, 14.0, 4.2, CONTORNO);
    r(5.5, 3.3 + baseY, 13.0, 3.6, f.pelo);
    r(6.8, 2.3 + baseY, 9.6, 1.8, f.pelo);
    // Rizos frontales enmarcando sienes y frente
    r(5.6, 6.4 + baseY, 2.3, 4.6, f.pelo);
    r(16.1, 6.4 + baseY, 2.3, 4.6, f.pelo);
    r(7.2, 6.2 + baseY, 2.6, 1.3, f.pelo);
    r(14.6, 6.2 + baseY, 2.0, 1.1, f.pelo);
    // Brillos del rizado superior
    r(7.5, 3.8 + baseY, 3.5, 1.0, f.peloLuz);
    r(12.8, 4.3 + baseY, 3.0, 1.0, f.peloLuz);

    // Cejas expresivas y ojos femeninos con pestañas
    const yOjo = Math.round((9.9 + baseY) * P);
    const parpadea = Math.sin(tiempo * 2.1) > 0.96 && emocion !== 'sorprendido';

    if (emocion === 'sorprendido') {
      r1(17, yOjo - 4, 5, 1, f.pelo);
      r1(26, yOjo - 4, 5, 1, f.pelo);
    } else if (emocion === 'serio') {
      r1(17, yOjo - 2, 5, 1, f.pelo);
      r1(26, yOjo - 2, 5, 1, f.pelo);
    } else {
      r1(17, yOjo - 3, 5, 1, f.pelo);
      r1(26, yOjo - 3, 5, 1, f.pelo);
    }

    if (parpadea) {
      r1(17, yOjo + 2, 5, 2, '#2a1c19');
      r1(26, yOjo + 2, 5, 2, '#2a1c19');
    } else if (emocion === 'risa' || emocion === 'feliz') {
      r1(17, yOjo + 1, 5, 2, '#1d1924');
      r1(16, yOjo + 1, 1, 1, '#1d1924');
      r1(21, yOjo + 2, 1, 1, '#1d1924');
      r1(26, yOjo + 1, 5, 2, '#1d1924');
      r1(31, yOjo + 1, 1, 1, '#1d1924');
      r1(26, yOjo + 2, 1, 1, '#1d1924');
    } else {
      const alto = emocion === 'sorprendido' ? 5 : 4;
      r1(17, yOjo, 5, alto, '#ffffff');
      r1(19, yOjo + 1, 3, alto - 1, '#1a1622');
      r1(19, yOjo + 1, 1, 1, '#ffffff');
      r1(16, yOjo, 1, 2, '#1a1622');

      r1(26, yOjo, 5, alto, '#ffffff');
      r1(28, yOjo + 1, 3, alto - 1, '#1a1622');
      r1(28, yOjo + 1, 1, 1, '#ffffff');
      r1(31, yOjo, 1, 2, '#1a1622');
    }

    // Rubor suave en mejillas
    r1(15, yOjo + 5, 3, 2, 'rgba(232, 118, 128, 0.40)');
    r1(30, yOjo + 5, 3, 2, 'rgba(232, 118, 128, 0.40)');

    // Boca y sonrisa cálida
    const bocaAbierta = hablando && Math.floor(tiempo * 14) % 2 === 0;
    const yBoca = Math.round((13.3 + baseY) * P);
    if (emocion === 'sorprendido') {
      r1(21, yBoca, 6, 4, '#a83c4c');
      r1(22, yBoca + 1, 4, 2, '#5e1a26');
    } else if (emocion === 'serio') {
      r1(21, yBoca + 1, 6, bocaAbierta ? 2 : 1, '#a84e5a');
    } else if (emocion === 'feliz' || emocion === 'risa') {
      r1(19, yBoca, 10, bocaAbierta ? 4 : 3, '#c45b68');
      r1(20, yBoca + 1, 8, 1, '#ffffff');
      if (bocaAbierta) {
        r1(21, yBoca + 2, 6, 1, '#7a2534');
      }
    } else {
      r1(20, yBoca + (bocaAbierta ? 0 : 1), 8, bocaAbierta ? 3 : 2, '#c45b68');
      if (bocaAbierta) {
        r1(21, yBoca + 1, 6, 1, '#ffffff');
      }
    }
  }

  // --- FICHA VISUAL DE SORELYS ---
  Sprites.registrarFichas({
    sorelys: {
      altura: 20.5,
      fondoRetrato: '#3e2347',
      piel: '#e2ae8c',
      pielSombra: '#c08968',
      pielLuz: '#f6c9aa',
      pelo: '#171316',
      peloLuz: '#3d333a',
      camisa: '#171922',
      camisaSombra: '#0d0f15',
      pantalon: '#ecece6',
      zapatos: '#eef2f7',
      esNino: false,
      dibujarCuerpo: dibujarCuerpoSorelys,
      dibujarRetrato: dibujarRetratoSorelys
    }
  });

  // =========================================================
  // CATÁLOGO Y RENDERIZADOR PIXEL ART DE LOS 8 GATOS
  // =========================================================
  const CONTORNO = '#121421';

  const GATOS = [
    {
      id: 'geto',
      nombre: 'Geto',
      patron: 'carei',
      pelaje: '#2c2220',
      pelajeSombra: '#1a1312',
      pelajeLuz: '#543d30',
      acento: '#cf7d38',
      ojos: '#b7d463',
      nariz: '#47312c',
      esponjoso: true,
      colaEsponjosa: true,
      pataCrema: true,
      tono: 1.12,
      reacciones: ['frotando', 'panza_arriba', 'brinco_feliz'],
      maullidos: ['¡Mrrp~!', '¡Miau!', 'Prrrr~'],
      frasesJavi: [
        'Getita, hazle caso a mamá mientras vuelvo.',
        'Suelta el pescadito un rato y ven con mamá, Geto.',
        'Ya casi vuelvo, getita.'
      ]
    },
    {
      id: 'taz',
      nombre: 'Taz',
      patron: 'atigrado_guantes',
      pelaje: '#6e5e4e',
      pelajeSombra: '#382f27',
      pelajeLuz: '#998672',
      ojos: '#b8c468',
      nariz: '#8f524c',
      tono: 0.96,
      reacciones: ['frotando', 'brinco_feliz', 'panza_arriba'],
      maullidos: ['¡Miau!', 'Mrrrow~', '¡Miau~!'],
      frasesJavi: [
        'Tazito de té, cuida a mamá mientras vuelvo.',
        'Ahorita mamá te da tu churu, Taz.',
        'Pórtate bien con mamá, tazito de té.'
      ]
    },
    {
      id: 'oz',
      nombre: 'Oz',
      patron: 'negro',
      pelaje: '#1d202e',
      pelajeSombra: '#12141f',
      pelajeLuz: '#3d4461',
      ojos: '#b8e876',
      nariz: '#303447',
      tono: 0.82,
      reacciones: ['frotando', 'panza_arriba', 'frotando'],
      maullidos: ['Mrrrow...', '¡Miau!', 'Prrr...'],
      frasesJavi: [
        'Bebé, pórtate bien con mamá mientras vuelvo.',
        'No te comas el churu de los demás, Oz.',
        '¿Vigilando todo desde arriba, Bebé?'
      ]
    },
    {
      id: 'nilo',
      nombre: 'Nilo',
      patron: 'bicolor_blanco',
      pelaje: '#f2f4f8',
      pelajeSombra: '#cfd6e3',
      pelajeLuz: '#ffffff',
      manchaLomo: '#5e5042',
      ojos: '#98c76d',
      nariz: '#eba0a8',
      tono: 1.04,
      reacciones: ['panza_arriba', 'frotando', 'panza_arriba'],
      maullidos: ['Prrrrr~', '¡Miau~!', 'Mrrp~'],
      frasesJavi: [
        'Nilito lindo, no te acuestes encima del mouse de mamá.',
        'Ahorita mamá te consiente más, Nilo.',
        'Ya vuelvo pronto, nilito lindo.'
      ]
    },
    {
      id: 'koda',
      nombre: 'Koda',
      patron: 'carei',
      pelaje: '#2a2220',
      pelajeSombra: '#181312',
      pelajeLuz: '#4f3b31',
      acento: '#d98a3b',
      ojos: '#8ce39b',
      nariz: '#402c27',
      pechoCrema: true,
      tono: 1.24,
      reacciones: ['brinco_feliz', 'frotando', 'panza_arriba'],
      maullidos: ['¡Miiiiau!', '¡Mrrp!', '¡Miau!'],
      frasesJavi: [
        'Mamá te va a dar tu churu ahora, Kodita miamor.',
        'Hazle caso a mamá mientras no estoy, Koda.',
        'Ya casi vuelvo, Kodita miamor.'
      ]
    },
    {
      id: 'sam',
      nombre: 'Sam',
      patron: 'atigrado_guantes',
      pelaje: '#5c5045',
      pelajeSombra: '#2b241f',
      pelajeLuz: '#857566',
      ojos: '#c2cc6a',
      nariz: '#995850',
      flancoBlanco: true,
      tono: 0.90,
      reacciones: ['panza_arriba', 'frotando', 'brinco_feliz'],
      maullidos: ['Miau~', 'Prrrr...', 'Mrrp~'],
      frasesJavi: [
        'Tigre feroz, déjale el teclado libre a mamá.',
        'Pórtate bien con mamá mientras vuelvo, Sam.',
        '¿Quién es el tigre feroz de la casa?'
      ]
    },
    {
      id: 'gala',
      nombre: 'Gala',
      patron: 'atigrado_puro',
      pelaje: '#7a6c5e',
      pelajeSombra: '#2f2924',
      pelajeLuz: '#a69685',
      ojos: '#b5cf72',
      nariz: '#d48d87',
      tono: 1.08,
      reacciones: ['panza_arriba', 'panza_arriba', 'frotando'],
      maullidos: ['Prrrrr~', 'Miau~', 'Zzz... prrr~'],
      frasesJavi: [
        'Qué buena siesta te das, galita.',
        'Ahorita mamá te trae un premio, Gala.',
        'Descansa tranquila, galita.'
      ]
    },
    {
      id: 'dash',
      nombre: 'Dash',
      patron: 'atigrado_puro',
      pelaje: '#635952',
      pelajeSombra: '#26211e',
      pelajeLuz: '#8f837a',
      ojos: '#adc973',
      nariz: '#8f5954',
      esponjoso: true,
      colaEsponjosa: true,
      tono: 1.00,
      reacciones: ['brinco_feliz', 'frotando', 'panza_arriba'],
      maullidos: ['¡Mrau!', '¡Mrrp!', '¡Miau!'],
      frasesJavi: [
        'Dashita bombombón, no vuelvas loca a mamá.',
        'Sigue jugando con Geto mientras vuelvo, Dash.',
        'Ya casi estoy de vuelta, dashita bombombón.'
      ]
    }
  ];

  function dibujarCorazonMini(ctx, x, y) {
    ctx.fillStyle = '#ff6b8b';
    ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    ctx.fillRect(Math.round(x + 3), Math.round(y), 2, 2);
    ctx.fillRect(Math.round(x), Math.round(y + 1), 5, 2);
    ctx.fillRect(Math.round(x + 1), Math.round(y + 3), 3, 1);
    ctx.fillRect(Math.round(x + 2), Math.round(y + 4), 1, 1);
    ctx.fillStyle = '#ffd1dc';
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  function dibujarManoCaricia(ctx, x, y, tiempo) {
    const mov = Math.round(Math.sin(tiempo * 14) * 2.5);
    const mx = Math.round(x + mov);
    const my = Math.round(y + Math.abs(Math.sin(tiempo * 14)) * -1.2);
    ctx.fillStyle = CONTORNO;
    ctx.fillRect(mx - 4, my - 2, 9, 5);
    ctx.fillStyle = '#f2c5a6';
    ctx.fillRect(mx - 3, my - 1, 7, 3);
    ctx.fillStyle = '#ffe0c7';
    ctx.fillRect(mx - 2, my - 1, 5, 1);
    ctx.fillStyle = '#d4a081';
    ctx.fillRect(mx - 3, my + 1, 2, 1);
    ctx.fillRect(mx, my + 1, 2, 1);
  }

  function dibujarGato(ctx, f, x, y, opts) {
    const dir = (opts && opts.dir) || 1;
    const pose = (opts && opts.pose) || 'sentado';
    const tiempo = (opts && opts.tiempo) || 0;
    const fase = (opts && opts.fase) || 0;
    const enAire = Boolean(opts && opts.enAire);
    const vy = (opts && opts.vy) || 0;

    const p = (px, py, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(px), Math.round(py), Math.round(w), Math.round(h));
    };

    const base = f.pelaje;
    const sombra = f.pelajeSombra;
    const luz = f.pelajeLuz;
    const acento = f.acento || luz;
    const ojos = f.ojos || '#9be06b';
    const colPata = (f.patron === 'atigrado_guantes' || f.patron === 'bicolor_blanco') ? '#f5f7fa' : base;
    const parpadea = Math.sin(tiempo * 1.9 + fase * 2.1) > 0.96;

    const brinco = pose === 'brinco_feliz'
      ? Math.round(Math.abs(Math.sin(tiempo * 11)) * -4.5)
      : (pose === 'corriendo' ? Math.round(Math.abs(Math.sin(tiempo * 16 + fase)) * -1.5) : 0);

    ctx.save();
    ctx.translate(Math.round(x), Math.round(y + brinco));

    if (!enAire) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(
        0,
        -brinco,
        pose === 'echado' || pose === 'panza_arriba' || pose === 'caminando' || pose === 'corriendo' ? 10 : 8,
        2.6,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.scale(dir, 1);

    if (pose === 'saltando') {
      const ang = Math.max(-0.32, Math.min(0.28, vy * 0.0022));
      ctx.translate(0, -8);
      ctx.rotate(ang);
      ctx.translate(0, 8);
    }

    // POSE 1: PANZA ARRIBA
    if (pose === 'panza_arriba') {
      const pataleo = Math.round(Math.sin(tiempo * 14) * 1.4);
      const colaMov = Math.round(Math.sin(tiempo * 9) * 1.5);

      p(-13, -4 + colaMov, 6, f.colaEsponjosa ? 4 : 3, CONTORNO);
      p(-12, -3 + colaMov, 5, f.colaEsponjosa ? 2 : 1, base);

      p(-8, -8, 15, 8, CONTORNO);
      p(-7, -7, 13, 6, base);
      p(-5, -7, 9, 4, f.patron === 'negro' ? luz : (f.patron === 'carei' ? '#e8bc76' : '#eee5d8'));
      if (f.patron === 'carei') {
        p(-6, -4, 3, 2, acento);
        p(1, -4, 3, 2, acento);
      }

      p(-5, -11 + pataleo, 3, 4, CONTORNO);
      p(-4, -10 + pataleo, 1, 3, colPata);
      p(-1, -11 - pataleo, 3, 4, CONTORNO);
      p(0, -10 - pataleo, 1, 3, colPata);
      p(3, -11 + pataleo, 3, 4, CONTORNO);
      p(4, -10 + pataleo, 1, 3, colPata);

      p(3, -10, 9, 8, CONTORNO);
      p(4, -9, 7, 6, base);
      p(4, -12, 3, 3, CONTORNO);
      p(9, -12, 3, 3, CONTORNO);
      p(5, -11, 1, 2, f.patron === 'bicolor_blanco' ? f.manchaLomo : base);
      p(10, -11, 1, 2, f.patron === 'bicolor_blanco' ? f.manchaLomo : base);
      if (f.patron === 'bicolor_blanco') {
        p(4, -9, 7, 3, f.manchaLomo);
        p(6, -8, 2, 2, '#f5f7fa');
      }
      p(6, -7, 2, 1, '#121421');
      p(9, -7, 2, 1, '#121421');
      p(8, -5, 1, 1, f.nariz || '#e89ba3');

      const cOff = Math.round((tiempo * 14) % 9);
      dibujarCorazonMini(ctx, -2, -19 - cOff);
      dibujarCorazonMini(ctx, 7, -17 - ((cOff + 4) % 9));

      ctx.restore();
      return;
    }

    // POSE 2: CAMINANDO / CORRIENDO / SALTANDO / FROTÁNDOSE
    if (pose === 'caminando' || pose === 'corriendo' || pose === 'saltando' || pose === 'frotando') {
      const esFrote = pose === 'frotando';
      const velPatas = pose === 'corriendo' ? 18 : 11;
      const paso = pose === 'saltando' ? 2.2 : (esFrote ? 0 : Math.sin(tiempo * velPatas + fase) * 2.1);
      const arcoLomo = esFrote ? -2 : 0;
      const colaW = f.colaEsponjosa ? 4 : 3;
      const colaSway = Math.round(Math.sin(tiempo * (esFrote ? 12 : 6) + fase) * 1.4);

      if (pose === 'saltando') {
        p(-14, -10, 7, colaW + 1, CONTORNO);
        p(-13, -9, 6, colaW - 1, base);
      } else {
        p(-11 + colaSway * 0.5, -18 + arcoLomo, colaW + 2, 10, CONTORNO);
        p(-10 + colaSway * 0.5, -17 + arcoLomo, colaW, 8, base);
        p(-9, -10, 4, 4, CONTORNO);
        p(-8, -9, 3, 2, base);
        if (f.patron === 'atigrado_puro' || f.patron === 'atigrado_guantes') {
          p(-10 + colaSway * 0.5, -15 + arcoLomo, colaW, 1, sombra);
          p(-10 + colaSway * 0.5, -12 + arcoLomo, colaW, 1, sombra);
        } else if (f.patron === 'carei') {
          p(-10 + colaSway * 0.5, -14 + arcoLomo, 2, 2, acento);
        }
      }

      const pTras1 = Math.round(paso);
      const pTras2 = Math.round(-paso);
      const yPata = pose === 'saltando' ? -6 : -5;
      p(-7 + pTras2, yPata, 3, 5, CONTORNO);
      p(-6 + pTras2, yPata + 1, 1, 3, f.pataCrema ? '#f0cb8b' : colPata);
      p(-4 + pTras1, yPata, 3, 5, CONTORNO);
      p(-3 + pTras1, yPata + 1, 1, 3, colPata);

      p(2 + pTras1, yPata, 3, 5, CONTORNO);
      p(3 + pTras1, yPata + 1, 1, 3, colPata);
      p(5 + pTras2, yPata, 3, 5, CONTORNO);
      p(6 + pTras2, yPata + 1, 1, 3, colPata);

      p(-8, -12 + arcoLomo, 16, 8, CONTORNO);
      p(-7, -11 + arcoLomo, 14, 6, base);
      p(-7, -7 + arcoLomo, 14, 2, sombra);
      if (f.patron === 'negro') {
        p(-4, -10 + arcoLomo, 7, 2, luz);
      } else if (f.patron === 'carei') {
        p(-5, -10 + arcoLomo, 3, 2, acento);
        p(-1, -9 + arcoLomo, 3, 3, '#e2b16d');
        p(3, -11 + arcoLomo, 3, 2, acento);
        if (f.pechoCrema) p(4, -9 + arcoLomo, 3, 3, '#f0cb8b');
      } else if (f.patron === 'bicolor_blanco') {
        p(-6, -11 + arcoLomo, 8, 4, f.manchaLomo);
        p(-4, -10 + arcoLomo, 2, 2, '#c9884c');
      } else if (f.patron === 'atigrado_guantes') {
        p(-5, -11 + arcoLomo, 2, 4, sombra);
        p(-1, -11 + arcoLomo, 2, 4, sombra);
        p(3, -8 + arcoLomo, 4, 3, '#f5f7fa');
        if (f.flancoBlanco) p(-5, -7 + arcoLomo, 4, 2, '#f5f7fa');
      } else if (f.patron === 'atigrado_puro') {
        p(-5, -11 + arcoLomo, 2, 4, sombra);
        p(-1, -11 + arcoLomo, 2, 4, sombra);
        p(3, -11 + arcoLomo, 2, 4, sombra);
      }

      const cabX = esFrote ? 4 : 3;
      const cabY = esFrote ? -17 : -16;
      p(cabX, cabY, 9, 8, CONTORNO);
      p(cabX + 1, cabY + 1, 7, 6, base);

      p(cabX, cabY - 3, 3, 3, CONTORNO);
      p(cabX + 6, cabY - 3, 3, 3, CONTORNO);
      p(cabX + 1, cabY - 2, 1, 2, f.patron === 'bicolor_blanco' ? f.manchaLomo : base);
      p(cabX + 7, cabY - 2, 1, 2, f.patron === 'bicolor_blanco' ? f.manchaLomo : base);

      if (f.patron === 'bicolor_blanco') {
        p(cabX + 1, cabY + 1, 7, 3, f.manchaLomo);
        p(cabX + 4, cabY + 2, 2, 2, '#f5f7fa');
      } else if (f.patron === 'atigrado_guantes') {
        p(cabX + 3, cabY + 5, 5, 2, '#f5f7fa');
      } else if (f.patron === 'carei') {
        p(cabX + 3, cabY + 1, 3, 2, acento);
        p(cabX + 5, cabY + 4, 3, 2, '#f0cb8b');
      }

      if (esFrote || parpadea) {
        p(cabX + 3, cabY + 4, 2, 1, '#121421');
        p(cabX + 6, cabY + 4, 2, 1, '#121421');
      } else {
        p(cabX + 3, cabY + 3, 2, 2, ojos);
        p(cabX + 6, cabY + 3, 2, 2, ojos);
        p(cabX + 4, cabY + 3, 1, 2, '#121421');
        p(cabX + 7, cabY + 3, 1, 2, '#121421');
      }
      p(cabX + 6, cabY + 5, 1, 1, f.nariz || '#e89ba3');

      if (esFrote) {
        dibujarManoCaricia(ctx, cabX + 4, cabY - 4, tiempo);
        const cOff = Math.round((tiempo * 14) % 8);
        dibujarCorazonMini(ctx, cabX + 2, cabY - 12 - cOff);
      }

      ctx.restore();
      return;
    }

    // POSE 3: ECHADO / DURMIENDO
    if (pose === 'echado' || pose === 'durmiendo') {
      const resp = Math.sin(tiempo * 2.5 + fase) > 0.35 ? -0.5 : 0;
      const colaMov = Math.round(Math.sin(tiempo * 2.8 + fase) * 1.3);
      const grosorCola = f.colaEsponjosa ? 4 : 3;

      p(-13, -5 + colaMov, 6, grosorCola + 1, CONTORNO);
      p(-12, -4 + colaMov, 5, grosorCola - 1, base);

      p(-8, -9 + resp, 15, 9, CONTORNO);
      p(-7, -8 + resp, 13, 7, base);
      p(-7, -4 + resp, 13, 3, sombra);
      p(-5, -8 + resp, 9, 2, luz);

      if (f.patron === 'bicolor_blanco') {
        p(-6, -8 + resp, 7, 4, f.manchaLomo);
        p(-4, -7 + resp, 2, 2, '#c9884c');
      } else if (f.patron === 'atigrado_puro') {
        p(-5, -8 + resp, 2, 5, sombra);
        p(-1, -8 + resp, 2, 5, sombra);
        p(2, -8 + resp, 2, 4, sombra);
        p(-4, -3 + resp, 7, 2, '#d8c5a8');
      } else if (f.patron === 'atigrado_guantes') {
        p(-5, -8 + resp, 2, 4, sombra);
        p(-1, -8 + resp, 2, 4, sombra);
        p(2, -3 + resp, 4, 2, '#f2f4f8');
      } else if (f.patron === 'carei') {
        p(-5, -7 + resp, 3, 2, acento);
        p(-1, -6 + resp, 2, 3, '#e0b06e');
      }

      p(4, -3, 5, 3, CONTORNO);
      p(5, -2, 3, 2, colPata);

      p(2, -14 + resp, 9, 8, CONTORNO);
      p(3, -13 + resp, 7, 6, base);
      p(3, -16 + resp, 3, 3, CONTORNO);
      p(8, -16 + resp, 3, 3, CONTORNO);
      p(4, -15 + resp, 1, 2, f.patron === 'bicolor_blanco' ? f.manchaLomo : base);
      p(9, -15 + resp, 1, 2, f.patron === 'bicolor_blanco' ? f.manchaLomo : base);

      if (f.patron === 'bicolor_blanco') {
        p(3, -13 + resp, 7, 3, f.manchaLomo);
        p(5, -13 + resp, 2, 2, '#f5f7fa');
      } else if (f.patron === 'atigrado_puro' || f.patron === 'atigrado_guantes') {
        p(4, -13 + resp, 1, 2, sombra);
        p(6, -13 + resp, 1, 2, sombra);
        p(8, -13 + resp, 1, 2, sombra);
      }

      if (pose === 'durmiendo' || parpadea) {
        p(5, -10 + resp, 2, 1, '#1a1820');
        p(8, -10 + resp, 2, 1, '#1a1820');
        if (pose === 'durmiendo') {
          const zOff = Math.round((tiempo * 5) % 7);
          p(11, -16 - zOff, 2, 1, '#ffe699');
          p(12, -15 - zOff, 1, 1, '#ffe699');
          p(11, -14 - zOff, 2, 1, '#ffe699');
        }
      } else {
        p(5, -11 + resp, 2, 2, ojos);
        p(8, -11 + resp, 2, 2, ojos);
        p(6, -11 + resp, 1, 2, '#121421');
        p(9, -11 + resp, 1, 2, '#121421');
      }

      ctx.restore();
      return;
    }

    // POSE 4: SENTADO / BRINCO FELIZ
    const feliz = pose === 'brinco_feliz';
    const resp = Math.sin(tiempo * 2.6 + fase) > 0.35 ? -0.5 : 0;
    const colaMov = Math.round(Math.sin(tiempo * (feliz ? 9 : 3.2) + fase) * 1.6);
    const colaW = f.colaEsponjosa ? 4 : 3;

    p(-10, -10 + colaMov, colaW + 2, 8, CONTORNO);
    p(-9, -9 + colaMov, colaW, 6, base);
    p(-8, -4, 4, 4, CONTORNO);
    p(-7, -3, 3, 2, base);
    if (f.patron === 'atigrado_puro' || f.patron === 'atigrado_guantes') {
      p(-9, -8 + colaMov, colaW, 1, sombra);
      p(-9, -5 + colaMov, colaW, 1, sombra);
    } else if (f.patron === 'carei') {
      p(-9, -7 + colaMov, 2, 2, acento);
    }

    const anchoCuerpo = f.esponjoso ? 11 : 10;
    p(-5, -10 + resp, anchoCuerpo, 10, CONTORNO);
    p(-4, -9 + resp, anchoCuerpo - 2, 8, base);
    p(-4, -9 + resp, 2, 8, sombra);

    if (f.patron === 'negro') {
      p(-1, -8 + resp, 4, 2, luz);
    } else if (f.patron === 'carei') {
      p(-3, -8 + resp, 3, 2, acento);
      p(0, -6 + resp, 3, 3, '#e2b16d');
      p(-2, -4 + resp, 2, 2, acento);
      if (f.pataCrema) p(-3, -2, 2, 1, '#f0cb8b');
      if (f.pechoCrema) p(2, -7 + resp, 3, 3, '#f0cb8b');
    } else if (f.patron === 'atigrado_guantes') {
      p(-3, -8 + resp, 2, 2, sombra);
      p(-3, -5 + resp, 2, 2, sombra);
      p(1, -8 + resp, 4, 6, '#f5f7fa');
      if (f.flancoBlanco) p(-3, -4 + resp, 3, 3, '#f5f7fa');
    } else if (f.patron === 'atigrado_puro') {
      p(-3, -8 + resp, 2, 2, sombra);
      p(0, -7 + resp, 2, 2, sombra);
      p(-2, -5 + resp, 3, 2, sombra);
      p(2, -6 + resp, 2, 4, '#d6c4a9');
    } else if (f.patron === 'bicolor_blanco') {
      p(-4, -8 + resp, 4, 4, f.manchaLomo);
      p(-3, -6 + resp, 2, 2, '#c9884c');
    }

    p(1, -3, 5, 3, CONTORNO);
    p(2, -2, 3, 2, colPata);

    p(-3, -17 + resp, 10, 8, CONTORNO);
    p(-2, -16 + resp, 8, 6, base);
    p(-2, -16 + resp, 2, 6, sombra);

    p(-3, -20 + resp, 3, 4, CONTORNO);
    p(4, -20 + resp, 3, 4, CONTORNO);
    p(-2, -19 + resp, 1, 3, f.patron === 'bicolor_blanco' ? f.manchaLomo : base);
    p(5, -19 + resp, 1, 3, f.patron === 'bicolor_blanco' ? f.manchaLomo : base);
    p(-1, -18 + resp, 1, 1, '#e8a2a8');
    p(4, -18 + resp, 1, 1, '#e8a2a8');

    if (f.patron === 'carei') {
      p(0, -16 + resp, 3, 2, acento);
      p(3, -13 + resp, 2, 2, '#f0cb8b');
    } else if (f.patron === 'atigrado_guantes') {
      p(0, -16 + resp, 1, 2, sombra);
      p(2, -16 + resp, 1, 2, sombra);
      p(4, -16 + resp, 1, 2, sombra);
      p(1, -12 + resp, 5, 2, '#f5f7fa');
    } else if (f.patron === 'atigrado_puro') {
      p(0, -16 + resp, 1, 2, sombra);
      p(2, -16 + resp, 1, 2, sombra);
      p(4, -16 + resp, 1, 2, sombra);
    } else if (f.patron === 'bicolor_blanco') {
      p(-2, -16 + resp, 8, 3, f.manchaLomo);
      p(1, -15 + resp, 2, 2, '#f5f7fa');
    }

    if (feliz || parpadea) {
      p(0, -14 + resp, 2, 1, '#121421');
      p(4, -14 + resp, 2, 1, '#121421');
      if (feliz) {
        const cOff = Math.round((tiempo * 14) % 7);
        dibujarCorazonMini(ctx, 1, -27 - cOff);
      }
    } else {
      p(0, -15 + resp, 2, 2, ojos);
      p(4, -15 + resp, 2, 2, ojos);
      p(1, -15 + resp, 1, 2, '#121421');
      p(5, -15 + resp, 1, 2, '#121421');
    }
    p(3, -12 + resp, 1, 1, f.nariz || '#e89ba3');

    ctx.restore();
  }

  window.JuegoNavidad.BarquisimetoGatos = {
    GATOS,
    dibujarGato
  };

  // --- DIÁLOGOS DE SORELYS ---
  Historia.registrarDialogos({
    barquisimeto_sorelys: [
      {
        quien: 'Sorelys',
        retrato: 'sorelys',
        voz: 'sorelys',
        emocion: 'feliz',
        poseNpc: 'feliz',
        texto: '¡Hola nené! ¿Ya tienes listo lo del amigo secreto? En el grupo ya están todos pendientes.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        texto: '¡Claro! Aquí lo llevo bien envuelto.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'serio',
        texto: 'Espera un segundo...'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'sorprendido',
        poseJavi: 'sorprendido',
        texto: '¡Oh no!'
      },
      {
        quien: 'Sorelys',
        retrato: 'sorelys',
        voz: 'sorelys',
        emocion: 'sorprendido',
        texto: '¿Qué pasó? ¿Por qué pusiste esa cara?'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'nervioso',
        poseJavi: 'nervioso',
        texto: 'Se corrió la tinta de la etiqueta con el nombre. ¡No se lee para quién es el regalo!'
      },
      {
        quien: 'Sorelys',
        retrato: 'sorelys',
        voz: 'sorelys',
        emocion: 'serio',
        texto: 'A ver, muestra... solo se alcanza a leer lo de abajo: "Hace frío y el pan sabe a gloria".'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        texto: '¿Frío y el mejor pan del mundo? ¡Baguette y croissants! ¡Eso tiene que ser París!'
      },
      {
        quien: 'Sorelys',
        retrato: 'sorelys',
        voz: 'sorelys',
        emocion: 'sorprendido',
        texto: '¿Y de verdad te vas a cruzar el Atlántico así nada más, solo con esa pista?',
        opciones: [
          {
            texto: '1. ¡Claro! Baguette y croissants, eso es París seguro.',
            efecto: { flag: 'confianza_paris', valorFlag: 'alta', sonido: 'pista' },
            siguiente: [
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'feliz',
                poseJavi: 'feliz',
                texto: '¡Cien por ciento seguro! Nadie hace pan como los franceses.'
              },
              {
                quien: 'Sorelys',
                retrato: 'sorelys',
                voz: 'sorelys',
                emocion: 'risa',
                poseNpc: 'feliz',
                texto: '¡Esooo! De acuerdo, detective. Yo me quedo pendiente de los chicuelos y repartiendo churu. ¡Salúdame a Luci, Kevin y Adrián y corre al aeropuerto!'
              }
            ]
          },
          {
            texto: '2. Cero pruebas, pero tampoco dudas.',
            efecto: { flag: 'confianza_paris', valorFlag: 'baja', sonido: 'opcion' },
            siguiente: [
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'nervioso',
                poseJavi: 'nervioso',
                texto: 'Si me pongo a dudar ahora no llego antes del 24. ¡Mejor arranco ya!'
              },
              {
                quien: 'Sorelys',
                retrato: 'sorelys',
                voz: 'sorelys',
                emocion: 'risa',
                texto: 'De acuerdo. Anda tranquilo que yo me quedo pendiente de los niños. ¡Salúdame a Luci, Kevin y Adrián y corre al aeropuerto!'
              }
            ]
          }
        ]
      }
    ]
  });

  // --- REPETICIONES ---
  Historia.registrarRepeticiones({
    barquisimeto_sorelys: [
      {
        quien: 'Sorelys',
        retrato: 'sorelys',
        voz: 'sorelys',
        emocion: 'feliz',
        texto: '¿Te quedaste consintiendo a los niños? ¡Corre hacia la derecha que se te va el avión a París!'
      }
    ]
  });
})();