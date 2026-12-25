window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const AudioMod = window.JuegoNavidad.Audio;
  const Sprites = window.JuegoNavidad.Sprites;
  const Historia = window.JuegoNavidad.Historia;

  // --- VOCES ---
  AudioMod.registrarPerfiles({
    faby:       { base: 385, rango: 130, tipo: 'triangle', formante: 1560, dur: 0.056, vol: 0.28 },
    fabrizio:   { base: 430, rango: 95,  tipo: 'sine',     formante: 1700, dur: 0.060, vol: 0.26 },
    soly:       { base: 315, rango: 65,  tipo: 'triangle', formante: 1260, dur: 0.064, vol: 0.28 },
    luis:       { base: 172, rango: 52,  tipo: 'triangle', formante: 760,  dur: 0.072, vol: 0.30 },
    dani:       { base: 495, rango: 125, tipo: 'triangle', formante: 1920, dur: 0.050, vol: 0.27 },
    carterista: { base: 260, rango: 90,  tipo: 'sawtooth', formante: 1120, dur: 0.050, vol: 0.25 }
  });

  // --- EFECTOS DE SONIDO EXCLUSIVOS DE TORINO ---
  AudioMod.registrarEfecto('guitarra_acorde', ({ ctx, sfxGain }) => {
    const ahora = ctx.currentTime;
    const cuerdas = [196, 246.94, 293.66, 392, 493.88];
    cuerdas.forEach((f, idx) => {
      const t = ahora + idx * 0.028;
      const osc = ctx.createOscillator();
      const filtro = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(1850, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(filtro);
      filtro.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  });

  // Acordazo potente de guitarra que abre el portal dimensional a Quito
  AudioMod.registrarEfecto('guitarra_portal', ({ ctx, sfxGain, ruidoBuffer }) => {
    const ahora = ctx.currentTime;
    const cuerdas = [110, 164.81, 220, 329.63, 440, 659.25];
    cuerdas.forEach((f, idx) => {
      const t = ahora + idx * 0.018;
      const osc = ctx.createOscillator();
      const filtro = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = idx < 3 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.03, t + 0.35);
      osc.frequency.exponentialRampToValueAtTime(f * 0.99, t + 1.15);
      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(2800, t);
      filtro.frequency.exponentialRampToValueAtTime(750, t + 1.25);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.30);
      osc.connect(filtro);
      filtro.connect(gain);
      gain.connect(sfxGain);
      osc.start(t);
      osc.stop(t + 1.35);
    });

    // Zumbido mágico del agujero dimensional abriéndose
    const warp = ctx.createOscillator();
    const warpGain = ctx.createGain();
    warp.type = 'sine';
    warp.frequency.setValueAtTime(140, ahora + 0.12);
    warp.frequency.exponentialRampToValueAtTime(620, ahora + 0.72);
    warp.frequency.exponentialRampToValueAtTime(340, ahora + 1.35);
    warpGain.gain.setValueAtTime(0.001, ahora + 0.12);
    warpGain.gain.linearRampToValueAtTime(0.20, ahora + 0.38);
    warpGain.gain.exponentialRampToValueAtTime(0.001, ahora + 1.38);
    warp.connect(warpGain);
    warpGain.connect(sfxGain);
    warp.start(ahora + 0.12);
    warp.stop(ahora + 1.42);

    if (ruidoBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = ruidoBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(450, ahora + 0.1);
      bp.frequency.exponentialRampToValueAtTime(2200, ahora + 0.75);
      const gR = ctx.createGain();
      gR.gain.setValueAtTime(0.001, ahora + 0.1);
      gR.gain.linearRampToValueAtTime(0.14, ahora + 0.35);
      gR.gain.exponentialRampToValueAtTime(0.001, ahora + 1.25);
      src.connect(bp);
      bp.connect(gR);
      gR.connect(sfxGain);
      src.start(ahora + 0.1);
      src.stop(ahora + 1.28);
    }
  });

  // Maullidito tierno del gatito bebé naranja
  AudioMod.registrarEfecto('maullido_gatito', ({ ctx, sfxGain }) => {
    const ahora = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filtro = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, ahora);
    osc.frequency.exponentialRampToValueAtTime(1180, ahora + 0.11);
    osc.frequency.exponentialRampToValueAtTime(840, ahora + 0.34);

    filtro.type = 'bandpass';
    filtro.frequency.setValueAtTime(1650, ahora);
    filtro.Q.setValueAtTime(2.4, ahora);

    gain.gain.setValueAtTime(0.001, ahora);
    gain.gain.linearRampToValueAtTime(0.24, ahora + 0.05);
    gain.gain.setValueAtTime(0.20, ahora + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.38);

    osc.connect(filtro);
    filtro.connect(gain);
    gain.connect(sfxGain);
    osc.start(ahora);
    osc.stop(ahora + 0.40);
  });

  AudioMod.registrarEfecto('suspenso_broma', ({ ctx, sfxGain }) => {
    const ahora = ctx.currentTime;
    const golpes = [
      { t: 0.00, f: 220, dur: 0.16 },
      { t: 0.18, f: 207.65, dur: 0.16 },
      { t: 0.36, f: 196, dur: 0.42 }
    ];
    golpes.forEach((g) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(g.f, ahora + g.t);
      const filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(880, ahora + g.t);
      gain.gain.setValueAtTime(0.001, ahora + g.t);
      gain.gain.linearRampToValueAtTime(0.22, ahora + g.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + g.t + g.dur);
      osc.connect(filtro);
      filtro.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora + g.t);
      osc.stop(ahora + g.t + g.dur + 0.02);
    });
  });

  AudioMod.registrarEfecto('ferrari_motor', ({ ctx, sfxGain, ruidoBuffer }) => {
    const ahora = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filtro = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(95, ahora);
    osc1.frequency.exponentialRampToValueAtTime(290, ahora + 0.48);
    osc1.frequency.exponentialRampToValueAtTime(145, ahora + 1.05);

    osc2.frequency.setValueAtTime(190, ahora);
    osc2.frequency.exponentialRampToValueAtTime(580, ahora + 0.48);
    osc2.frequency.exponentialRampToValueAtTime(270, ahora + 1.05);

    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(550, ahora);
    filtro.frequency.exponentialRampToValueAtTime(2200, ahora + 0.45);
    filtro.frequency.exponentialRampToValueAtTime(650, ahora + 1.05);

    gain.gain.setValueAtTime(0.001, ahora);
    gain.gain.linearRampToValueAtTime(0.24, ahora + 0.25);
    gain.gain.setValueAtTime(0.22, ahora + 0.60);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 1.12);

    osc1.connect(filtro);
    osc2.connect(filtro);
    filtro.connect(gain);
    gain.connect(sfxGain);

    osc1.start(ahora);
    osc2.start(ahora);
    osc1.stop(ahora + 1.15);
    osc2.stop(ahora + 1.15);

    if (ruidoBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = ruidoBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(900, ahora);
      bp.frequency.exponentialRampToValueAtTime(2400, ahora + 0.45);
      const gR = ctx.createGain();
      gR.gain.setValueAtTime(0.001, ahora);
      gR.gain.linearRampToValueAtTime(0.11, ahora + 0.35);
      gR.gain.exponentialRampToValueAtTime(0.001, ahora + 1.05);
      src.connect(bp);
      bp.connect(gR);
      gR.connect(sfxGain);
      src.start(ahora);
      src.stop(ahora + 1.08);
    }
  });

  AudioMod.registrarEfecto('camara_foto', ({ ctx, sfxGain, ruidoBuffer }) => {
    const ahora = ctx.currentTime;
    if (ruidoBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = ruidoBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2600, ahora);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.28, ahora);
      g.gain.exponentialRampToValueAtTime(0.001, ahora + 0.065);
      src.connect(hp);
      hp.connect(g);
      g.connect(sfxGain);
      src.start(ahora);
      src.stop(ahora + 0.075);
    }
    const osc = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, ahora + 0.05);
    osc.frequency.exponentialRampToValueAtTime(1760, ahora + 0.14);
    g2.gain.setValueAtTime(0.16, ahora + 0.05);
    g2.gain.exponentialRampToValueAtTime(0.001, ahora + 0.16);
    osc.connect(g2);
    g2.connect(sfxGain);
    osc.start(ahora + 0.05);
    osc.stop(ahora + 0.18);
  });

  // --- MÚSICAS DE TORINO ---
  AudioMod.registrarTemas({
    // Melodía navideña italiana cálida (aire de guitarra y campanas)
    torino: {
      ms: 215,
      tipoMel: 'triangle',
      corteFiltro: 1650,
      volNormal: 0.42,
      volDialogo: 0.24,
      volMel: 0.27,
      volBajo: 0.21,
      melodia: [
        392, 0,   330, 392, 440, 392,
        349, 0,   330, 294, 330, 0,
        392, 0,   440, 494, 523, 440,
        392, 0,   349, 330, 294, 0,
        330, 0,   349, 392, 440, 392,
        349, 0,   330, 294, 262, 0,
        294, 330, 349, 392, 330, 294,
        262, 0,   0,   0,   0,   0
      ],
      bajo: [
        131, 0, 196, 0, 165, 0,
        147, 0, 196, 0, 131, 0,
        131, 0, 196, 0, 175, 0,
        196, 0, 147, 0, 196, 0,
        131, 0, 196, 0, 165, 0,
        175, 0, 147, 0, 131, 0,
        147, 0, 196, 0, 196, 0,
        131, 0, 196, 0, 131, 0
      ],
      ritmo: [1, 0, 0, 1, 0, 0],
      tipoRitmo: 'campana'
    },

    // Suspenso cómico para la broma del dedo a Faby
    torino_suspenso: {
      ms: 250,
      tipoMel: 'triangle',
      corteFiltro: 920,
      volNormal: 0.36,
      volDialogo: 0.30,
      volMel: 0.24,
      volBajo: 0.24,
      melodia: [
        220, 0, 233, 0, 220, 0, 233, 0,
        247, 0, 233, 0, 220, 0, 0,   0
      ],
      bajo: [
        110, 0, 0, 0, 110, 0, 0, 0,
        117, 0, 0, 0, 110, 0, 0, 0
      ],
      ritmo: [0, 0, 1, 0, 0, 0, 1, 0],
      tipoRitmo: 'campana'
    },

    // Persecución italiana veloz estilo tarantella arcade (Dani en monopatín)
    torino_persecucion: {
      ms: 120,
      tipoMel: 'square',
      corteFiltro: 1900,
      volNormal: 0.36,
      volDialogo: 0.24,
      volMel: 0.20,
      volBajo: 0.22,
      melodia: [
        440, 523, 587, 659, 587, 523,
        440, 523, 587, 659, 587, 523,
        494, 587, 659, 740, 659, 587,
        659, 587, 523, 494, 440, 0
      ],
      bajo: [
        110, 0, 165, 110, 0, 165,
        110, 0, 165, 110, 0, 165,
        123, 0, 185, 123, 0, 185,
        165, 0, 147, 131, 110, 0
      ],
      ritmo: [1, 0, 1, 1, 0, 1],
      tipoRitmo: 'maraca'
    }
  });

  // =========================================================
  // HELPERS VISUALES PARA RETRATOS Y CUERPOS DE TORINO
  // =========================================================
  function dibujarBaseRetrato(ctx, fondo) {
    ctx.fillStyle = fondo || '#1d2747';
    ctx.fillRect(0, 0, 48, 48);
    const grad = ctx.createRadialGradient(24, 20, 4, 24, 24, 26);
    grad.addColorStop(0, 'rgba(255, 232, 170, 0.20)');
    grad.addColorStop(1, 'rgba(8, 10, 22, 0.45)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);
  }

  function dibujarExpresionRetrato(ctx, yOjo, yBoca, emocion, hablando, tiempo, colorCeja, conLentes) {
    const r1 = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    if (conLentes === 'negro') {
      // Lentes de sol cuadrados negros (Luis callejero en Torino)
      r1(13, yOjo - 1, 10, 6, '#101218');
      r1(25, yOjo - 1, 10, 6, '#101218');
      r1(23, yOjo, 2, 2, '#101218');
      r1(12, yOjo, 1, 2, '#101218');
      r1(35, yOjo, 1, 2, '#101218');
      r1(15, yOjo, 3, 1, 'rgba(255,255,255,0.48)');
      r1(14, yOjo + 1, 2, 1, 'rgba(255,255,255,0.22)');
      r1(27, yOjo, 3, 1, 'rgba(255,255,255,0.48)');
      r1(26, yOjo + 1, 2, 1, 'rgba(255,255,255,0.22)');
    } else {
      const parpadea = Math.sin(tiempo * 2.1) > 0.96 && emocion !== 'sorprendido' && emocion !== 'enojado';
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
        r1(15, yOjo + 5, 3, 2, 'rgba(235, 110, 120, 0.42)');
        r1(30, yOjo + 5, 3, 2, 'rgba(235, 110, 120, 0.42)');
      } else {
        const alto = emocion === 'sorprendido' ? 5 : 4;
        r1(17, yOjo, 5, alto, '#ffffff');
        r1(19, yOjo + 1, 3, alto - 1, '#181824');
        r1(19, yOjo + 1, 1, 1, '#ffffff');
        r1(26, yOjo, 5, alto, '#ffffff');
        r1(28, yOjo + 1, 3, alto - 1, '#181824');
        r1(28, yOjo + 1, 1, 1, '#ffffff');
      }

      if (emocion === 'enojado') {
        r1(16, yOjo - 3, 4, 2, colorCeja);
        r1(20, yOjo - 2, 3, 2, colorCeja);
        r1(28, yOjo - 3, 4, 2, colorCeja);
        r1(25, yOjo - 2, 3, 2, colorCeja);
      } else if (emocion === 'sorprendido') {
        r1(17, yOjo - 4, 5, 2, colorCeja);
        r1(26, yOjo - 4, 5, 2, colorCeja);
      } else {
        r1(17, yOjo - 3, 5, 1, colorCeja);
        r1(26, yOjo - 3, 5, 1, colorCeja);
      }

      // Lentes ópticos redondeados de pasta carey/rojiza (Soliana)
      if (conLentes === 'carey') {
        const marco = '#9c3e2f';
        const marcoLuz = '#c95c46';
        r1(16, yOjo - 1, 6, 6, 'rgba(255, 246, 236, 0.14)');
        r1(26, yOjo - 1, 6, 6, 'rgba(255, 246, 236, 0.14)');
        r1(16, yOjo - 2, 6, 1, marco);
        r1(16, yOjo + 5, 6, 1, marco);
        r1(15, yOjo - 1, 1, 6, marco);
        r1(22, yOjo - 1, 1, 6, marco);
        r1(26, yOjo - 2, 6, 1, marco);
        r1(26, yOjo + 5, 6, 1, marco);
        r1(25, yOjo - 1, 1, 6, marco);
        r1(32, yOjo - 1, 1, 6, marco);
        r1(23, yOjo + 1, 2, 1, marco);
        r1(13, yOjo, 2, 1, marco);
        r1(33, yOjo, 2, 1, marco);
        r1(17, yOjo - 2, 2, 1, marcoLuz);
        r1(27, yOjo - 2, 2, 1, marcoLuz);
        r1(16, yOjo - 1, 2, 1, 'rgba(255, 255, 255, 0.55)');
        r1(26, yOjo - 1, 2, 1, 'rgba(255, 255, 255, 0.55)');
      }
    }

    const bocaAbierta = hablando && Math.floor(tiempo * 14) % 2 === 0;
    if (emocion === 'sorprendido') {
      r1(22, yBoca, 4, 4, '#6b2230');
      r1(23, yBoca + 1, 2, 2, '#d96b78');
    } else if (emocion === 'enojado') {
      r1(20, yBoca + (bocaAbierta ? 0 : 1), 8, bocaAbierta ? 4 : 2, '#6b1d28');
      if (bocaAbierta) r1(21, yBoca, 6, 1, '#ffffff');
    } else if (emocion === 'risa') {
      r1(20, yBoca, 8, bocaAbierta ? 4 : 3, '#7a2534');
      r1(21, yBoca, 6, 1, '#ffffff');
    } else if (emocion === 'feliz') {
      if (bocaAbierta) {
        r1(20, yBoca, 8, 3, '#7a2534');
        r1(21, yBoca, 6, 1, '#ffffff');
      } else {
        r1(20, yBoca + 1, 8, 1, '#6e3438');
        r1(21, yBoca + 2, 6, 1, '#6e3438');
      }
    } else {
      r1(21, yBoca + (bocaAbierta ? 0 : 1), 6, bocaAbierta ? 3 : 2, '#73383c');
    }
  }

  // --- 1. SOLIANA (Soly): cabello largo castaño oscuro ondulado + lentes carey rojizos (SIN aretes) ---
  function dibujarCuerpoSoly(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const pose = (opts && opts.pose) || 'normal';
    const paso = pose === 'caminando' ? Math.sin(tiempo * 14) : 0;
    const rebote = pose === 'feliz'
      ? Math.abs(Math.sin(tiempo * 8)) * -1.3
      : Math.sin(tiempo * 2.8) * 0.22;

    ctx.save();
    ctx.translate(Math.round(x), Math.round(sueloY));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);
    const ox = -6 * H.U;
    const oy = -f.altura * H.U + Math.round(rebote * H.U);

    // Melena larga ondulada cayendo detrás de la espalda
    H.bloque(ctx, ox, oy, 0.5, 2.5, 5.2, 12.2, f.pelo);
    H.rect(ctx, ox, oy, 0.2, 6.2, 2.0, 5.8, f.pelo);
    H.px(ctx, ox, oy, 3, 12, 2, 12, f.peloLuz);
    H.px(ctx, ox, oy, 6, 18, 2, 8, f.peloLuz);

    // Piernas (jeans azul claro) y zapatillas beige
    H.bloque(ctx, ox, oy, 3, 16 + paso * 0.4, 3, 5, f.pantalon);
    H.bloque(ctx, ox, oy, 6, 16 - paso * 0.4, 3, 5, f.pantalon);
    H.rect(ctx, ox, oy, 3, 16 + paso * 0.4, 1, 5, '#3b6896');
    H.bloque(ctx, ox, oy, 3, 21 + paso * 0.4, 3, 2, f.zapatos);
    H.bloque(ctx, ox, oy, 6, 21 - paso * 0.4, 4, 2, f.zapatos);
    H.px(ctx, ox, oy, 6, 45, 6, 1, '#f7f4ee');
    H.px(ctx, ox, oy, 12, 45, 8, 1, '#f7f4ee');

    // Blusa/suéter blanco crema fresco
    H.bloque(ctx, ox, oy, 2.2, 9, 7.6, 7, f.camisa);
    H.rect(ctx, ox, oy, 2.2, 9, 2, 7, f.camisaSombra);
    H.px(ctx, ox, oy, 10, 18, 4, 2, '#f2c5aa');

    // Brazos
    if (pose === 'sorprendido' || pose === 'feliz') {
      H.bloque(ctx, ox, oy, 1, 7, 2, 4, f.camisa);
      H.bloque(ctx, ox, oy, 9, 7, 2, 4, f.camisa);
      H.rect(ctx, ox, oy, 1, 6, 2, 1, f.piel);
      H.rect(ctx, ox, oy, 9, 6, 2, 1, f.piel);
    } else {
      H.bloque(ctx, ox, oy, 1.2, 10, 1.8, 4.8, f.camisaSombra);
      H.bloque(ctx, ox, oy, 9, 10, 1.8, 4.8, f.camisa);
      H.rect(ctx, ox, oy, 9, 14, 1.8, 2, f.piel);
    }

    // Cabeza
    H.bloque(ctx, ox, oy, 3, 2, 6, 7, f.piel);
    H.rect(ctx, ox, oy, 3, 2, 1, 7, f.pielSombra);
    // Ojos y lentes redondeados carey/rojizos
    H.rect(ctx, ox, oy, 5.2, 4.4, 4.0, 1.7, '#9c3e2f');
    H.px(ctx, ox, oy, 11, 10, 2, 2, '#ffe9db');
    H.px(ctx, ox, oy, 15, 10, 2, 2, '#ffe9db');
    H.px(ctx, ox, oy, 12, 10, 1, 2, '#1a1a22');
    H.px(ctx, ox, oy, 16, 10, 1, 2, '#1a1a22');

    // Cabello castaño oscuro arriba + mechón ondulado al frente
    H.bloque(ctx, ox, oy, 2, 1, 7.2, 2.2, f.pelo);
    H.rect(ctx, ox, oy, 2, 3, 2.2, 6.2, f.pelo);
    H.rect(ctx, ox, oy, 8.2, 3.2, 1.2, 6.8, f.pelo);
    H.px(ctx, ox, oy, 7, 2, 4, 1, f.peloLuz);
    H.px(ctx, ox, oy, 5, 9, 1, 6, f.peloLuz);

    ctx.restore();
    if (opts && opts.indicador) {
      H.dibujarIndicadorNpc(ctx, x, sueloY - f.altura * H.U - 16, opts.indicador, tiempo);
    }
  }

  function dibujarRetratoSoly(ctx, f, opts, H) {
    const emocion = (opts && opts.emocion) || 'normal';
    const hablando = Boolean(opts && opts.hablando);
    const tiempo = (opts && opts.tiempo) || 0;
    const bob = hablando ? (Math.floor(tiempo * 12) % 2 === 0 ? 0 : 0.5) : Math.sin(tiempo * 2.5) * 0.25;
    const P = 2;
    const r = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };

    dibujarBaseRetrato(ctx, f.fondoRetrato);

    // Melena larga castaño oscuro ondulada cayendo detrás de ambos hombros
    r(3.2, 4 + bob, 17.6, 20.5, H.CONTORNO);
    r(3.7, 4.5 + bob, 16.6, 20, f.pelo);
    r(2.8, 10 + bob, 2.2, 8.5, f.pelo);
    r(19, 10 + bob, 2.2, 8.5, f.pelo);
    r(4.5, 8 + bob, 1.5, 13, f.peloLuz);
    r(18, 9 + bob, 1.4, 12, f.peloLuz);

    // Blusa clara/crema
    r(5, 17.8 + bob, 14, 6.8, H.CONTORNO);
    r(5.5, 18.2 + bob, 13, 6.3, f.camisa);
    r(5.5, 18.2 + bob, 2.2, 6.3, f.camisaSombra);
    r(16.3, 18.2 + bob, 2.2, 6.3, f.camisaSombra);

    // Cuello y rostro claro luminoso
    r(10, 15.5 + bob, 4, 3.2, f.pielSombra);
    r(10.5, 16 + bob, 3, 2.6, f.piel);
    r(6.6, 5.5 + bob, 10.8, 11, H.CONTORNO);
    r(7.1, 6 + bob, 9.8, 10, f.piel);
    r(7.1, 6 + bob, 1.2, 10, f.pielSombra);
    r(15.7, 6 + bob, 1.2, 10, f.pielSombra);

    // Cabello partido suave arriba + mechones ondulados enmarcando la cara
    r(5.8, 3.5 + bob, 12.4, 3.4, H.CONTORNO);
    r(6.2, 4 + bob, 11.6, 3.1, f.pelo);
    r(5.2, 6.8 + bob, 2.3, 14.5, f.pelo);
    r(16.5, 6.8 + bob, 2.3, 14.5, f.pelo);
    r(8.2, 4.7 + bob, 4.5, 1, f.peloLuz);
    r(5.8, 10 + bob, 1, 7, f.peloLuz);
    r(17.2, 11 + bob, 1, 7, f.peloLuz);

    dibujarExpresionRetrato(ctx, Math.round((10 + bob) * P), Math.round((13.5 + bob) * P), emocion, hablando, tiempo, f.pelo, 'carey');
  }

  // --- 2. FABRIZIO (12-13 años, altura 20): AFRO bien marcado + chaqueta acolchada roja brillante ---
  function dibujarCuerpoFabrizio(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const pose = (opts && opts.pose) || 'normal';
    const rebote = pose === 'feliz' ? Math.abs(Math.sin(tiempo * 8)) * -1.2 : Math.sin(tiempo * 2.8) * 0.2;

    ctx.save();
    ctx.translate(Math.round(x), Math.round(sueloY));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.5, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);
    const ox = -6 * H.U;
    const oy = -f.altura * H.U + Math.round(rebote * H.U);

    // Piernas largas de preadolescente (jeans azules) y zapatos
    H.bloque(ctx, ox, oy, 3, 13.5, 3, 5.0, f.pantalon);
    H.bloque(ctx, ox, oy, 6, 13.5, 3, 5.0, f.pantalon);
    H.rect(ctx, ox, oy, 3, 13.5, 1, 5.0, '#294870');
    H.bloque(ctx, ox, oy, 3, 18.5, 3, 1.5, f.zapatos);
    H.bloque(ctx, ox, oy, 6, 18.5, 3.5, 1.5, f.zapatos);

    // Chaqueta acolchada roja brillante con líneas horizontales
    H.bloque(ctx, ox, oy, 1.5, 7.2, 9, 6.6, f.camisa);
    H.rect(ctx, ox, oy, 1.5, 7.2, 2, 6.6, f.camisaSombra);
    H.px(ctx, ox, oy, 4, 18, 16, 1, '#a81c28');
    H.px(ctx, ox, oy, 4, 22, 16, 1, '#a81c28');
    H.rect(ctx, ox, oy, 5.5, 7.2, 1, 6.6, '#ffd670');

    // Brazos acolchados rojos
    H.bloque(ctx, ox, oy, 0.5, 8.2, 2, 4.2, f.camisaSombra);
    H.bloque(ctx, ox, oy, 9.5, 8.2, 2, 4.2, f.camisa);
    H.rect(ctx, ox, oy, 9.5, 12.2, 2, 1.2, f.piel);

    // Gran AFRO castaño oscuro frondoso
    H.bloque(ctx, ox, oy, 0.5, -2.2, 10.5, 7.2, f.pelo);
    H.bloque(ctx, ox, oy, 1.8, -3.4, 8, 2.5, f.pelo);
    H.px(ctx, ox, oy, 5, -3, 4, 2, f.peloLuz);
    H.px(ctx, ox, oy, 13, -1, 3, 2, f.peloLuz);
    H.px(ctx, ox, oy, 3, 3, 3, 2, f.peloLuz);

    // Rostro bajo el afro
    H.bloque(ctx, ox, oy, 3.2, 2.2, 5.8, 5.2, f.piel);
    H.rect(ctx, ox, oy, 3.2, 2.2, 1, 5.2, f.pielSombra);
    H.rect(ctx, ox, oy, 6, 4.3, 1, 1, '#1a1a22');
    H.rect(ctx, ox, oy, 8, 4.3, 1, 1, '#1a1a22');

    ctx.restore();
    if (opts && opts.indicador) {
      H.dibujarIndicadorNpc(ctx, x, sueloY - f.altura * H.U - 24, opts.indicador, tiempo);
    }
  }

  function dibujarRetratoFabrizio(ctx, f, opts, H) {
    const emocion = (opts && opts.emocion) || 'normal';
    const hablando = Boolean(opts && opts.hablando);
    const tiempo = (opts && opts.tiempo) || 0;
    const bob = hablando ? (Math.floor(tiempo * 12) % 2 === 0 ? 0 : 0.5) : Math.sin(tiempo * 2.5) * 0.25;
    const baseY = 1.5 + bob;
    const P = 2;
    const r = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };

    dibujarBaseRetrato(ctx, f.fondoRetrato);

    // Gran AFRO voluminoso y rizado
    r(3, 0.5 + baseY, 18, 12.5, H.CONTORNO);
    r(3.5, 1 + baseY, 17, 11.5, f.pelo);
    r(5.5, -0.5 + baseY, 13, 3, H.CONTORNO);
    r(6, 0 + baseY, 12, 3, f.pelo);
    r(5, 2.5 + baseY, 2.5, 2, f.peloLuz);
    r(10, 1.2 + baseY, 3, 2, f.peloLuz);
    r(15.5, 2.8 + baseY, 2.5, 2, f.peloLuz);
    r(4.5, 6.5 + baseY, 2, 2, f.peloLuz);
    r(17, 6.5 + baseY, 2, 2, f.peloLuz);

    // Chaqueta acolchada roja brillante
    r(3.5, 17.5 + baseY, 17, 7, H.CONTORNO);
    r(4, 18 + baseY, 16, 6.5, f.camisa);
    r(4, 20.5 + baseY, 16, 1, '#a81c28');
    r(4, 22.8 + baseY, 16, 1, '#a81c28');
    r(11.3, 18 + baseY, 1.4, 6.5, '#ffd670');

    // Rostro
    r(6.8, 6.5 + baseY, 10.4, 10, H.CONTORNO);
    r(7.3, 7 + baseY, 9.4, 9, f.piel);
    r(7.3, 7 + baseY, 1.2, 9, f.pielSombra);
    r(15.5, 7 + baseY, 1.2, 9, f.pielSombra);
    r(7, 6.5 + baseY, 10, 1.8, f.pelo);
    r(8.5, 7.8 + baseY, 2, 1, f.pelo);
    r(13, 7.8 + baseY, 2, 1, f.pelo);

    dibujarExpresionRetrato(ctx, Math.round((10.8 + baseY) * P), Math.round((14 + baseY) * P), emocion, hablando, tiempo, f.pelo, false);
  }

  // --- 3. LUIS: músico callejero de Torino — pelo negro ondulado voluminoso + lentes cuadrados + guitarra + micro + ampli ---
  function dibujarCuerpoLuis(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const pose = (opts && opts.pose) || 'guitarra';
    const tocando = pose === 'guitarra' || pose === 'acorde_portal';
    const portalPower = pose === 'acorde_portal';
    const rebote = portalPower
      ? Math.sin(tiempo * 28) * 0.55
      : (tocando ? Math.sin(tiempo * 6) * 0.35 : Math.sin(tiempo * 2.8) * 0.2);

    ctx.save();
    ctx.translate(Math.round(x), Math.round(sueloY));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);
    const ox = -6 * H.U;
    const oy = -f.altura * H.U + Math.round(rebote * H.U);
    const baseSuelo = 0;

    // Amplificador callejero detrás de Luis
    if (tocando) {
      const vibAmp = portalPower ? Math.round(Math.sin(tiempo * 55) * 1.4) : 0;
      ctx.fillStyle = H.CONTORNO;
      ctx.fillRect(ox - 12 + vibAmp, baseSuelo - 15, 13, 14);
      ctx.fillStyle = '#1f232e';
      ctx.fillRect(ox - 11 + vibAmp, baseSuelo - 14, 11, 12);
      ctx.fillStyle = portalPower ? '#6e52a8' : '#3c4354';
      ctx.fillRect(ox - 10 + vibAmp, baseSuelo - 12, 9, 8);
      ctx.fillStyle = portalPower ? '#ffd670' : '#5ce1b8';
      ctx.fillRect(ox - 10 + vibAmp, baseSuelo - 13, 2, 1);
      // Estuche rígido de guitarra abierto en el suelo
      ctx.fillStyle = H.CONTORNO;
      ctx.fillRect(ox + 20, baseSuelo - 6, 16, 6);
      ctx.fillStyle = '#241e29';
      ctx.fillRect(ox + 21, baseSuelo - 5, 14, 4);
      ctx.fillStyle = '#5c2630';
      ctx.fillRect(ox + 22, baseSuelo - 4, 12, 2);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(ox + 26, baseSuelo - 3, 2, 1);
      ctx.fillRect(ox + 30, baseSuelo - 3, 2, 1);
    }

    // Piernas (pantalón marrón tabaco + medias blancas + zapatos de cuero vino)
    H.bloque(ctx, ox, oy, 3, 16, 3, 4.3, f.pantalon);
    H.bloque(ctx, ox, oy, 6, 16, 3, 4.3, f.pantalon);
    H.rect(ctx, ox, oy, 3, 16, 1, 4.3, '#523b28');
    H.rect(ctx, ox, oy, 3.2, 20.3, 2.5, 0.9, '#eef2f7');
    H.rect(ctx, ox, oy, 6.2, 20.3, 2.5, 0.9, '#eef2f7');
    H.bloque(ctx, ox, oy, 3, 21.2, 3, 1.8, f.zapatos);
    H.bloque(ctx, ox, oy, 6, 21.2, 4, 1.8, f.zapatos);

    // Camiseta gris carbón/oscura
    H.bloque(ctx, ox, oy, 2, 9, 8, 7, f.camisa);
    H.rect(ctx, ox, oy, 2, 9, 2, 7, f.camisaSombra);

    // Guitarra acústica + micrófono de pie
    if (tocando) {
      H.rect(ctx, ox, oy, 3, 9, 1.2, 4, '#5e3b24');
      H.bloque(ctx, ox, oy, 2.2, 11.8, 5.4, 4.8, '#d49655');
      H.rect(ctx, ox, oy, 2.2, 14.8, 5.4, 1.8, '#b3753b');
      H.rect(ctx, ox, oy, 4.1, 13.0, 2.0, 2.0, '#361e10');
      H.px(ctx, ox, oy, 11, 29, 3, 3, '#6e2c1f');
      H.bloque(ctx, ox, oy, 7.6, 11.0, 6.0, 1.3, '#593319');
      H.px(ctx, ox, oy, 17, 23, 1, 2, '#d9c6a3');
      H.px(ctx, ox, oy, 21, 23, 1, 2, '#d9c6a3');
      H.rect(ctx, ox, oy, 13.6, 10.5, 1.8, 2.2, '#3d2212');
      const rasgueo = Math.sin(tiempo * (portalPower ? 32 : 13)) > 0 ? 0 : 1;
      H.rect(ctx, ox, oy, 4.7, 12.1 + rasgueo * 0.8, 2, 2, f.piel);
      H.rect(ctx, ox, oy, 10.5, 11.4, 2, 1.5, f.piel);

      ctx.fillStyle = '#141720';
      ctx.fillRect(ox + 22, baseSuelo - 34, 2, 34);
      ctx.fillRect(ox + 19, baseSuelo - 2, 8, 2);
      ctx.fillRect(ox + 18, baseSuelo - 35, 6, 2);
      ctx.fillStyle = '#a8b2c7';
      ctx.fillRect(ox + 16, baseSuelo - 36, 3, 3);

      const ny = Math.round((tiempo * (portalPower ? 26 : 14)) % 14);
      H.px(ctx, ox, oy, 24, 3 - ny, 2, 2, portalPower ? '#c97bff' : '#ffd670');
      H.px(ctx, ox, oy, 26, 0 - ny, 1, 4, portalPower ? '#ffd670' : '#ffd670');
    } else {
      H.bloque(ctx, ox, oy, 1, 10, 2, 5, f.camisaSombra);
      H.bloque(ctx, ox, oy, 9, 10, 2, 5, f.camisa);
      H.rect(ctx, ox, oy, 9, 14, 2, 2, f.piel);
    }

    // Cabeza trigueña + lentes cuadrados negros
    H.bloque(ctx, ox, oy, 3, 2, 6, 7, f.piel);
    H.rect(ctx, ox, oy, 3, 2, 1, 7, f.pielSombra);
    H.rect(ctx, ox, oy, 5.0, 4.3, 4.4, 1.9, '#0e1017');
    H.px(ctx, ox, oy, 12, 9, 2, 1, 'rgba(255,255,255,0.45)');

    // Cabello negro ondulado voluminoso
    H.bloque(ctx, ox, oy, 1.5, 0.5, 8.2, 2.7, f.pelo);
    H.bloque(ctx, ox, oy, 2.5, -0.6, 6.4, 1.8, f.pelo);
    H.bloque(ctx, ox, oy, 1.2, 2.5, 2.8, 4.5, f.pelo);
    H.rect(ctx, ox, oy, 8.2, 2.2, 1.3, 2.0, f.pelo);
    H.px(ctx, ox, oy, 6, 1, 4, 1, f.peloLuz);
    H.px(ctx, ox, oy, 4, 7, 2, 3, f.peloLuz);

    ctx.restore();
    if (opts && opts.indicador) {
      H.dibujarIndicadorNpc(ctx, x, sueloY - f.altura * H.U - 18, opts.indicador, tiempo);
    }
  }

  function dibujarRetratoLuis(ctx, f, opts, H) {
    const emocion = (opts && opts.emocion) || 'normal';
    const hablando = Boolean(opts && opts.hablando);
    const tiempo = (opts && opts.tiempo) || 0;
    const bob = hablando ? (Math.floor(tiempo * 12) % 2 === 0 ? 0 : 0.5) : Math.sin(tiempo * 2.5) * 0.25;
    const P = 2;
    const r = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };

    dibujarBaseRetrato(ctx, f.fondoRetrato);

    r(4.0, 3.8 + bob, 16.0, 10.5, H.CONTORNO);
    r(4.5, 4.2 + bob, 15.0, 9.6, f.pelo);
    r(3.6, 6.8 + bob, 2.4, 6.2, f.pelo);
    r(18.0, 6.8 + bob, 2.4, 6.2, f.pelo);

    r(4, 17.5 + bob, 16, 7, H.CONTORNO);
    r(4.5, 18 + bob, 15, 6.5, f.camisa);
    r(7, 18 + bob, 2.2, 6.5, '#7a4b2b');
    r(7.5, 20.5 + bob, 1.2, 1, '#d9b56a');

    r(10, 15.5 + bob, 4, 3, f.pielSombra);
    r(10.5, 16 + bob, 3, 2.2, f.piel);
    r(6.6, 5.6 + bob, 10.8, 10.8, H.CONTORNO);
    r(7.1, 6.1 + bob, 9.8, 9.8, f.piel);
    r(7.1, 6.1 + bob, 1.4, 9.8, f.pielSombra);
    r(15.5, 6.1 + bob, 1.4, 9.8, f.pielSombra);

    r(5.2, 2.2 + bob, 13.6, 4.6, H.CONTORNO);
    r(5.7, 2.7 + bob, 12.6, 4.0, f.pelo);
    r(6.8, 1.6 + bob, 4.8, 1.8, f.pelo);
    r(12.2, 1.5 + bob, 5.0, 1.9, f.pelo);
    r(5.2, 6.2 + bob, 2.2, 4.2, f.pelo);
    r(16.6, 6.2 + bob, 2.2, 4.2, f.pelo);
    r(7.8, 3.2 + bob, 3.4, 1, f.peloLuz);
    r(13.2, 3.0 + bob, 3.0, 1, f.peloLuz);
    r(4.5, 8.2 + bob, 1.2, 3.2, f.peloLuz);
    r(18.3, 8.2 + bob, 1.2, 3.2, f.peloLuz);

    dibujarExpresionRetrato(ctx, Math.round((10 + bob) * P), Math.round((13.5 + bob) * P), emocion, hablando, tiempo, f.pelo, 'negro');
  }

  // --- 4. DANI (5-6 años, el más pequeño, altura 15): casco blanco + rodilleras + MONOPATÍN freestyle negro/dorado ---
  function dibujarCuerpoDani(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const pose = (opts && opts.pose) || 'monopatin';
    const rodando = pose === 'monopatin' || pose === 'patinando' || pose === 'caminando';
    const ondaSalto = rodando ? Math.sin(tiempo * 4.4) : 0;
    const salto = ondaSalto > 0.72 ? (ondaSalto - 0.72) * 18 : 0;
    const rebote = pose === 'feliz'
      ? Math.abs(Math.sin(tiempo * 9)) * -1.3
      : (rodando ? Math.sin(tiempo * 8) * 0.22 - salto * 0.45 : Math.sin(tiempo * 3.2) * 0.2);

    ctx.save();
    ctx.translate(Math.round(x), Math.round(sueloY));

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(1, 0, Math.max(5.5, 9.5 - salto * 0.35), 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);
    const ox = -6 * H.U;
    const oy = -f.altura * H.U + Math.round(rebote * H.U);

    // --- MONOPATÍN FREESTYLE (negro y dorado, a escala de Dani 5-6 años) ---
    H.bloque(ctx, ox, oy, 2.2, 13.4, 1.8, 1.6, '#141720');
    H.px(ctx, ox, oy, 5, 28, 2, 2, '#ffd644');
    H.bloque(ctx, ox, oy, 8.8, 13.4, 1.8, 1.6, '#141720');
    H.px(ctx, ox, oy, 18, 28, 2, 2, '#ffd644');

    // Tabla (deck) dorada metálica
    H.bloque(ctx, ox, oy, 2.4, 12.6, 8.0, 1.0, '#d9a429');
    H.px(ctx, ox, oy, 5, 26, 14, 1, '#ffe27a');

    // Horquilla dorada + barra vertical negra + manubrio en T
    H.rect(ctx, ox, oy, 9.0, 11.1, 1.1, 1.8, '#e6b333');
    H.bloque(ctx, ox, oy, 8.7, 6.7, 1.0, 4.8, '#161a24');
    H.px(ctx, ox, oy, 17, 16, 2, 1, '#5ce1b8');
    H.px(ctx, ox, oy, 17, 19, 2, 1, '#ffd644');
    H.bloque(ctx, ox, oy, 7.6, 6.3, 3.0, 0.9, '#10121a');

    // --- CUERPO PEQUEÑITO DE DANI ---
    const empuje = (rodando && salto === 0 && Math.sin(tiempo * 7) > 0.55) ? -0.8 : 0;
    H.bloque(ctx, ox, oy, 3.2 + empuje, 9.4, 2.4, 2.3, f.pantalon);
    H.bloque(ctx, ox, oy, 5.9, 9.4, 2.4, 2.3, f.pantalon);
    // Rodilleras negras skater
    H.rect(ctx, ox, oy, 3.2 + empuje, 10.1, 2.4, 1.2, '#11141c');
    H.rect(ctx, ox, oy, 5.9, 10.1, 2.4, 1.2, '#11141c');
    H.px(ctx, ox, oy, 8 + empuje * 2, 21, 2, 1, '#dfe6f2');
    H.px(ctx, ox, oy, 13, 21, 2, 1, '#dfe6f2');
    // Tenis skate
    H.bloque(ctx, ox, oy, 3.0 + empuje, 11.5, 2.8, 1.1, '#181b24');
    H.bloque(ctx, ox, oy, 5.7, 11.5, 2.8, 1.1, '#181b24');
    H.px(ctx, ox, oy, 6 + empuje * 2, 24, 5, 1, '#f0f4fa');
    H.px(ctx, ox, oy, 12, 24, 5, 1, '#f0f4fa');

    // Camiseta negra skater con gráfico
    H.bloque(ctx, ox, oy, 2.6, 5.2, 6.6, 4.3, f.camisa);
    H.rect(ctx, ox, oy, 2.6, 5.2, 1.6, 4.3, f.camisaSombra);
    H.px(ctx, ox, oy, 10, 12, 4, 3, '#e6ebf5');
    H.px(ctx, ox, oy, 11, 13, 2, 2, '#ffd644');

    // Brazos
    if (opts && opts.llevaRegalo) {
      H.bloque(ctx, ox, oy, 8.0, 5.9, 2.0, 1.8, f.camisa);
      H.dibujarRegaloEnManos(ctx, ox + 9.0 * H.U, oy + 3.8 * H.U);
    } else if (pose === 'feliz') {
      H.bloque(ctx, ox, oy, 1.6, 3.4, 1.8, 2.4, f.camisa);
      H.bloque(ctx, ox, oy, 8.2, 5.0, 2.0, 2.2, f.camisa);
      H.rect(ctx, ox, oy, 8.4, 6.2, 1.3, 1.0, f.piel);
    } else {
      H.bloque(ctx, ox, oy, 2.0, 6.0, 1.6, 2.4, f.camisaSombra);
      H.bloque(ctx, ox, oy, 7.2, 5.9, 2.2, 1.6, f.camisa);
      H.rect(ctx, ox, oy, 8.3, 6.2, 1.3, 1.1, f.piel);
    }

    // Cabello castaño ondulado asomando debajo del casco
    H.bloque(ctx, ox, oy, 2.0, 2.2, 2.2, 3.0, f.pelo);
    H.px(ctx, ox, oy, 5, 6, 2, 3, f.peloLuz);

    // Cabeza + ojos expresivos
    H.bloque(ctx, ox, oy, 3.4, 1.2, 5.2, 4.2, f.piel);
    H.rect(ctx, ox, oy, 3.4, 1.2, 0.9, 4.2, f.pielSombra);
    H.rect(ctx, ox, oy, 5.8, 2.8, 0.9, 1.0, '#1a1a22');
    H.rect(ctx, ox, oy, 7.5, 2.8, 0.9, 1.0, '#1a1a22');
    H.px(ctx, ox, oy, 13, 9, 3, 1, '#7a3438');
    H.px(ctx, ox, oy, 9, 8, 1, 3, '#181c26');

    // Casco de skate blanco con stickers de colores
    H.bloque(ctx, ox, oy, 2.4, -0.9, 7.2, 2.9, '#e6ecf5');
    H.rect(ctx, ox, oy, 2.4, 1.0, 7.2, 1.0, '#bcc6d8');
    H.px(ctx, ox, oy, 6, 0, 2, 2, '#4aa8ff');
    H.px(ctx, ox, oy, 11, -1, 2, 2, '#ffd644');
    H.px(ctx, ox, oy, 15, 0, 2, 2, '#ff5964');

    ctx.restore();
    if (opts && opts.indicador) {
      H.dibujarIndicadorNpc(ctx, x, sueloY - f.altura * H.U - 18, opts.indicador, tiempo);
    }
  }

  function dibujarRetratoDani(ctx, f, opts, H) {
    const emocion = (opts && opts.emocion) || 'normal';
    const hablando = Boolean(opts && opts.hablando);
    const tiempo = (opts && opts.tiempo) || 0;
    const bob = hablando ? (Math.floor(tiempo * 12) % 2 === 0 ? 0 : 0.5) : Math.sin(tiempo * 2.5) * 0.25;
    const baseY = 1.4 + bob;
    const P = 2;
    const r = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };

    dibujarBaseRetrato(ctx, f.fondoRetrato);

    r(4.0, 7.2 + baseY, 16.0, 9.6, H.CONTORNO);
    r(4.5, 7.7 + baseY, 15.0, 8.8, f.pelo);
    r(3.7, 10.5 + baseY, 2.0, 4.5, f.pelo);
    r(18.3, 10.5 + baseY, 2.0, 4.5, f.pelo);
    r(5.0, 10 + baseY, 1.2, 4.5, f.peloLuz);
    r(17.8, 10 + baseY, 1.2, 4.5, f.peloLuz);

    r(4, 17.6 + baseY, 16, 7, H.CONTORNO);
    r(4.5, 18.1 + baseY, 15, 6.4, f.camisa);
    r(9.5, 19.8 + baseY, 5, 3.2, '#e6ebf5');
    r(10.5, 20.6 + baseY, 3, 1.6, '#ffd644');

    r(10, 15.8 + baseY, 4, 2.8, f.pielSombra);
    r(10.5, 16.2 + baseY, 3, 2.2, f.piel);
    r(6.5, 6.8 + baseY, 11, 9.8, H.CONTORNO);
    r(7.0, 7.3 + baseY, 10, 8.8, f.piel);
    r(7.0, 7.3 + baseY, 1.3, 8.8, f.pielSombra);
    r(15.7, 7.3 + baseY, 1.3, 8.8, f.pielSombra);

    r(6.8, 6.6 + baseY, 10.4, 1.5, f.pelo);
    r(7.2, 7.8 + baseY, 1.6, 1.2, f.pelo);
    r(15.2, 7.8 + baseY, 1.6, 1.2, f.pelo);

    r(7.2, 13.6 + baseY, 0.9, 2.8, '#1a1e29');
    r(15.9, 13.6 + baseY, 0.9, 2.8, '#1a1e29');

    r(4.2, 1.4 + baseY, 15.6, 6.4, H.CONTORNO);
    r(4.7, 1.9 + baseY, 14.6, 5.4, '#e6ecf5');
    r(6.2, 0.8 + baseY, 11.6, 1.8, H.CONTORNO);
    r(6.7, 1.2 + baseY, 10.6, 1.6, '#f2f6fc');
    r(4.7, 5.9 + baseY, 14.6, 1.4, '#b8c3d6');
    r(6.2, 3.0 + baseY, 2.2, 1.8, '#4aa8ff');
    r(10.8, 2.3 + baseY, 2.4, 1.7, '#ffd644');
    r(15.4, 3.1 + baseY, 2.2, 1.8, '#ff5964');
    r(8.8, 4.4 + baseY, 1.4, 0.9, '#3bd16f');
    r(13.6, 4.4 + baseY, 1.3, 0.9, '#1c2333');

    dibujarExpresionRetrato(ctx, Math.round((10.5 + baseY) * P), Math.round((13.6 + baseY) * P), emocion, hablando, tiempo, f.pelo, false);
  }

  // --- 5. FABIANA (Faby): cabello castaño claro recogido con mechones + aros + cárdigan rosa palo ---
  function dibujarCuerpoFaby(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const pose = (opts && opts.pose) || 'normal';
    const paso = pose === 'caminando' ? Math.sin(tiempo * 14) : 0;
    const rebote = pose === 'feliz' || pose === 'enojado'
      ? Math.abs(Math.sin(tiempo * 9)) * -1.3
      : Math.sin(tiempo * 2.8) * 0.22;

    ctx.save();
    ctx.translate(Math.round(x), Math.round(sueloY));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);
    const ox = -6 * H.U;
    const oy = -f.altura * H.U + Math.round(rebote * H.U);

    H.bloque(ctx, ox, oy, 0.2, 2.2, 3.5, 4.5, f.pelo);

    H.bloque(ctx, ox, oy, 3, 16 + paso * 0.4, 3, 5, f.pantalon);
    H.bloque(ctx, ox, oy, 6, 16 - paso * 0.4, 3, 5, f.pantalon);
    H.bloque(ctx, ox, oy, 3, 21 + paso * 0.4, 3, 2, f.zapatos);
    H.bloque(ctx, ox, oy, 6, 21 - paso * 0.4, 4, 2, f.zapatos);

    H.bloque(ctx, ox, oy, 2, 9, 8, 7, f.camisa);
    H.rect(ctx, ox, oy, 2, 9, 2, 7, f.camisaSombra);
    H.rect(ctx, ox, oy, 4.5, 9, 3, 7, '#e8b0be');
    H.px(ctx, ox, oy, 8, 22, 1, 10, '#b87687');
    H.px(ctx, ox, oy, 15, 22, 1, 10, '#b87687');

    if (pose === 'enojado') {
      const ag = Math.sin(tiempo * 18) > 0 ? -2 : 0;
      H.bloque(ctx, ox, oy, 1, 9, 2, 4, f.camisaSombra);
      H.bloque(ctx, ox, oy, 9, 7 + ag, 2, 4, f.camisa);
      H.rect(ctx, ox, oy, 9, 5.5 + ag, 2, 1.5, f.piel);
    } else if (pose === 'feliz' || pose === 'sorprendido') {
      H.bloque(ctx, ox, oy, 1, 7, 2, 4, f.camisaSombra);
      H.bloque(ctx, ox, oy, 9, 7, 2, 4, f.camisa);
      H.rect(ctx, ox, oy, 1, 6, 2, 1, f.piel);
      H.rect(ctx, ox, oy, 9, 6, 2, 1, f.piel);
    } else {
      H.bloque(ctx, ox, oy, 1, 10, 2, 5, f.camisaSombra);
      H.bloque(ctx, ox, oy, 9, 10, 2, 5, f.camisa);
      H.rect(ctx, ox, oy, 9, 14, 2, 2, f.piel);
    }

    H.bloque(ctx, ox, oy, 3, 2, 6, 7, f.piel);
    H.rect(ctx, ox, oy, 3, 2, 1, 7, f.pielSombra);
    H.rect(ctx, ox, oy, 6, 5, 1, 1, '#1a1a22');
    H.rect(ctx, ox, oy, 8, 5, 1, 1, '#1a1a22');

    H.bloque(ctx, ox, oy, 2, 1, 7, 2, f.pelo);
    H.rect(ctx, ox, oy, 2, 3, 1.5, 3, f.pelo);
    H.rect(ctx, ox, oy, 8.2, 3, 1.2, 4.5, f.pelo);
    H.px(ctx, ox, oy, 7, 2, 4, 1, f.peloLuz);
    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(ox + 4.3 * H.U, oy + 7.2 * H.U, 2.3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
    if (opts && opts.indicador) {
      H.dibujarIndicadorNpc(ctx, x, sueloY - f.altura * H.U - 16, opts.indicador, tiempo);
    }
  }

  function dibujarRetratoFaby(ctx, f, opts, H) {
    const emocion = (opts && opts.emocion) || 'normal';
    const hablando = Boolean(opts && opts.hablando);
    const tiempo = (opts && opts.tiempo) || 0;
    const bob = hablando ? (Math.floor(tiempo * 12) % 2 === 0 ? 0 : 0.5) : Math.sin(tiempo * 2.5) * 0.25;
    const P = 2;
    const r = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };

    dibujarBaseRetrato(ctx, f.fondoRetrato);

    r(7, 2 + bob, 10, 4.5, H.CONTORNO);
    r(7.5, 2.5 + bob, 9, 4, f.pelo);

    r(4, 17.5 + bob, 16, 7, H.CONTORNO);
    r(4.5, 18 + bob, 15, 6.5, f.camisa);
    r(9.5, 18 + bob, 5, 6.5, '#e8b0be');
    r(9, 18 + bob, 0.8, 6.5, '#b87687');
    r(14.2, 18 + bob, 0.8, 6.5, '#b87687');

    r(10, 15.5 + bob, 4, 3, f.pielSombra);
    r(10.5, 16 + bob, 3, 2.2, f.piel);
    r(6.5, 5.5 + bob, 11, 11, H.CONTORNO);
    r(7, 6 + bob, 10, 10, f.piel);
    r(7, 6 + bob, 1.5, 10, f.pielSombra);
    r(15.5, 6 + bob, 1.5, 10, f.pielSombra);

    r(6, 4.8 + bob, 12, 2.8, f.pelo);
    r(6.3, 7 + bob, 1.6, 6.5, f.pelo);
    r(16.1, 7 + bob, 1.6, 6.5, f.pelo);
    r(8.5, 5.4 + bob, 5, 1, f.peloLuz);

    ctx.strokeStyle = '#ffd670';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(12, Math.round((13 + bob) * P), 3.1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(36, Math.round((13 + bob) * P), 3.1, 0, Math.PI * 2);
    ctx.stroke();

    dibujarExpresionRetrato(ctx, Math.round((10 + bob) * P), Math.round((13.5 + bob) * P), emocion, hablando, tiempo, f.pelo, false);
  }

  // --- 6. CARTERISTA (ladrón callejero de Torino) ---
  function dibujarCuerpoCarterista(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const paso = Math.sin(tiempo * 18);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(sueloY));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);
    const ox = -6 * H.U;
    const oy = -f.altura * H.U + Math.round(Math.abs(paso) * -2);

    H.bloque(ctx, ox, oy, 3, 16 + paso * 1.2, 3, 5, '#1c202e');
    H.bloque(ctx, ox, oy, 6, 16 - paso * 1.2, 3, 5, '#1c202e');
    H.bloque(ctx, ox, oy, 3, 21 + paso * 1.2, 3, 2, '#10121a');
    H.bloque(ctx, ox, oy, 6, 21 - paso * 1.2, 3.5, 2, '#10121a');

    H.bloque(ctx, ox, oy, 2, 9, 8, 7, '#262b3d');
    H.rect(ctx, ox, oy, 2, 11, 8, 1, '#404863');
    H.rect(ctx, ox, oy, 2, 14, 8, 1, '#404863');

    if (opts && opts.llevaRegalo) {
      H.dibujarRegaloEnManos(ctx, ox + 9 * H.U, oy + 9 * H.U);
    }

    H.bloque(ctx, ox, oy, 3, 2, 6, 7, '#eabca0');
    H.bloque(ctx, ox, oy, 2.5, 0.8, 7, 2.6, '#141620');
    H.rect(ctx, ox, oy, 3, 4.3, 6, 1.8, '#141620');
    H.px(ctx, ox, oy, 12, 10, 2, 2, '#ffffff');
    H.px(ctx, ox, oy, 16, 10, 2, 2, '#ffffff');

    ctx.restore();
  }

  function dibujarRetratoCarterista(ctx, f, opts, H) {
    dibujarBaseRetrato(ctx, '#291a2e');
    const P = 2;
    const r = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x * P), Math.round(y * P), Math.round(w * P), Math.round(h * P));
    };
    r(4, 18, 16, 6.5, '#262b3d');
    r(4, 20, 16, 1.2, '#404863');
    r(6.5, 5.5, 11, 11, H.CONTORNO);
    r(7, 6, 10, 10, '#eabca0');
    r(6, 3, 12, 4.5, '#141620');
    r(7, 9.2, 10, 2.8, '#141620');
    r(8.5, 10, 2, 1.4, '#ffffff');
    r(13.5, 10, 2, 1.4, '#ffffff');
    r(10, 14, 4, 1.2, '#6b1d28');
  }

  // --- REGISTRO DE FICHAS DE TORINO ---
  Sprites.registrarFichas({
    faby: {
      altura: 22,
      fondoRetrato: '#422238',
      piel: '#f3c7ad',
      pielSombra: '#d4a185',
      pielLuz: '#ffe2d1',
      pelo: '#8a6244',
      peloLuz: '#b08460',
      camisa: '#d998a8',
      camisaSombra: '#ba7889',
      pantalon: '#2a364d',
      zapatos: '#1c1d26',
      dibujarCuerpo: dibujarCuerpoFaby,
      dibujarRetrato: dibujarRetratoFaby
    },
    fabrizio: {
      altura: 20,
      fondoRetrato: '#3d1e2b',
      piel: '#f4cab2',
      pielSombra: '#d4a58a',
      pielLuz: '#ffe5d6',
      pelo: '#2e1d16',
      peloLuz: '#54382b',
      camisa: '#d92938',
      camisaSombra: '#ad1b28',
      pantalon: '#365b8c',
      zapatos: '#1c1d24',
      dibujarCuerpo: dibujarCuerpoFabrizio,
      dibujarRetrato: dibujarRetratoFabrizio
    },
    soly: {
      altura: 22,
      fondoRetrato: '#233457',
      piel: '#f4cab2',
      pielSombra: '#d6a388',
      pielLuz: '#ffe5d6',
      pelo: '#3b2720',
      peloLuz: '#634438',
      camisa: '#f0ece4',
      camisaSombra: '#d1c9ba',
      pantalon: '#4a7fb5',
      zapatos: '#cbb89d',
      dibujarCuerpo: dibujarCuerpoSoly,
      dibujarRetrato: dibujarRetratoSoly
    },
    luis: {
      altura: 23,
      fondoRetrato: '#29243d',
      piel: '#d69e7a',
      pielSombra: '#b57c5a',
      pielLuz: '#ebb898',
      pelo: '#16151c',
      peloLuz: '#383447',
      camisa: '#2a2b33',
      camisaSombra: '#1a1b22',
      pantalon: '#6e5038',
      zapatos: '#4f1f26',
      dibujarCuerpo: dibujarCuerpoLuis,
      dibujarRetrato: dibujarRetratoLuis
    },
    dani: {
      altura: 15,
      fondoRetrato: '#1c3547',
      piel: '#e4b391',
      pielSombra: '#c49270',
      pielLuz: '#f5ccb0',
      pelo: '#2a1d18',
      peloLuz: '#4f382f',
      camisa: '#1e222e',
      camisaSombra: '#12151f',
      pantalon: '#232836',
      zapatos: '#181b24',
      dibujarCuerpo: dibujarCuerpoDani,
      dibujarRetrato: dibujarRetratoDani
    },
    carterista: {
      altura: 22,
      fondoRetrato: '#291a2e',
      dibujarCuerpo: dibujarCuerpoCarterista,
      dibujarRetrato: dibujarRetratoCarterista
    }
  });

  // --- DIÁLOGOS DE TORINO ---
  Historia.registrarDialogos({
    torino_familia: [
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        texto: '¡Epa, primas y amigas! Llegué sano y salvo a Torino gracias al mapa de Camila.'
      },
      {
        quien: 'Fabiana',
        retrato: 'faby',
        voz: 'faby',
        emocion: 'risa',
        poseNpc: 'feliz',
        texto: '¡Javi! ¡Por fin llegaste! A ver esa caja... si cruzaste el charco para traerme algo, te perdono todo.'
      },
      {
        quien: 'Soliana',
        retrato: 'soly',
        voz: 'soly',
        emocion: 'normal',
        texto: '¡Hola Javi! ¿Y esa caja sobrevivió al viaje sin aplastarse? Porque tiene cara de haber pasado por tres aeropuertos.'
      },
      {
        quien: 'Luis',
        retrato: 'luis',
        voz: 'luis',
        emocion: 'feliz',
        efecto: { sonido: 'guitarra_acorde' },
        texto: '¡Qué más, Javi! Pasa adelante, que justo estaba afinando esto.'
      },
      {
        quien: 'Fabrizio',
        retrato: 'fabrizio',
        voz: 'fabrizio',
        emocion: 'nervioso',
        texto: 'Ciao, cugino Javi... qué gusto verte por aquí. Atravesar medio planeta persiguiendo una caja sin destinatario es, cuanto menos, una hazaña pintoresca.'
      },
      {
        quien: 'Dani',
        retrato: 'dani',
        voz: 'dani',
        emocion: 'feliz',
        texto: '¡Hola, primo Javi! Qué alegría que viniste, te estábamos esperando.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'serio',
        texto: 'Oye, Faby, ven acá un momento... acércate que esto es en secreto, no digas nada. Mira lo que conseguí en el camino...'
      },
      {
        quien: 'Fabiana',
        retrato: 'faby',
        voz: 'faby',
        emocion: 'normal',
        cinematicaAntes: 'faby_se_acerca',
        texto: '¿En serio? ¿Por qué tanto misterio? A ver, ¿qué tienes ahí?'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'serio',
        cinematicaAntes: 'broma_dedo_hurgar',
        texto: 'Espera que lo tengo bien guardado aquí en el bolsillo... ya casi lo agarro...',
        opciones: [
          {
            texto: '1. Mostrar qué hay en el bolsillo.',
            efecto: { sonido: 'opcion' },
            siguiente: [
              {
                quien: 'Fabiana',
                retrato: 'faby',
                voz: 'faby',
                emocion: 'enojado',
                poseNpc: 'enojado',
                cinematicaAntes: 'broma_dedo_closeup',
                texto: 'Otra vez tú con esos chistes... Madura vale.'
              },
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'risa',
                poseJavi: 'feliz',
                texto: 'Jajaja, ¡siempre caes, Faby!'
              },
              {
                quien: 'Soliana',
                retrato: 'soly',
                voz: 'soly',
                emocion: 'risa',
                efecto: {
                  extrasEscena: { mostrarDedoFaby: false },
                  musica: 'torino'
                },
                texto: 'Jajaja, te vio la cara desde que diste el primer paso, nojombre.'
              }
            ]
          },
          {
            texto: '2. No dar nada a Fabiana.',
            efecto: {
              extrasEscena: { mostrarHurgandoBolsillo: false },
              musica: 'torino',
              sonido: 'opcion'
            },
            siguiente: [
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'risa',
                poseJavi: 'feliz',
                texto: 'Mmm... mejor no te muestro nada. Después te pones brava.'
              },
              {
                quien: 'Fabiana',
                retrato: 'faby',
                voz: 'faby',
                emocion: 'enojado',
                poseNpc: 'enojado',
                texto: '¿En serio me hiciste acercarme con tanto misterio para no darme nada? Qué fastidio contigo, de pana...'
              },
              {
                quien: 'Soliana',
                retrato: 'soly',
                voz: 'soly',
                emocion: 'risa',
                texto: 'Jajaja, mejor ni preguntes qué tenía ahí, Faby. Ya tú sabes cómo es él.'
              }
            ]
          }
        ]
      },
      {
        quien: 'Fabiana',
        retrato: 'faby',
        voz: 'faby',
        emocion: 'risa',
        texto: 'Bueno ya, dame acá esa caja un segundo a ver si tiene alguna pista.'
      },
      {
        quien: 'Carterista',
        retrato: 'carterista',
        voz: 'carterista',
        emocion: 'risa',
        cinematicaAntes: 'robo_carterista',
        texto: '¡Grazie mille, amigo! ¡Buon Natale!'
      },
      {
        quien: 'Soliana y Fabiana',
        retrato: 'soly',
        voz: 'soly',
        emocion: 'sorprendido',
        poseNpc: 'sorprendido',
        traduccion: 'Traducción: "¡Atención! ¡Atención, carteristas!"',
        texto: '¡Attenzione! ¡Attenzione borseggiatrici!'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'sorprendido',
        poseJavi: 'sorprendido',
        texto: '¡Mi regalo! ¡Oye, devuélveme esa caja! ¡Otra vez no!'
      },
      {
        quien: 'Dani',
        retrato: 'dani',
        voz: 'dani',
        emocion: 'serio',
        noMarcarHablado: true,
        efecto: { alCerrar: 'minijuego_carterista' },
        texto: 'Tranquilo primo, yo me encargo.'
      }
    ],

    torino_post_persecucion: [
      {
        quien: 'Dani',
        retrato: 'dani',
        voz: 'dani',
        emocion: 'feliz',
        poseNpc: 'feliz',
        texto: '¡Toma, primo Javi! Aquí está tu regalo, no dejé que se lo llevara.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        efecto: { llevaRegalo: true },
        texto: '¡Gracias, Dani! Me salvaste la Navidad.'
      },
      {
        quien: 'Luis',
        retrato: 'luis',
        voz: 'luis',
        emocion: 'feliz',
        efecto: { sonido: 'guitarra_acorde' },
        texto: '¡Así se hace, campeón!'
      },
      {
        quien: 'Fabrizio',
        retrato: 'fabrizio',
        voz: 'fabrizio',
        emocion: 'feliz',
        texto: 'Impecabile, Dani. Una manovra degna de una película de acción.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'sorprendido',
        poseJavi: 'sorprendido',
        cinematicaAntes: 'pasa_ferrari',
        texto: '¡EPA!',
        opciones: [
          {
            texto: '📸 Tomar foto y enviar a Carlitos',
            efecto: {
              sonido: 'camara_foto',
              extrasEscena: { mostrarFotoFerrari: true },
              flag: 'foto_ferrari_enviada'
            },
            siguiente: [
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'risa',
                poseJavi: 'feliz',
                texto: '¡Listo! Enviada. Tenía razón Carlitos, este aparato no falla.'
              },
              {
                quien: 'Fabiana',
                retrato: 'faby',
                voz: 'faby',
                emocion: 'risa',
                efecto: { extrasEscena: { mostrarFotoFerrari: false } },
                texto: 'Solo tú te pones a mandar fotos con un teléfono de foami después de que casi te roban.'
              }
            ]
          }
        ]
      },
      {
        quien: 'Soliana',
        retrato: 'soly',
        voz: 'soly',
        emocion: 'sorprendido',
        efecto: { sonido: 'pista', flag: 'pista_quito' },
        texto: 'Mira Javi, espera un segundo. Con el forcejeo se despegó la esquina manchada de la etiqueta... Dice: "Mitad del Mundo".'
      },
      {
        quien: 'Fabiana',
        retrato: 'faby',
        voz: 'faby',
        emocion: 'feliz',
        texto: '¡Mitad del Mundo! ¡Eso es Quito! ¡El regalo es para Angelo o para Pao!'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'nervioso',
        poseJavi: 'nervioso',
        texto: 'No puede ser... ya no me da la espalda para otro vuelo.'
      },
      {
        quien: 'Luis',
        retrato: 'luis',
        voz: 'luis',
        emocion: 'feliz',
        texto: '¿Quién habló de avión? Hazte un pasito para atrás.'
      },
      {
        quien: 'Luis',
        retrato: 'luis',
        voz: 'luis',
        emocion: 'feliz',
        cinematicaAntes: 'portal_guitarra_luis',
        texto: 'Listo. Directo a Quito, sin escalas.'
      },
      {
        quien: 'Fabrizio',
        retrato: 'fabrizio',
        voz: 'fabrizio',
        emocion: 'feliz',
        texto: 'Buon viaggio, cugino Javi. Saludos a nuestros cugini en la línea equinoccial.'
      },
      {
        quien: 'Fabiana',
        retrato: 'faby',
        voz: 'faby',
        emocion: 'risa',
        texto: '¡Cuídate, Javi! ¡Y no sueltes la caja cuando caigas!'
      },
      {
        quien: 'Soliana',
        retrato: 'soly',
        voz: 'soly',
        emocion: 'feliz',
        texto: 'Buen viaje, Javi. Me alegra muchísimo verte.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        texto: 'Ah, se me olvidaba: feliz cumpleaños atrasado.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        cinematicaAntes: 'entrega_gatito_dani',
        texto: 'Lo rescaté en mis viajes y sé que tú lo cuidarás mejor que yo.'
      },
      {
        quien: 'Dani',
        retrato: 'dani',
        voz: 'dani',
        emocion: 'feliz',
        poseNpc: 'feliz',
        texto: '¡¿De verdad es para mí?! ¡Está súper lindo! Gracias, primo Javi, te prometo que lo voy a cuidar mucho.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        efecto: {
          flag: 'torino_resuelto',
          marcarGrupo: ['faby', 'fabrizio', 'soly', 'luis', 'dani']
        },
        texto: '¡Nos vemos, familia! Ahora sí, rumbo a Quito.'
      }
    ]
  });

  // --- REPETICIONES ---
  Historia.registrarRepeticiones({
    torino_familia: [
      {
        quien: 'Fabiana',
        retrato: 'faby',
        voz: 'faby',
        emocion: 'risa',
        texto: '¡Salta a ese portal para Quito, Javi! Y madura con los chistes del dedo.'
      }
    ],
    torino_fabrizio: [
      {
        quien: 'Fabrizio',
        retrato: 'fabrizio',
        voz: 'fabrizio',
        emocion: 'feliz',
        texto: 'Arrivederci, cugino Javi. Recuerda saludar a nuestros cugini en la Mitad del Mundo.'
      }
    ],
    torino_soly: [
      {
        quien: 'Soliana',
        retrato: 'soly',
        voz: 'soly',
        emocion: 'feliz',
        texto: 'Cuida bien esa caja al cruzar el portal, Javi. Está allá a la derecha.'
      }
    ],
    torino_luis: [
      {
        quien: 'Luis',
        retrato: 'luis',
        voz: 'luis',
        emocion: 'feliz',
        efecto: { sonido: 'guitarra_acorde' },
        texto: '¡Buen viaje, Javi! Ese portal te deja directo en Quito.'
      }
    ],
    torino_dani: [
      {
        quien: 'Dani',
        retrato: 'dani',
        voz: 'dani',
        emocion: 'feliz',
        texto: '¡Mira qué bonito está el gatito, primo! Si aparece otro ladrón en Ecuador me avisas.'
      }
    ]
  });
})();