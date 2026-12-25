window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const AudioMod = window.JuegoNavidad.Audio;
  const Sprites = window.JuegoNavidad.Sprites;
  const Historia = window.JuegoNavidad.Historia;

  // =========================================================
  // 1. PERFILES DE VOZ (WEB AUDIO API)
  // =========================================================
  AudioMod.registrarPerfiles({
    angelo: { base: 205, rango: 70, tipo: 'triangle', formante: 980,  dur: 0.068, vol: 0.31 },
    paola:  { base: 345, rango: 65, tipo: 'triangle', formante: 1450, dur: 0.060, vol: 0.29 }
  });

  // =========================================================
  // 2. TEMAS MUSICALES DE QUITO Y MUNDO MÁGICO
  // =========================================================
  AudioMod.registrarTemas({
    // Respaldo rock-pop 80s enérgico (estilo Footloose) por si aún no se carga audio/footloose.mp3
    quito_bailo: {
      ms: 125,
      tipoMel: 'sawtooth',
      corteFiltro: 2500,
      volMel: 0.23,
      volBajo: 0.28,
      volNormal: 0.44,
      volDialogo: 0.22,
      melodia: [
        440, 0,   440, 523, 587, 0,   523, 440,
        392, 0,   440, 523, 587, 659, 587, 0,
        659, 0,   659, 784, 880, 0,   784, 659,
        587, 659, 587, 523, 440, 0,   392, 0
      ],
      bajo: [
        110, 110, 220, 110, 110, 110, 220, 110,
        147, 147, 294, 147, 147, 147, 294, 147,
        165, 165, 330, 165, 165, 165, 330, 165,
        196, 196, 392, 196, 147, 0,   165, 0
      ],
      ritmo: [1, 0, 1, 0, 1, 1, 1, 0],
      tipoRitmo: 'maraca'
    },

    // Ambiente nocturno cálido tras bajar el ritmo de la fiesta
    quito: {
      ms: 235,
      tipoMel: 'triangle',
      corteFiltro: 1450,
      volMel: 0.22,
      volBajo: 0.17,
      volNormal: 0.36,
      volDialogo: 0.20,
      melodia: [
        330, -1, 392, 440, 392, -1, 330, 0,
        294, -1, 330, 392, 330, -1, 262, 0,
        349, -1, 440, 523, 440, -1, 392, 0,
        330, 392, 294, -1, 262, -1, 0,   0
      ],
      bajo: [
        131, 0, 0, 0, 196, 0, 0, 0,
        147, 0, 0, 0, 196, 0, 0, 0,
        175, 0, 0, 0, 131, 0, 0, 0,
        196, 0, 147, 0, 131, 0, 0, 0
      ],
      ritmo: [1, 0, 0, 0, 0, 0, 0, 0],
      tipoRitmo: 'campana'
    },

    // Música mística/celestial para el giro solemne del Peo Embotellado (cero tonos cómicos)
    quito_solemne: {
      ms: 280,
      estiloMel: 'coro',
      campanaEnRitmo: true,
      volMel: 0.28,
      volBajo: 0.16,
      volNormal: 0.42,
      volDialogo: 0.30,
      melodia: [
        523, -1, -1, 659, 784, -1, -1, 659,
        587, -1, -1, 659, 523, -1, -1, 0,
        698, -1, -1, 659, 587, -1, -1, 523,
        587, -1, 659, -1, 523, -1, -1, 0
      ],
      armonia: [
        330, -1, -1, 392, 523, -1, -1, 392,
        349, -1, -1, 392, 330, -1, -1, 0,
        440, -1, -1, 392, 349, -1, -1, 330,
        392, -1, 392, -1, 330, -1, -1, 0
      ],
      bajo: [
        131, -1, -1, -1, 131, -1, -1, -1,
        147, -1, -1, -1, 131, -1, -1, -1,
        175, -1, -1, -1, 147, -1, -1, -1,
        196, -1, -1, -1, 131, -1, -1, -1
      ],
      ritmo: [1, 0, 0, 0, 1, 0, 0, 0],
      tipoRitmo: 'campana'
    },

    // Música navideña nostálgica y emotiva para la reunión familiar del Mundo Mágico
    mundo_magico: {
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
    }
  });

  // =========================================================
  // 3. EFECTOS DE SONIDO EXCLUSIVOS DE QUITO Y MUNDO MÁGICO
  // =========================================================
  AudioMod.registrarEfecto('record_scratch', ({ ctx, sfxGain, ruidoBuffer }) => {
    const ahora = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1180, ahora);
    osc.frequency.exponentialRampToValueAtTime(240, ahora + 0.14);
    osc.frequency.exponentialRampToValueAtTime(760, ahora + 0.22);
    osc.frequency.exponentialRampToValueAtTime(110, ahora + 0.42);

    gain.gain.setValueAtTime(0.001, ahora);
    gain.gain.linearRampToValueAtTime(0.30, ahora + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.45);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(ahora);
    osc.stop(ahora + 0.48);

    if (ruidoBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = ruidoBuffer;
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'bandpass';
      filtro.frequency.setValueAtTime(2600, ahora);
      filtro.frequency.exponentialRampToValueAtTime(620, ahora + 0.36);
      filtro.Q.setValueAtTime(3.0, ahora);
      const gR = ctx.createGain();
      gR.gain.setValueAtTime(0.28, ahora);
      gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.38);
      src.connect(filtro);
      filtro.connect(gR);
      gR.connect(sfxGain);
      src.start(ahora);
      src.stop(ahora + 0.40);
    }
  });

  AudioMod.registrarEfecto('bullicio_asustado', ({ ctx, sfxGain, ruidoBuffer }) => {
    const ahora = ctx.currentTime;

    // Impacto grave del aterrizaje del portal
    const boom = ctx.createOscillator();
    const gBoom = ctx.createGain();
    boom.type = 'triangle';
    boom.frequency.setValueAtTime(165, ahora);
    boom.frequency.exponentialRampToValueAtTime(42, ahora + 0.38);
    gBoom.gain.setValueAtTime(0.36, ahora);
    gBoom.gain.exponentialRampToValueAtTime(0.001, ahora + 0.42);
    boom.connect(gBoom);
    gBoom.connect(sfxGain);
    boom.start(ahora);
    boom.stop(ahora + 0.44);

    // Voces cortas y gritos de susto de la multitud
    const voces = [
      { t: 0.12, f1: 680, f2: 490, dur: 0.22 },
      { t: 0.18, f1: 520, f2: 740, dur: 0.18 },
      { t: 0.26, f1: 790, f2: 560, dur: 0.24 },
      { t: 0.34, f1: 420, f2: 330, dur: 0.20 },
      { t: 0.46, f1: 640, f2: 480, dur: 0.26 },
      { t: 0.62, f1: 560, f2: 410, dur: 0.22 }
    ];
    voces.forEach((v) => {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(v.f1, ahora + v.t);
      osc.frequency.exponentialRampToValueAtTime(v.f2, ahora + v.t + v.dur);
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(1150, ahora + v.t);
      flt.Q.setValueAtTime(3.2, ahora + v.t);
      g.gain.setValueAtTime(0.001, ahora + v.t);
      g.gain.linearRampToValueAtTime(0.14, ahora + v.t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, ahora + v.t + v.dur);
      osc.connect(flt);
      flt.connect(g);
      g.connect(sfxGain);
      osc.start(ahora + v.t);
      osc.stop(ahora + v.t + v.dur + 0.02);
    });

    // Murmullo/bullicio de gente corriendo
    if (ruidoBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = ruidoBuffer;
      const flt = ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(950, ahora + 0.15);
      flt.frequency.linearRampToValueAtTime(620, ahora + 1.35);
      flt.Q.setValueAtTime(1.4, ahora + 0.15);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, ahora + 0.12);
      g.gain.linearRampToValueAtTime(0.22, ahora + 0.30);
      g.gain.exponentialRampToValueAtTime(0.001, ahora + 1.45);
      src.connect(flt);
      flt.connect(g);
      g.connect(sfxGain);
      src.start(ahora + 0.12);
      src.stop(ahora + 1.48);
    }
  });

  let bufferRuidoLargo = null;
  let curvaSaturacionFuego = null;

  function obtenerBufferRuidoLargo(ctx) {
    if (bufferRuidoLargo && bufferRuidoLargo.sampleRate === ctx.sampleRate) {
      return bufferRuidoLargo;
    }
    const dur = 2.2;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Ruido rosa-marrón orgánico (mucho más natural que ruido blanco puro para explosiones reales)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.14;
      b6 = white * 0.115926;
      data[i] = Math.max(-1, Math.min(1, pink));
    }
    bufferRuidoLargo = buf;
    return buf;
  }

  function obtenerCurvaSaturacion() {
    if (curvaSaturacionFuego) return curvaSaturacionFuego;
    const n = 256;
    const curva = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curva[i] = Math.tanh(x * 3.2);
    }
    curvaSaturacionFuego = curva;
    return curva;
  }

  function dispararBoomFuego(ctx, sfxGain, ruidoBuffer, tInicio, escala) {
    const k = escala || 1;
    const bufRosa = obtenerBufferRuidoLargo(ctx);
    const offsetRosa = Math.random() * 0.7;

    // 1. Estampido seco inicial de pólvora (crack real instantáneo, sin tono sintético)
    if (ruidoBuffer) {
      const srcCrack = ctx.createBufferSource();
      srcCrack.buffer = ruidoBuffer;
      const bpCrack = ctx.createBiquadFilter();
      bpCrack.type = 'bandpass';
      bpCrack.frequency.setValueAtTime(1050 + Math.random() * 550, tInicio);
      bpCrack.Q.setValueAtTime(0.75, tInicio);
      const sat = ctx.createWaveShaper();
      sat.curve = obtenerCurvaSaturacion();
      const gCrack = ctx.createGain();
      gCrack.gain.setValueAtTime(0.001, tInicio);
      gCrack.gain.linearRampToValueAtTime(0.62 * k, tInicio + 0.003);
      gCrack.gain.exponentialRampToValueAtTime(0.001, tInicio + 0.055);
      srcCrack.connect(bpCrack);
      bpCrack.connect(sat);
      sat.connect(gCrack);
      gCrack.connect(sfxGain);
      srcCrack.start(tInicio, Math.random() * 0.35, 0.07);
    }

    // 2. Onda expansiva grave (ruido rosa doblemente filtrado: trueno real, cero oscilador)
    const srcBoom = ctx.createBufferSource();
    srcBoom.buffer = bufRosa;
    const lp1 = ctx.createBiquadFilter();
    lp1.type = 'lowpass';
    lp1.frequency.setValueAtTime(340 + Math.random() * 90, tInicio);
    lp1.frequency.exponentialRampToValueAtTime(85, tInicio + 0.78);
    const lp2 = ctx.createBiquadFilter();
    lp2.type = 'lowpass';
    lp2.frequency.setValueAtTime(190 + Math.random() * 50, tInicio);
    const gBoom = ctx.createGain();
    gBoom.gain.setValueAtTime(0.001, tInicio);
    gBoom.gain.linearRampToValueAtTime(1.15 * k, tInicio + 0.008);
    gBoom.gain.exponentialRampToValueAtTime(0.22 * k, tInicio + 0.24);
    gBoom.gain.exponentialRampToValueAtTime(0.001, tInicio + 0.92);
    srcBoom.connect(lp1);
    lp1.connect(lp2);
    lp2.connect(gBoom);
    gBoom.connect(sfxGain);
    srcBoom.start(tInicio, offsetRosa, 1.0);

    // 3. Eco abierto nocturno (retumbo lejano rebotando en el cielo)
    const tEco = tInicio + 0.12 + Math.random() * 0.05;
    const srcEco = ctx.createBufferSource();
    srcEco.buffer = bufRosa;
    const lpEco = ctx.createBiquadFilter();
    lpEco.type = 'lowpass';
    lpEco.frequency.setValueAtTime(280, tEco);
    lpEco.frequency.exponentialRampToValueAtTime(95, tEco + 0.95);
    const gEco = ctx.createGain();
    gEco.gain.setValueAtTime(0.001, tEco);
    gEco.gain.linearRampToValueAtTime(0.36 * k, tEco + 0.06);
    gEco.gain.exponentialRampToValueAtTime(0.001, tEco + 1.05);
    srcEco.connect(lpEco);
    lpEco.connect(gEco);
    gEco.connect(sfxGain);
    srcEco.start(tEco, (offsetRosa + 0.45) % 1.0, 1.12);

    // 4. Chisporroteo seco e irregular de las estrellas al abrirse (crackle realista)
    if (ruidoBuffer) {
      const cantidadChispas = 11 + Math.floor(Math.random() * 6);
      for (let c = 0; c < cantidadChispas; c++) {
        const tC = tInicio + 0.13 + Math.random() * 0.58;
        const durC = 0.010 + Math.random() * 0.016;
        const srcC = ctx.createBufferSource();
        srcC.buffer = ruidoBuffer;
        const hpC = ctx.createBiquadFilter();
        hpC.type = 'bandpass';
        hpC.frequency.setValueAtTime(2600 + Math.random() * 2600, tC);
        hpC.Q.setValueAtTime(1.8 + Math.random() * 1.4, tC);
        const gC = ctx.createGain();
        const pico = (0.08 + Math.random() * 0.16) * k;
        gC.gain.setValueAtTime(0.001, tC);
        gC.gain.linearRampToValueAtTime(pico, tC + 0.002);
        gC.gain.exponentialRampToValueAtTime(0.001, tC + durC);
        srcC.connect(hpC);
        hpC.connect(gC);
        gC.connect(sfxGain);
        srcC.start(tC, Math.random() * 0.5, durC + 0.01);
      }
    }
  }

  AudioMod.registrarEfecto('explosion_fuego', ({ ctx, sfxGain, ruidoBuffer }) => {
    const ahora = ctx.currentTime;
    dispararBoomFuego(ctx, sfxGain, ruidoBuffer, ahora, 0.90 + Math.random() * 0.22);
  });

  AudioMod.registrarEfecto('fuegos_artificiales', ({ ctx, sfxGain, ruidoBuffer }) => {
    const ahora = ctx.currentTime;
    // Ráfaga inicial de tres carcasas reales escalonadas
    dispararBoomFuego(ctx, sfxGain, ruidoBuffer, ahora + 0.02, 1.12);
    dispararBoomFuego(ctx, sfxGain, ruidoBuffer, ahora + 0.24, 0.95);
    dispararBoomFuego(ctx, sfxGain, ruidoBuffer, ahora + 0.56, 1.04);
  });

  // Conservado como compatibilidad temporal mientras se actualiza escena.js
  AudioMod.registrarEfecto('fuego_show', ({ ctx, sfxGain, ruidoBuffer }) => {
    if (!ruidoBuffer) return;
    const ahora = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = ruidoBuffer;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.setValueAtTime(420, ahora);
    filtro.frequency.exponentialRampToValueAtTime(1150, ahora + 0.18);
    filtro.frequency.exponentialRampToValueAtTime(320, ahora + 0.45);
    filtro.Q.setValueAtTime(1.1, ahora);

    const gR = ctx.createGain();
    gR.gain.setValueAtTime(0.001, ahora);
    gR.gain.linearRampToValueAtTime(0.16, ahora + 0.07);
    gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.48);

    src.connect(filtro);
    filtro.connect(gR);
    gR.connect(sfxGain);
    src.start(ahora);
    src.stop(ahora + 0.50);
  });

  AudioMod.registrarEfecto('portal_llegada', ({ ctx, sfxGain }) => {
    const ahora = ctx.currentTime;
    const notas = [330, 493.88, 659.25, 987.77];
    notas.forEach((f, idx) => {
      const t = ahora + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.15, t + 0.25);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.30);
    });
  });

  // Sonido suave de desenvolver papel y abrir la caja del regalo
  AudioMod.registrarEfecto('abrir_caja', ({ ctx, sfxGain, ruidoBuffer }) => {
    const ahora = ctx.currentTime;
    if (ruidoBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = ruidoBuffer;
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'bandpass';
      filtro.frequency.setValueAtTime(1800, ahora);
      filtro.frequency.exponentialRampToValueAtTime(900, ahora + 0.22);
      filtro.Q.setValueAtTime(2.0, ahora);
      const gR = ctx.createGain();
      gR.gain.setValueAtTime(0.001, ahora);
      gR.gain.linearRampToValueAtTime(0.18, ahora + 0.03);
      gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.24);
      src.connect(filtro);
      filtro.connect(gR);
      gR.connect(sfxGain);
      src.start(ahora);
      src.stop(ahora + 0.26);
    }

    const notas = [440, 554.37, 659.25];
    notas.forEach((f, idx) => {
      const t = ahora + 0.12 + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  });

  // Arpa celestial ascendente al destapar el frasco (total solemnidad)
  AudioMod.registrarEfecto('destape_solemne', ({ ctx, sfxGain }) => {
    const ahora = ctx.currentTime;
    const arpegio = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
    arpegio.forEach((f, idx) => {
      const t = ahora + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.20, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  });

  AudioMod.registrarEfecto('fuego_artificial', ({ ctx, sfxGain }) => {
    const ahora = ctx.currentTime;
    const notas = [784, 1046.5, 1318.5];
    notas.forEach((f, idx) => {
      const t = ahora + idx * 0.035;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.10, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  });

  // =========================================================
  // 4. FICHAS VISUALES DE QUITO (ANGELO Y PAOLA)
  // =========================================================

  // --- ANGELO: Deportivo/elegante (chaqueta sport azul marino abierta sobre camiseta blanca,
  //             pantalón oscuro entallado, sneakers blancos), SIN lentes ---
  function dibujarCuerpoAngelo(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const { U, rect, px, bloque, dibujarIndicadorNpc, dibujarRegaloEnManos, CONTORNO } = H;
    const pose = (opts && opts.pose) || 'normal';
    const llevaRegalo = Boolean(opts && opts.llevaRegalo);
    const bailando = pose === 'bailando_show' || pose === 'bailando';
    const congelado = pose === 'congelado' || pose === 'sorprendido';
    const sudando = pose === 'sudando';
    const abriendoCaja = pose === 'abriendo_caja';
    const conFrasco = pose === 'sosteniendo_frasco' || pose === 'oliendo_frasco';
    const oliendo = pose === 'oliendo_frasco';

    let rebote = Math.sin(tiempo * 2.8) * 0.22;
    let offsetX = 0;
    if (bailando) {
      rebote = Math.abs(Math.sin(tiempo * 11.5)) * -2.0;
      offsetX = Math.sin(tiempo * 5.75) * 3.8;
    } else if (congelado) {
      rebote = -0.8;
    } else if (sudando) {
      rebote = Math.sin(tiempo * 7) * 0.4;
    } else if (abriendoCaja) {
      rebote = Math.sin(tiempo * 14) * 0.25;
    }

    ctx.save();
    ctx.translate(Math.round(x + offsetX), Math.round(sueloY));

    // Sombra
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);

    const ox = -6 * U;
    const oy = -f.altura * U + Math.round(rebote * U);
    const paso = bailando ? Math.sin(tiempo * 11.5) * 1.9 : 0;
    const patada = bailando && Math.sin(tiempo * 5.75) > 0.45 ? 1.4 : 0;

    // Piernas: pantalón chino/jogger oscuro entallado + sneakers blancos deportivos elegantes
    bloque(ctx, ox, oy, 3, 16 + Math.max(0, paso * 0.4), 2.8, 5.2, f.pantalon);
    bloque(ctx, ox, oy, 6.2 + patada * 0.4, 16 + Math.max(0, -paso * 0.4) - patada * 0.6, 2.8, 5.2, f.pantalon);
    // Zapatillas blancas con detalle gris limpio
    bloque(ctx, ox, oy, 2.8, 21 + Math.max(0, paso * 0.4), 3.2, 2, f.zapatos);
    rect(ctx, ox, oy, 3.2, 22.1 + Math.max(0, paso * 0.4), 2.4, 0.6, '#c7d0e2');
    bloque(ctx, ox, oy, 6.1 + patada * 0.5, 21 + Math.max(0, -paso * 0.4) - patada * 0.6, 3.8, 2, f.zapatos);
    rect(ctx, ox, oy, 6.5 + patada * 0.5, 22.1 + Math.max(0, -paso * 0.4) - patada * 0.6, 3.0, 0.6, '#c7d0e2');

    // Torso: chaqueta bomber/blazer deportivo elegante azul marino abierta sobre camiseta blanca
    bloque(ctx, ox, oy, 2, 9, 8, 7, f.camisa);
    rect(ctx, ox, oy, 2, 9, 1.8, 7, f.camisaSombra);
    // Camiseta blanca central limpia
    rect(ctx, ox, oy, 4.6, 9.2, 3.0, 6.4, f.camiseta);
    // Ribetes / solapa deportiva elegante
    rect(ctx, ox, oy, 3.8, 9, 0.9, 6.6, f.camisaDetalle);
    rect(ctx, ox, oy, 7.6, 9, 0.9, 6.6, f.camisaDetalle);
    // Puño inferior deportivo elegante
    rect(ctx, ox, oy, 2, 15.2, 2.4, 0.8, f.camisaSombra);
    rect(ctx, ox, oy, 7.7, 15.2, 2.3, 0.8, f.camisaSombra);
    // Cadenita plateada sutil sobre la camiseta blanca
    px(ctx, ox, oy, 10, 21, 4, 1, '#d8e3f5');

    // Brazos y objetos en mano según pose
    if (llevaRegalo) {
      bloque(ctx, ox, oy, 1.2, 10.5, 2, 3.8, f.camisaSombra);
      bloque(ctx, ox, oy, 8.8, 10.5, 2, 2.5, f.camisa);
      rect(ctx, ox, oy, 9, 11.5, 2, 1.8, f.piel);
      dibujarRegaloEnManos(ctx, ox + 9 * U, oy + 9.2 * U);
    } else if (abriendoCaja) {
      const temblor = Math.sin(tiempo * 30) * 0.7;
      bloque(ctx, ox, oy, 1.2, 10, 2, 3.8, f.camisaSombra);
      bloque(ctx, ox, oy, 8.8, 10, 2, 2.5, f.camisa);
      rect(ctx, ox, oy, 9, 11, 2, 1.8, f.piel);
      dibujarRegaloEnManos(ctx, ox + 9 * U + temblor, oy + 9.2 * U);
      // Tapa levantándose con emoción
      ctx.fillStyle = '#e03546';
      ctx.fillRect(Math.round(ox + 9 * U + temblor - 1), Math.round(oy + 6.8 * U), 12, 3);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(Math.round(ox + 9 * U + temblor + 3), Math.round(oy + 5.8 * U), 4, 2);
    } else if (conFrasco) {
      // Brazo levantado sosteniendo el frasco de "Peo Embotellado"
      bloque(ctx, ox, oy, 1.2, 10.2, 2, 4.5, f.camisaSombra);
      bloque(ctx, ox, oy, 8.8, oliendo ? 9.2 : 10, 2.2, 2.6, f.camisa);
      rect(ctx, ox, oy, 9.8, oliendo ? 9.2 : 10.2, 1.8, 1.8, f.piel);

      // Frasco elegante de cristal en la mano de Angelo
      const fx = Math.round(ox + 11.4 * U);
      const fy = Math.round(oy + (oliendo ? 6.8 : 7.8) * U);
      ctx.fillStyle = CONTORNO;
      ctx.fillRect(fx - 3, fy, 7, 9);
      ctx.fillStyle = '#a8e2ff';
      ctx.fillRect(fx - 2, fy + 1, 5, 7);
      ctx.fillStyle = '#ffe599';
      ctx.fillRect(fx - 1, fy + 3, 3, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fx - 2, fy + 1, 1, 5);
      // Cuello del frasco
      ctx.fillStyle = '#d4f3ff';
      ctx.fillRect(fx - 1, fy - 2, 3, 2);
      // Tapón dorado si aún está cerrado; destellos si ya está destapado
      if (!oliendo) {
        ctx.fillStyle = '#ffd670';
        ctx.fillRect(fx - 1, fy - 4, 3, 2);
      } else {
        const br = Math.sin(tiempo * 8) * 1.5;
        ctx.fillStyle = 'rgba(255, 232, 150, 0.85)';
        ctx.fillRect(fx, Math.round(fy - 5 - Math.abs(br)), 2, 2);
        ctx.fillStyle = 'rgba(150, 238, 255, 0.85)';
        ctx.fillRect(fx - 2, Math.round(fy - 7 + br * 0.5), 2, 2);
      }
    } else if (bailando) {
      const fase = Math.floor((tiempo * 5.2) % 4);
      if (fase === 0) {
        // Brazo derecho arriba estilo Footloose, izquierdo flexionado
        bloque(ctx, ox, oy, 0.8, 9.8, 2, 3.8, f.camisaSombra);
        rect(ctx, ox, oy, 0.8, 13.4, 1.8, 1.4, f.piel);
        bloque(ctx, ox, oy, 9, 4.8, 2, 5, f.camisa);
        rect(ctx, ox, oy, 9, 3.4, 2, 1.5, f.piel);
      } else if (fase === 1) {
        // Ambos brazos abiertos con mucha energía
        bloque(ctx, ox, oy, -0.4, 7.6, 2.4, 3.6, f.camisaSombra);
        rect(ctx, ox, oy, -0.4, 6.4, 2, 1.4, f.piel);
        bloque(ctx, ox, oy, 9.6, 7.6, 2.4, 3.6, f.camisa);
        rect(ctx, ox, oy, 9.6, 6.4, 2, 1.4, f.piel);
      } else if (fase === 2) {
        // Brazo izquierdo arriba, derecho bombeando al pecho
        bloque(ctx, ox, oy, 0.6, 5.0, 2, 4.8, f.camisaSombra);
        rect(ctx, ox, oy, 0.6, 3.6, 2, 1.5, f.piel);
        bloque(ctx, ox, oy, 9.2, 9.8, 2, 3.8, f.camisa);
        rect(ctx, ox, oy, 9.2, 13.4, 1.8, 1.4, f.piel);
      } else {
        // Manos bombeando al ritmo del coro
        bloque(ctx, ox, oy, 0.4, 8.5, 2.2, 3.6, f.camisaSombra);
        rect(ctx, ox, oy, 0.4, 7.5, 1.8, 1.3, f.piel);
        bloque(ctx, ox, oy, 9.4, 8.5, 2.2, 3.6, f.camisa);
        rect(ctx, ox, oy, 9.4, 7.5, 1.8, 1.3, f.piel);
      }
    } else if (congelado) {
      bloque(ctx, ox, oy, 1, 7, 2, 4, f.camisaSombra);
      rect(ctx, ox, oy, 1, 6, 2, 1, f.piel);
      bloque(ctx, ox, oy, 9, 7, 2, 4, f.camisa);
      rect(ctx, ox, oy, 9, 6, 2, 1, f.piel);
    } else if (pose === 'feliz') {
      const sub = Math.sin(tiempo * 9) > 0 ? -0.5 : 0.5;
      bloque(ctx, ox, oy, 1, 8.2 + sub, 2, 4, f.camisaSombra);
      bloque(ctx, ox, oy, 9, 7 - sub, 2, 4, f.camisa);
      rect(ctx, ox, oy, 9, 6 - sub, 2, 1, f.piel);
    } else {
      bloque(ctx, ox, oy, 1, 10, 2, 4.8, f.camisaSombra);
      rect(ctx, ox, oy, 1, 14.5, 1.8, 1.4, f.pielSombra);
      bloque(ctx, ox, oy, 9, 10, 2, 4.8, f.camisa);
      rect(ctx, ox, oy, 9, 14.5, 1.8, 1.5, f.piel);
    }

    // Cabeza (piel clara, afeitado, cejas pobladas y SIN lentes)
    bloque(ctx, ox, oy, 3, 2, 6, 7, f.piel);
    rect(ctx, ox, oy, 3, 2, 1, 7, f.pielSombra);
    px(ctx, ox, oy, 10, 6, 4, 2, f.pielLuz);

    // Pelo corto oscuro con degradado lateral y textura rizada al frente
    bloque(ctx, ox, oy, 2.5, 1, 6.8, 2, f.pelo);
    rect(ctx, ox, oy, 2.5, 2.8, 1.4, 2.4, f.pelo);
    px(ctx, ox, oy, 13, 3, 4, 2, f.pelo);
    px(ctx, ox, oy, 10, 2, 4, 1, f.peloLuz);

    // Cejas definidas y ojos expresivos (SIN lentes)
    px(ctx, ox, oy, 11, 8, 3, 1, '#1f191a');
    px(ctx, ox, oy, 15, 8, 3, 1, '#1f191a');
    if (oliendo) {
      // Ojos cerrados disfrutando el aroma con total serenidad
      px(ctx, ox, oy, 11, 10, 3, 1, '#2a1d1b');
      px(ctx, ox, oy, 15, 10, 3, 1, '#2a1d1b');
    } else {
      rect(ctx, ox, oy, 6, 5, 1, 1, '#171824');
      rect(ctx, ox, oy, 8, 5, 1, 1, '#171824');
    }

    // Boca / expresión
    if (congelado) {
      rect(ctx, ox, oy, 7, 7, 1, 1, '#7a2c38');
    } else if (bailando || pose === 'feliz') {
      px(ctx, ox, oy, 13, 14, 4, 1, '#ffffff');
    } else if (oliendo) {
      px(ctx, ox, oy, 13, 14, 3, 1, '#7a343c');
    }

    // Detalles según estado
    if (sudando) {
      const caida = Math.round((tiempo * 14) % 8);
      px(ctx, ox, oy, 20, 4 + caida, 2, 3, '#7ce0ff');
      px(ctx, ox, oy, 20, 4 + caida, 1, 1, '#ffffff');
    } else if (bailando) {
      const ny = Math.round((tiempo * 14) % 10);
      px(ctx, ox, oy, 20, 1 - ny, 2, 2, '#ffd670');
      px(ctx, ox, oy, 22, -2 - ny, 1, 4, '#ffd670');
    }

    ctx.restore();

    if (opts && opts.indicador) {
      dibujarIndicadorNpc(ctx, x, sueloY - f.altura * U - 16, opts.indicador, tiempo);
    }
  }

  function dibujarRetratoAngelo(ctx, f, opts, H) {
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

    ctx.fillStyle = emocion === 'admirado' ? '#241e4a' : '#1d2747';
    ctx.fillRect(0, 0, 48, 48);
    const grad = ctx.createRadialGradient(24, 20, 4, 24, 24, 26);
    grad.addColorStop(0, emocion === 'admirado' ? 'rgba(255, 224, 130, 0.35)' : 'rgba(110, 175, 255, 0.24)');
    grad.addColorStop(1, 'rgba(8, 10, 22, 0.48)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);

    const bob = hablando ? (Math.floor(tiempo * 12) % 2 === 0 ? 0 : 0.5) : Math.sin(tiempo * 2.5) * 0.25;
    const baseY = bob;

    // Hombros: chaqueta deportivo/elegante azul marino abierta sobre camiseta blanca
    r(4, 17.5 + baseY, 16, 7, CONTORNO);
    r(4.5, 18 + baseY, 15, 6.5, f.camisa);
    r(4.5, 18 + baseY, 2.8, 6.5, f.camisaSombra);
    r(16.7, 18 + baseY, 2.8, 6.5, f.camisaSombra);
    // Camiseta blanca central limpia
    r(9.2, 18 + baseY, 5.6, 6.5, f.camiseta);
    // Ribetes / solapa deportiva elegante
    r(8.0, 18 + baseY, 1.3, 6.5, f.camisaDetalle);
    r(14.7, 18 + baseY, 1.3, 6.5, f.camisaDetalle);
    // Cuello limpio de la camiseta blanca + cadenita plateada sutil
    r1(20, Math.round((19.3 + baseY) * P), 8, 1, '#d3def2');

    // Cuello
    r(10, 15.5 + baseY, 4, 3, f.pielSombra);
    r(10.5, 16 + baseY, 3, 2.2, f.piel);

    // Rostro afeitado y mandíbula marcada
    r(6.5, 5.5 + baseY, 11, 11, CONTORNO);
    r(7, 6 + baseY, 10, 10, f.piel);
    r(7, 6 + baseY, 1.5, 10, f.pielSombra);
    r(15.5, 6 + baseY, 1.5, 10, f.pielSombra);
    r(8.5, 15 + baseY, 7, 1, f.pielSombra);
    r(9, 7.5 + baseY, 6, 1.5, f.pielLuz);
    r(6, 10 + baseY, 1, 2.5, f.pielSombra);
    r(17, 10 + baseY, 1, 2.5, f.pielSombra);

    // Cabello oscuro corto con rizos suaves al frente y degradado lateral
    r(6, 3.6 + baseY, 12, 3.8, CONTORNO);
    r(6.5, 4 + baseY, 11, 3.2, f.pelo);
    r(8, 6.8 + baseY, 2.5, 1.2, f.pelo);
    r(11.5, 6.8 + baseY, 3, 1.3, f.pelo);
    r(6.5, 6.8 + baseY, 1.2, 2.4, '#3a3438');
    r(16.3, 6.8 + baseY, 1.2, 2.4, '#3a3438');
    r(8.5, 4.8 + baseY, 5, 1, f.peloLuz);

    // Cejas pobladas y definidas (SIN lentes)
    const yOjo = Math.round((10 + baseY) * P);
    const cejaOffset = emocion === 'sorprendido' ? -4 : -3;
    r1(16, yOjo + cejaOffset, 6, 2, '#1f191a');
    r1(26, yOjo + cejaOffset, 6, 2, '#1f191a');

    // Ojos al descubierto (SIN lentes)
    const parpadea = Math.sin(tiempo * 2.1) > 0.96 && emocion !== 'sorprendido' && emocion !== 'admirado';
    if (emocion === 'admirado') {
      // Ojos cerrados con deleite/serenidad al oler la fragancia
      r1(17, yOjo + 2, 5, 2, '#2a1c19');
      r1(26, yOjo + 2, 5, 2, '#2a1c19');
    } else if (parpadea) {
      r1(17, yOjo + 2, 5, 2, '#2a1c19');
      r1(26, yOjo + 2, 5, 2, '#2a1c19');
    } else if (emocion === 'risa' || emocion === 'feliz') {
      r1(17, yOjo + 1, 5, 2, '#1d1924');
      r1(26, yOjo + 1, 5, 2, '#1d1924');
    } else {
      const alto = emocion === 'sorprendido' ? 5 : 4;
      r1(17, yOjo, 5, alto, '#ffffff');
      r1(19, yOjo + 1, 3, alto - 1, '#181824');
      r1(19, yOjo + 1, 1, 1, '#ffffff');
      r1(26, yOjo, 5, alto, '#ffffff');
      r1(28, yOjo + 1, 3, alto - 1, '#181824');
      r1(28, yOjo + 1, 1, 1, '#ffffff');
    }

    // Boca
    const bocaAbierta = hablando && Math.floor(tiempo * 14) % 2 === 0;
    const yBoca = Math.round((13.5 + baseY) * P);
    if (emocion === 'sorprendido') {
      r1(22, yBoca, 4, 4, '#6b2230');
    } else if (emocion === 'admirado') {
      r1(21, yBoca + 1, 6, 2, '#7a343c');
    } else if (emocion === 'feliz' || emocion === 'risa') {
      r1(20, yBoca, 8, bocaAbierta ? 4 : 3, '#7a2534');
      r1(21, yBoca, 6, 1, '#ffffff');
    } else {
      r1(21, yBoca + (bocaAbierta ? 0 : 1), 6, bocaAbierta ? 3 : 2, '#6b2230');
    }

    if (emocion === 'sudando') {
      const caida = Math.round((tiempo * 10) % 5);
      r1(36, 12 + caida, 3, 5, '#70dcff');
      r1(37, 13 + caida, 1, 2, '#ffffff');
    }
  }

  // --- PAOLA: Total black (top halter negro + falda negra), cola alta, labios rojos, gargantilla plateada ---
  function dibujarCuerpoPaola(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const { U, rect, px, bloque, dibujarIndicadorNpc } = H;
    const pose = (opts && opts.pose) || 'normal';
    const bailando = pose === 'bailando_show' || pose === 'bailando';
    const congelado = pose === 'congelado' || pose === 'sorprendido';
    const sudando = pose === 'sudando';

    let rebote = Math.sin(tiempo * 2.9 + 1) * 0.22;
    let offsetX = 0;
    if (bailando) {
      rebote = Math.abs(Math.sin(tiempo * 11.5 + 0.6)) * -1.8;
      offsetX = Math.sin(tiempo * 5.75 + 0.4) * 3.4;
    } else if (congelado) {
      rebote = -0.7;
    } else if (sudando) {
      rebote = Math.sin(tiempo * 7 + 1) * 0.35;
    }

    ctx.save();
    ctx.translate(Math.round(x + offsetX), Math.round(sueloY));

    // Sombra
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 3.3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);

    const ox = -6 * U;
    const oy = -f.altura * U + Math.round(rebote * U);
    const paso = bailando ? Math.sin(tiempo * 11.5 + 0.5) * 1.6 : 0;

    // Cola de caballo bien alta detrás de la cabeza
    const meneoCola = bailando ? Math.sin(tiempo * 11.5) * 1.1 : 0;
    bloque(ctx, ox, oy, 0.2, -0.5 + meneoCola * 0.4, 3.6, 3.2, f.pelo);
    bloque(ctx, ox, oy, -0.6, 2.2 + meneoCola * 0.6, 3.2, 6.2, f.pelo);
    rect(ctx, ox, oy, 2.2, 1.0, 1.2, 1.2, '#cfd8e8');

    // Piernas + falda negra
    bloque(ctx, ox, oy, 3.4, 17.5 + Math.max(0, paso * 0.35), 2.3, 3.5, f.piel);
    bloque(ctx, ox, oy, 6.3, 17.5 + Math.max(0, -paso * 0.35), 2.3, 3.5, f.piel);
    bloque(ctx, ox, oy, 3.2, 21 + Math.max(0, paso * 0.35), 2.8, 1.8, f.zapatos);
    bloque(ctx, ox, oy, 6.1, 21 + Math.max(0, -paso * 0.35), 3.0, 1.8, f.zapatos);

    // Falda negra estilizada
    bloque(ctx, ox, oy, 2.2, 13.8, 7.6, 4.2, '#171922');
    rect(ctx, ox, oy, 2.2, 13.8, 7.6, 1.0, '#2a2e3d');

    // Top halter negro (hombros descubiertos + cuello halter)
    bloque(ctx, ox, oy, 2.8, 9.2, 6.4, 4.8, '#171922');
    rect(ctx, ox, oy, 2.8, 9.2, 1.4, 4.8, '#0f1118');
    rect(ctx, ox, oy, 2, 9.2, 1.2, 1.6, f.pielSombra);
    rect(ctx, ox, oy, 8.8, 9.2, 1.2, 1.6, f.piel);
    rect(ctx, ox, oy, 4.6, 8.6, 2.8, 0.9, '#171922');
    px(ctx, ox, oy, 9, 17, 6, 1, '#e6eefc');

    // Brazos
    if (bailando) {
      const fase = Math.floor((tiempo * 5.2 + 1) % 4);
      if (fase === 0 || fase === 2) {
        bloque(ctx, ox, oy, 0.8, 6.4, 1.8, 4.4, f.pielSombra);
        bloque(ctx, ox, oy, 9.2, 9.6, 1.8, 4.0, f.piel);
      } else {
        bloque(ctx, ox, oy, 0.8, 9.6, 1.8, 4.0, f.pielSombra);
        bloque(ctx, ox, oy, 9.2, 6.2, 1.8, 4.5, f.piel);
      }
    } else if (congelado) {
      bloque(ctx, ox, oy, 1.0, 7.5, 1.8, 4.0, f.pielSombra);
      bloque(ctx, ox, oy, 9.2, 7.5, 1.8, 4.0, f.piel);
    } else if (pose === 'feliz') {
      bloque(ctx, ox, oy, 1.0, 8.5, 1.8, 4.0, f.pielSombra);
      bloque(ctx, ox, oy, 9.2, 7.5, 1.8, 4.2, f.piel);
    } else {
      bloque(ctx, ox, oy, 1.1, 10.2, 1.7, 4.8, f.pielSombra);
      bloque(ctx, ox, oy, 9.2, 10.2, 1.7, 4.8, f.piel);
    }

    // Cabeza
    bloque(ctx, ox, oy, 3, 2, 6, 6.8, f.piel);
    rect(ctx, ox, oy, 3, 2, 1, 6.8, f.pielSombra);
    px(ctx, ox, oy, 10, 6, 4, 2, f.pielLuz);

    // Pelo recogido tirante hacia la cola alta
    bloque(ctx, ox, oy, 2.5, 1, 6.8, 2, f.pelo);
    rect(ctx, ox, oy, 2.5, 2.8, 1.5, 2.6, f.pelo);
    px(ctx, ox, oy, 8, 2, 5, 1, f.peloLuz);

    // Ojos y labios rojos característicos
    rect(ctx, ox, oy, 6, 5, 1, 1, '#1a1a22');
    rect(ctx, ox, oy, 8, 5, 1, 1, '#1a1a22');
    px(ctx, ox, oy, 13, 14, 3, 1, '#d92638');

    if (sudando) {
      const caida = Math.round((tiempo * 14 + 3) % 8);
      px(ctx, ox, oy, 20, 4 + caida, 2, 3, '#7ce0ff');
    } else if (bailando) {
      const ny = Math.round((tiempo * 14 + 5) % 10);
      px(ctx, ox, oy, 20, 1 - ny, 2, 2, '#ff6ec7');
      px(ctx, ox, oy, 22, -2 - ny, 1, 4, '#ff6ec7');
    }

    ctx.restore();

    if (opts && opts.indicador) {
      dibujarIndicadorNpc(ctx, x, sueloY - f.altura * U - 16, opts.indicador, tiempo);
    }
  }

  function dibujarRetratoPaola(ctx, f, opts, H) {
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

    ctx.fillStyle = emocion === 'admirado' ? '#2a1d47' : '#301d3b';
    ctx.fillRect(0, 0, 48, 48);
    const grad = ctx.createRadialGradient(24, 20, 4, 24, 24, 26);
    grad.addColorStop(0, emocion === 'admirado' ? 'rgba(255, 226, 150, 0.30)' : 'rgba(255, 150, 210, 0.22)');
    grad.addColorStop(1, 'rgba(8, 10, 22, 0.48)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);

    const bob = hablando ? (Math.floor(tiempo * 12) % 2 === 0 ? 0 : 0.5) : Math.sin(tiempo * 2.5) * 0.25;
    const baseY = bob;

    // Cola de caballo alta
    r(7.5, 0.5 + baseY, 9, 5.2, CONTORNO);
    r(8, 1 + baseY, 8, 4.4, f.pelo);
    r(10, 4.4 + baseY, 4, 1, '#cfd8e8');

    // Hombros descubiertos + top halter negro
    r(4.5, 18.2 + baseY, 15, 6.2, CONTORNO);
    r(5, 18.7 + baseY, 14, 5.8, f.piel);
    r(5, 18.7 + baseY, 2.5, 5.8, f.pielSombra);
    r(16.5, 18.7 + baseY, 2.5, 5.8, f.pielSombra);
    r(7.2, 18.8 + baseY, 9.6, 5.8, '#171922');
    r(9.5, 17.6 + baseY, 5, 1.6, '#171922');

    // Cuello + gargantilla plateada
    r(10, 15.5 + baseY, 4, 3, f.pielSombra);
    r(10.5, 16 + baseY, 3, 2.2, f.piel);
    r1(20, Math.round((17.2 + baseY) * P), 8, 2, '#e6eefc');

    // Rostro
    r(6.5, 5.5 + baseY, 11, 11, CONTORNO);
    r(7, 6 + baseY, 10, 10, f.piel);
    r(7, 6 + baseY, 1.5, 10, f.pielSombra);
    r(15.5, 6 + baseY, 1.5, 10, f.pielSombra);
    r(8.5, 15 + baseY, 7, 1, f.pielSombra);
    r(9, 7.5 + baseY, 6, 1.5, f.pielLuz);

    // Pelo superior oscuro recogido
    r(6, 4.5 + baseY, 12, 3.2, CONTORNO);
    r(6.5, 4.9 + baseY, 11, 2.8, f.pelo);
    r(6.5, 7 + baseY, 1.4, 3.2, f.pelo);
    r(16.1, 7 + baseY, 1.4, 3.2, f.pelo);
    r(9, 5.5 + baseY, 5, 1, f.peloLuz);

    // Ojos y cejas
    const yOjo = Math.round((10 + baseY) * P);
    r1(17, yOjo - 3, 5, 1, f.pelo);
    r1(26, yOjo - 3, 5, 1, f.pelo);

    if (emocion === 'admirado') {
      r1(17, yOjo + 2, 5, 2, '#2a1c19');
      r1(26, yOjo + 2, 5, 2, '#2a1c19');
    } else if (emocion === 'risa' || emocion === 'feliz') {
      r1(17, yOjo + 1, 5, 2, '#1d1924');
      r1(26, yOjo + 1, 5, 2, '#1d1924');
    } else {
      const alto = emocion === 'sorprendido' ? 5 : 4;
      r1(17, yOjo, 5, alto, '#ffffff');
      r1(19, yOjo + 1, 3, alto - 1, '#181824');
      r1(19, yOjo + 1, 1, 1, '#ffffff');
      r1(26, yOjo, 5, alto, '#ffffff');
      r1(28, yOjo + 1, 3, alto - 1, '#181824');
      r1(28, yOjo + 1, 1, 1, '#ffffff');
    }

    // Labios rojos
    const bocaAbierta = hablando && Math.floor(tiempo * 14) % 2 === 0;
    const yBoca = Math.round((13.5 + baseY) * P);
    if (emocion === 'sorprendido') {
      r1(21, yBoca, 6, 4, '#c71f32');
      r1(22, yBoca + 1, 4, 2, '#6b1622');
    } else if (emocion === 'admirado') {
      r1(21, yBoca + 1, 6, 2, '#d92638');
    } else if (emocion === 'feliz' || emocion === 'risa') {
      r1(20, yBoca, 8, bocaAbierta ? 4 : 3, '#d92638');
      r1(21, yBoca + 1, 6, 1, '#ffffff');
    } else {
      r1(20, yBoca + (bocaAbierta ? 0 : 1), 8, bocaAbierta ? 3 : 2, '#d92638');
    }

    if (emocion === 'sudando') {
      const caida = Math.round((tiempo * 10 + 2) % 5);
      r1(36, 12 + caida, 3, 5, '#70dcff');
    }
  }

  Sprites.registrarFichas({
    angelo: {
      altura: 23,
      fondoRetrato: '#1d2747',
      piel: '#f2c7ac',
      pielSombra: '#d6a489',
      pielLuz: '#ffe2cc',
      pelo: '#1f1b1d',
      peloLuz: '#40373c',
      camisa: '#223254',
      camisaSombra: '#162138',
      camisaDetalle: '#3b517d',
      camiseta: '#f5f7fc',
      pantalon: '#232736',
      zapatos: '#f2f4fa',
      esNino: false,
      dibujarCuerpo: dibujarCuerpoAngelo,
      dibujarRetrato: dibujarRetratoAngelo
    },
    paola: {
      altura: 22,
      fondoRetrato: '#301d3b',
      piel: '#f3c9b0',
      pielSombra: '#d4a38a',
      pielLuz: '#ffe4cf',
      pelo: '#1d181c',
      peloLuz: '#433840',
      camisa: '#171922',
      camisaSombra: '#0e1017',
      pantalon: '#171922',
      zapatos: '#12131a',
      esNino: false,
      dibujarCuerpo: dibujarCuerpoPaola,
      dibujarRetrato: dibujarRetratoPaola
    }
  });

  // =========================================================
  // 5. DIÁLOGOS DE QUITO Y PUENTE AL MUNDO MÁGICO
  // =========================================================
  Historia.registrarDialogos({
    quito_encuentro: [
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'sorprendido',
        poseNpc: 'sudando',
        texto: '¡Javi! ¿Y esa entrada, primo? ¡Qué bestia! Casi me da un soponcio. Pareces los Avengers.'
      },
      {
        quien: 'Paola',
        voz: 'paola',
        retrato: 'paola',
        emocion: 'sudando',
        poseNpc: 'sudando',
        texto: 'Javi, por favor, estábamos en lo mejor del baile. ¿De dónde saliste tú así de la nada?'
      },
      {
        quien: 'Javier',
        voz: 'javi',
        retrato: 'javi',
        emocion: 'normal',
        texto: 'Larga historia, Pao. Luis me abrió un atajo desde Italia y bueno… aquí caí. Qué nivel de fiesta se montaron ustedes.'
      },
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'feliz',
        poseNpc: 'feliz',
        texto: 'Hay que darle con todo a la pista, ya pues. Pero habla claro, ¿qué haces tú con esa caja por acá?'
      },
      {
        quien: 'Javier',
        voz: 'javi',
        retrato: 'javi',
        emocion: 'normal',
        texto: 'El regalo del amigo secreto. Se corrió la tinta, recorrí medio mundo esquivando golpes y robos, y al final solo se leyó "Mitad del Mundo". Así que el paquete se queda entre tú y Pao.'
      },
      {
        quien: 'Paola',
        voz: 'paola',
        retrato: 'paola',
        emocion: 'feliz',
        poseNpc: 'feliz',
        texto: '¡De una! A ver, pasa para acá que seguro es mío.'
      },
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'normal',
        poseNpc: 'normal',
        texto: 'Aguanta, Pao, ya mismo vemos. El frío de Quito volvió a tapar la etiqueta con escarcha… Toca rasparle el hielo.',
        efecto: {
          alCerrar: 'minijuego_escarcha'
        }
      }
    ],

    quito_post_escarcha: [
      {
        quien: 'Paola',
        voz: 'paola',
        retrato: 'paola',
        emocion: 'risa',
        poseNpc: 'feliz',
        cinematicaAntes: 'celebracion_ganador_angelo',
        texto: '¡Eres tú, Angelo! Con "Danza" y "Tiktoker" estábamos empatados, pero lo de las vainitas te delató de una.'
      },
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'risa',
        poseNpc: 'feliz',
        texto: 'Ya nada, primo… ese sí soy yo. ¡Pasa esa caja para acá ya mismo!'
      },
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'feliz',
        poseNpc: 'normal',
        cinematicaAntes: 'entregar_caja_angelo',
        texto: 'A ver, a ver… qué emoción. Vamos a abrir esto...'
      },
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'sorprendido',
        poseNpc: 'sosteniendo_frasco',
        cinematicaAntes: 'abrir_caja_angelo',
        texto: 'Wow, parece un perfume.'
      },
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'sorprendido',
        poseNpc: 'sosteniendo_frasco',
        texto: 'La etiqueta dice... ¿"Peo embotellado"?'
      },
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'normal',
        poseNpc: 'sosteniendo_frasco',
        texto: 'Déjame ver...'
      },
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'admirado',
        poseNpc: 'oliendo_frasco',
        cinematicaAntes: 'destapar_botella',
        texto: 'Uhmm, qué rico olor...'
      },
      {
        quien: 'Paola',
        voz: 'paola',
        retrato: 'paola',
        emocion: 'admirado',
        poseNpc: 'normal',
        texto: 'Qué fragancia...'
      },
      {
        quien: 'Javier',
        voz: 'javi',
        retrato: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        texto: 'Traído con todo el cariño desde Barquisimeto, recorriendo medio mundo. Feliz Navidad, Angelo.'
      },
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'feliz',
        poseNpc: 'feliz',
        efecto: {
          extrasEscena: { disiparHumo: true }
        },
        texto: 'De verdad gracias, primo. ¿Y visitaste a todos para llegar aquí? ¡Qué loco! Cómo me gustaría una reunión grupal.'
      },
      {
        quien: 'Javier',
        voz: 'javi',
        retrato: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        texto: 'Si ese es tu deseo...',
        efecto: {
          flag: 'quito_resuelto',
          marcarGrupo: ['angelo', 'paola'],
          alCerrar: 'iniciar_mundo_magico'
        }
      }
    ]
  });

  Historia.registrarRepeticiones({
    quito_encuentro: [
      {
        quien: 'Angelo',
        voz: 'angelo',
        retrato: 'angelo',
        emocion: 'feliz',
        texto: '¡Qué Navidad tan brutal, primo!'
      }
    ]
  });
})();