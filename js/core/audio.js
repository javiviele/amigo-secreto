window.JuegoNavidad = window.JuegoNavidad || {};

window.JuegoNavidad.Audio = (function () {
  let ctx = null;
  let masterGain = null;
  let musicaGain = null;
  let sfxGain = null;
  let silenciado = false;
  let timerMusica = null;
  let pasoMusica = 0;
  let temaActual = 'titulo';
  let ruidoBuffer = null;
  let enDialogo = false;
  let clipActual = null;

  const VOL_MUSICA_NORMAL = 0.42;
  const VOL_MUSICA_DIALOGO = 0.24;

  // Perfiles base (cada ciudad registra sus propios personajes)
  const PERFILES = {
    javi:     { base: 215, rango: 55, tipo: 'triangle', formante: 920,  dur: 0.068, vol: 0.30 },
    narrador: { base: 300, rango: 40, tipo: 'sine',     formante: 1100, dur: 0.048, vol: 0.22 }
  };

  // Temas base (cada ciudad registra sus propias canciones)
  const TEMAS = {
    // Portada: Jingle Bells en octava cálida (C4–G4)
    titulo: {
      ms: 230,
      tipoMel: 'triangle',
      corteFiltro: 1550,
      volMel: 0.26,
      volBajo: 0.21,
      melodia: [
        330, 0, 330, 0, 330, 0, 0,   0,
        330, 0, 330, 0, 330, 0, 0,   0,
        330, 0, 392, 0, 262, 0, 294, 0,
        330, 0, 0,   0, 0,   0, 0,   0,
        349, 0, 349, 0, 349, 0, 349, 0,
        349, 0, 330, 0, 330, 0, 330, 330,
        392, 0, 392, 0, 349, 0, 294, 0,
        262, 0, 0,   0, 0,   0, 0,   0
      ],
      bajo: [
        131, 0, 0, 0, 98,  0, 0, 0,
        131, 0, 0, 0, 98,  0, 0, 0,
        131, 0, 98, 0, 131, 0, 110, 0,
        98,  0, 110, 0, 123, 0, 0, 0,
        175, 0, 0, 0, 110, 0, 0, 0,
        131, 0, 0, 0, 98,  0, 0, 0,
        147, 0, 0, 0, 98,  0, 0, 0,
        131, 0, 98, 0, 131, 0, 0, 0
      ],
      ritmo: [1, 0, 0, 0, 1, 0, 0, 0],
      tipoRitmo: 'campana'
    }
  };

  // Efectos personalizados que puede registrar cualquier ciudad futura
  const EFECTOS_EXTRA = {};

  function registrarPerfiles(mapa) {
    if (mapa) Object.assign(PERFILES, mapa);
  }

  function registrarTemas(mapa) {
    if (mapa) Object.assign(TEMAS, mapa);
  }

  function registrarEfecto(nombre, fn) {
    if (nombre && typeof fn === 'function') {
      EFECTOS_EXTRA[nombre] = fn;
    }
  }

  function obtenerVolumenMusicaObjetivo() {
    const t = TEMAS[temaActual];
    if (t) {
      if (enDialogo && typeof t.volDialogo === 'number') return t.volDialogo;
      if (!enDialogo && typeof t.volNormal === 'number') return t.volNormal;
    }
    return enDialogo ? VOL_MUSICA_DIALOGO : VOL_MUSICA_NORMAL;
  }

  function actualizarVolumenMusica() {
    if (musicaGain && ctx) {
      musicaGain.gain.setTargetAtTime(obtenerVolumenMusicaObjetivo(), ctx.currentTime, 0.06);
    }
  }

  function crearRuidoBuffer() {
    if (!ctx || ruidoBuffer) return;
    const len = Math.floor(ctx.sampleRate * 0.8);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    ruidoBuffer = buffer;
  }

  function crearCurvaDistorsion(cantidad) {
    const n = 256;
    const curva = new Float32Array(n);
    const k = cantidad || 22;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curva[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curva;
  }

  function iniciar() {
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        ctx = new AudioCtx();

        const comp = ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-16, ctx.currentTime);
        comp.knee.setValueAtTime(18, ctx.currentTime);
        comp.ratio.setValueAtTime(4, ctx.currentTime);

        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(silenciado ? 0 : 0.9, ctx.currentTime);

        musicaGain = ctx.createGain();
        musicaGain.gain.setValueAtTime(obtenerVolumenMusicaObjetivo(), ctx.currentTime);

        sfxGain = ctx.createGain();
        sfxGain.gain.setValueAtTime(0.95, ctx.currentTime);

        // Envío de eco cálido 16-bit (tipo SNES) para dar profundidad espacial a la música
        const ecoDelay = ctx.createDelay(0.5);
        ecoDelay.delayTime.setValueAtTime(0.145, ctx.currentTime);
        const ecoFiltro = ctx.createBiquadFilter();
        ecoFiltro.type = 'lowpass';
        ecoFiltro.frequency.setValueAtTime(1450, ctx.currentTime);
        const ecoFeedback = ctx.createGain();
        ecoFeedback.gain.setValueAtTime(0.18, ctx.currentTime);
        const ecoWet = ctx.createGain();
        ecoWet.gain.setValueAtTime(0.16, ctx.currentTime);

        musicaGain.connect(masterGain);
        musicaGain.connect(ecoDelay);
        ecoDelay.connect(ecoFiltro);
        ecoFiltro.connect(ecoFeedback);
        ecoFeedback.connect(ecoDelay);
        ecoFiltro.connect(ecoWet);
        ecoWet.connect(masterGain);

        sfxGain.connect(masterGain);
        masterGain.connect(comp);
        comp.connect(ctx.destination);

        crearRuidoBuffer();
      }
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      actualizarVolumenMusica();
      iniciarBucleMusica();
    } catch (e) {}
  }

  function desbloquearAutomatico() {
    iniciar();
    window.removeEventListener('pointerdown', desbloquearAutomatico);
    window.removeEventListener('keydown', desbloquearAutomatico);
  }
  window.addEventListener('pointerdown', desbloquearAutomatico, { passive: true });
  window.addEventListener('keydown', desbloquearAutomatico, { passive: true });

  // --- CLIPS DE AUDIO EXTERNOS (MP3) ---
  function detenerClip() {
    if (!clipActual) return;
    try {
      clipActual.pause();
      clipActual.currentTime = 0;
    } catch (e) {}
    clipActual = null;
  }

  function reproducirClip(ruta, opts) {
    detenerClip();
    if (!ruta) return null;
    try {
      const cfg = opts || {};
      const audio = new Audio(ruta);
      audio.preload = 'auto';
      audio.loop = Boolean(cfg.loop);
      audio.volume = typeof cfg.volumen === 'number' ? Math.max(0, Math.min(1, cfg.volumen)) : 0.92;
      audio.muted = silenciado;
      clipActual = audio;

      const promesa = audio.play();
      if (promesa && typeof promesa.catch === 'function') {
        promesa.catch(() => {});
      }
      return audio;
    } catch (e) {
      return null;
    }
  }

  function alternarSonido() {
    silenciado = !silenciado;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(silenciado ? 0 : 0.9, ctx.currentTime, 0.02);
    }
    if (clipActual) {
      clipActual.muted = silenciado;
    }
    return !silenciado;
  }

  function estaActivo() {
    return !silenciado;
  }

  function setVolumenDialogo(activo) {
    enDialogo = Boolean(activo);
    actualizarVolumenMusica();
  }

  function cambiarMusica(nuevoTema) {
    detenerClip();
    if (temaActual === nuevoTema && timerMusica) {
      actualizarVolumenMusica();
      return;
    }
    temaActual = nuevoTema || 'titulo';
    pasoMusica = 0;
    if (timerMusica) {
      clearInterval(timerMusica);
      timerMusica = null;
    }
    actualizarVolumenMusica();
    if (temaActual !== 'silencio' && ctx) {
      iniciarBucleMusica();
    }
  }

  // Cuenta cuántos pasos dura una nota cuando los pasos siguientes llevan -1 (ligadura)
  function contarPasosSostenidos(arr, startIdx) {
    if (!arr || !arr.length) return 1;
    let pasos = 1;
    const len = arr.length;
    for (let i = 1; i < len; i++) {
      if (arr[(startIdx + i) % len] === -1) {
        pasos++;
      } else {
        break;
      }
    }
    return pasos;
  }

  function tocarNotaMusica(freq, tipo, dur, vol, corte) {
    if (!ctx || !musicaGain || !freq || freq < 0) return;
    const ahora = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filtro = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, ahora);

    filtro.type = 'lowpass';
    filtro.frequency.setValueAtTime(corte || 1400, ahora);

    gain.gain.setValueAtTime(0.001, ahora);
    gain.gain.linearRampToValueAtTime(vol, ahora + 0.02);
    if (dur > 0.28) {
      gain.gain.setValueAtTime(vol * 0.82, ahora + dur * 0.72);
    }
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + dur);

    osc.connect(filtro);
    filtro.connect(gain);
    gain.connect(musicaGain);

    osc.start(ahora);
    osc.stop(ahora + dur + 0.025);
  }

  function tocarAcordeonSuave(freq, dur, vol) {
    if (!ctx || !musicaGain || !freq || freq < 0) return;
    const ahora = ctx.currentTime;
    [-2.5, 2.5].forEach((detune) => {
      const osc = ctx.createOscillator();
      const filtro = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ahora);
      osc.detune.setValueAtTime(detune, ahora);

      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(1250, ahora);

      gain.gain.setValueAtTime(0.001, ahora);
      gain.gain.linearRampToValueAtTime(vol * 0.58, ahora + 0.03);
      if (dur > 0.28) {
        gain.gain.setValueAtTime(vol * 0.48, ahora + dur * 0.72);
      }
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + dur);

      osc.connect(filtro);
      filtro.connect(gain);
      gain.connect(musicaGain);

      osc.start(ahora);
      osc.stop(ahora + dur + 0.03);
    });
  }

  function tocarCoroInfantil(freq, freqArmonia, dur, vol, esAlegre, durArmonia) {
    if (!ctx || !musicaGain || !freq || freq < 0) return;
    const ahora = ctx.currentTime;
    const ataque = esAlegre ? 0.018 : 0.030;

    const voces = [
      { f: freq, t: 'triangle', detune: -4.5, v: vol * 0.52, corte: 2200, durVoz: dur },
      { f: freq, t: 'sawtooth', detune:  4.5, v: vol * 0.24, corte: 1750, durVoz: dur }
    ];
    if (freqArmonia && freqArmonia > 0) {
      voces.push({
        f: freqArmonia,
        t: 'triangle',
        detune: 2.0,
        v: vol * 0.36,
        corte: 1550,
        durVoz: durArmonia || dur
      });
    }

    voces.forEach((voz) => {
      const osc = ctx.createOscillator();
      const filtro = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const cola = esAlegre ? voz.durVoz + 0.04 : voz.durVoz + 0.09;
      const finSosten = Math.max(ahora + ataque + 0.01, ahora + voz.durVoz * 0.78);

      osc.type = voz.t;
      osc.frequency.setValueAtTime(voz.f, ahora);
      osc.detune.setValueAtTime(voz.detune, ahora);

      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(voz.corte, ahora);
      filtro.Q.setValueAtTime(1.1, ahora);

      gain.gain.setValueAtTime(0.001, ahora);
      gain.gain.linearRampToValueAtTime(voz.v, ahora + ataque);
      gain.gain.setValueAtTime(voz.v * 0.85, finSosten);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + cola);

      osc.connect(filtro);
      filtro.connect(gain);
      gain.connect(musicaGain);

      osc.start(ahora);
      osc.stop(ahora + cola + 0.03);
    });
  }

  function tocarCampanaNavidad(freq, vol) {
    if (!ctx || !musicaGain || !freq || freq < 0) return;
    const ahora = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 2, ahora);
    gain.gain.setValueAtTime(0.001, ahora);
    gain.gain.linearRampToValueAtTime(vol, ahora + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.28);
    osc.connect(gain);
    gain.connect(musicaGain);
    osc.start(ahora);
    osc.stop(ahora + 0.30);
  }

  function tocarPercusionSuave(tipo) {
    if (!ctx || !musicaGain || !ruidoBuffer) return;
    const ahora = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = ruidoBuffer;

    const filtro = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (tipo === 'maraca') {
      filtro.type = 'bandpass';
      filtro.frequency.setValueAtTime(4200, ahora);
      filtro.Q.setValueAtTime(1.8, ahora);
      gain.gain.setValueAtTime(0.048, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.045);
    } else {
      filtro.type = 'highpass';
      filtro.frequency.setValueAtTime(5800, ahora);
      gain.gain.setValueAtTime(0.032, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.05);
    }

    src.connect(filtro);
    filtro.connect(gain);
    gain.connect(musicaGain);

    src.start(ahora);
    src.stop(ahora + 0.06);
  }

  function ejecutarPasoMusica() {
    if (silenciado || !ctx || ctx.state !== 'running') return;
    const t = TEMAS[temaActual];
    if (!t) return;

    const idx = pasoMusica;
    const idxMel = idx % t.melodia.length;
    const idxArm = t.armonia ? idx % t.armonia.length : 0;
    const idxBaj = idx % t.bajo.length;

    const mel = t.melodia[idxMel];
    const arm = t.armonia ? t.armonia[idxArm] : 0;
    const baj = t.bajo[idxBaj];
    const rit = t.ritmo[idx % t.ritmo.length];
    pasoMusica++;

    try {
      const durBase = (t.ms / 1000) * 0.94;
      const estilo = t.estiloMel || 'normal';

      if (mel > 0) {
        const durMel = durBase * contarPasosSostenidos(t.melodia, idxMel);
        const durArm = (t.armonia && arm > 0)
          ? durBase * contarPasosSostenidos(t.armonia, idxArm)
          : durMel;

        if (estilo === 'acordeon') {
          tocarAcordeonSuave(mel, durMel * 1.15, t.volMel);
        } else if (estilo === 'coro') {
          tocarCoroInfantil(mel, arm > 0 ? arm : 0, durMel, t.volMel, false, durArm);
          if (rit && t.campanaEnRitmo) tocarCampanaNavidad(mel, 0.055);
        } else if (estilo === 'coro_alegre') {
          tocarCoroInfantil(mel, arm > 0 ? arm : 0, durMel, t.volMel, true, durArm);
        } else {
          tocarNotaMusica(mel, t.tipoMel || 'triangle', durMel, t.volMel, t.corteFiltro);
        }
      }
      if (baj > 0) {
        const durBaj = durBase * contarPasosSostenidos(t.bajo, idxBaj);
        tocarNotaMusica(baj, 'triangle', durBaj * 0.95, t.volBajo, 700);
      }
      if (rit && !t.campanaEnRitmo) {
        tocarPercusionSuave(t.tipoRitmo);
      }
    } catch (e) {}
  }

  function iniciarBucleMusica() {
    if (timerMusica || temaActual === 'silencio') return;
    const tema = TEMAS[temaActual] || TEMAS.titulo;
    ejecutarPasoMusica();
    timerMusica = setInterval(ejecutarPasoMusica, tema.ms);
  }

  // --- VOCES ---
  function hablarSilaba(perfilId, tonoExtra) {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const p = PERFILES[perfilId] || PERFILES.javi;
      const ahora = ctx.currentTime;

      const osc = ctx.createOscillator();
      const filtro = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = p.tipo;
      let multBase = 1;
      let multFin = 0.86 + Math.random() * 0.30;
      let multVol = 1;

      if (tonoExtra === 'pregunta') {
        multBase = 1.05;
        multFin = 1.24;
      } else if (tonoExtra === 'exclamacion') {
        multBase = 1.12;
        multFin = 1.06;
        multVol = 1.14;
      }

      const freqInicio = (p.base + (Math.random() - 0.5) * p.rango) * multBase;
      const freqFin = freqInicio * multFin;

      osc.frequency.setValueAtTime(freqInicio, ahora);
      osc.frequency.exponentialRampToValueAtTime(Math.max(85, freqFin), ahora + p.dur);

      filtro.type = 'bandpass';
      filtro.frequency.setValueAtTime(p.formante + (Math.random() - 0.5) * 300, ahora);
      filtro.Q.setValueAtTime(1.9, ahora);

      gain.gain.setValueAtTime(0.001, ahora);
      gain.gain.linearRampToValueAtTime(p.vol * multVol, ahora + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + p.dur);

      osc.connect(filtro);
      filtro.connect(gain);
      gain.connect(sfxGain);

      osc.start(ahora);
      osc.stop(ahora + p.dur + 0.015);
    } catch (e) {}
  }

  // --- EFECTOS DE SONIDO REUTILIZABLES ---
  function efectoInicio() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const notas = [392, 523.25, 659.25, 783.99];
      notas.forEach((f, idx) => {
        const t = ctx.currentTime + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.24, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + (idx === 3 ? 0.35 : 0.16));
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    } catch (e) {}
  }

  function efectoUi() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, ahora);
      osc.frequency.exponentialRampToValueAtTime(680, ahora + 0.045);
      gain.gain.setValueAtTime(0.14, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.055);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 0.06);
    } catch (e) {}
  }

  function efectoOpcion() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const notas = [440, 659.25];
      notas.forEach((f, idx) => {
        const t = ctx.currentTime + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.19, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.13);
      });
    } catch (e) {}
  }

  function efectoPaso(esNieve) {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      if (esNieve && ruidoBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = ruidoBuffer;
        const filtro = ctx.createBiquadFilter();
        filtro.type = 'bandpass';
        filtro.frequency.setValueAtTime(1500 + Math.random() * 400, ahora);
        filtro.Q.setValueAtTime(1.5, ahora);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.11, ahora);
        gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.065);
        src.connect(filtro);
        filtro.connect(gain);
        gain.connect(sfxGain);
        src.start(ahora);
        src.stop(ahora + 0.07);
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(135 + Math.random() * 25, ahora);
        osc.frequency.exponentialRampToValueAtTime(58, ahora + 0.045);
        gain.gain.setValueAtTime(0.12, ahora);
        gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.05);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(ahora);
        osc.stop(ahora + 0.055);
      }
    } catch (e) {}
  }

  function efectoVuelo() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ahora);
      osc.frequency.exponentialRampToValueAtTime(560, ahora + 0.55);
      osc.frequency.exponentialRampToValueAtTime(410, ahora + 1.35);
      gain.gain.setValueAtTime(0.001, ahora);
      gain.gain.linearRampToValueAtTime(0.18, ahora + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 1.45);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 1.5);

      if (ruidoBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = ruidoBuffer;
        src.loop = true;
        const filtro = ctx.createBiquadFilter();
        filtro.type = 'bandpass';
        filtro.frequency.setValueAtTime(320, ahora);
        filtro.frequency.exponentialRampToValueAtTime(900, ahora + 0.7);
        filtro.frequency.exponentialRampToValueAtTime(420, ahora + 1.4);
        const gR = ctx.createGain();
        gR.gain.setValueAtTime(0.001, ahora);
        gR.gain.linearRampToValueAtTime(0.09, ahora + 0.3);
        gR.gain.exponentialRampToValueAtTime(0.001, ahora + 1.45);
        src.connect(filtro);
        filtro.connect(gR);
        gR.connect(sfxGain);
        src.start(ahora);
        src.stop(ahora + 1.5);
      }
    } catch (e) {}
  }

  function efectoPista() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const notas = [523.25, 659.25, 783.99, 1046.5];
      notas.forEach((f, idx) => {
        const t = ctx.currentTime + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.20, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    } catch (e) {}
  }

  function efectoRobo() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, ahora);
      osc.frequency.exponentialRampToValueAtTime(840, ahora + 0.12);
      osc.frequency.exponentialRampToValueAtTime(420, ahora + 0.22);
      gain.gain.setValueAtTime(0.20, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.24);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 0.26);
    } catch (e) {}
  }

  function efectoGolpe() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(240, ahora);
      osc.frequency.exponentialRampToValueAtTime(48, ahora + 0.15);
      gain.gain.setValueAtTime(0.34, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.17);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 0.19);

      if (ruidoBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = ruidoBuffer;
        const filtro = ctx.createBiquadFilter();
        filtro.type = 'lowpass';
        filtro.frequency.setValueAtTime(1400, ahora);
        const gR = ctx.createGain();
        gR.gain.setValueAtTime(0.30, ahora);
        gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.12);
        src.connect(filtro);
        filtro.connect(gR);
        gR.connect(sfxGain);
        src.start(ahora);
        src.stop(ahora + 0.13);
      }
    } catch (e) {}
  }

  function efectoChapuzon() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      if (ruidoBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = ruidoBuffer;
        const filtro = ctx.createBiquadFilter();
        filtro.type = 'bandpass';
        filtro.frequency.setValueAtTime(1900, ahora);
        filtro.frequency.exponentialRampToValueAtTime(420, ahora + 0.45);
        filtro.Q.setValueAtTime(1.2, ahora);

        const gR = ctx.createGain();
        gR.gain.setValueAtTime(0.001, ahora);
        gR.gain.linearRampToValueAtTime(0.38, ahora + 0.03);
        gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.48);

        src.connect(filtro);
        filtro.connect(gR);
        gR.connect(sfxGain);
        src.start(ahora);
        src.stop(ahora + 0.5);
      }

      [0.08, 0.18, 0.29].forEach((off, i) => {
        const t = ahora + off;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const fBase = 260 + i * 95;
        osc.frequency.setValueAtTime(fBase, t);
        osc.frequency.exponentialRampToValueAtTime(fBase * 1.9, t + 0.08);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.1);
      });
    } catch (e) {}
  }

  function efectoPelea() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      [0, 0.14].forEach((off, idx) => {
        const t = ahora + off;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 480 : 620, t);
        osc.frequency.exponentialRampToValueAtTime(170, t + 0.09);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.11);
      });
    } catch (e) {}
  }

  function efectoHadoukenCarga() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filtro = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(180, ahora);
      osc1.frequency.exponentialRampToValueAtTime(520, ahora + 0.34);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(360, ahora);
      osc2.frequency.exponentialRampToValueAtTime(1040, ahora + 0.34);

      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(900, ahora);
      filtro.frequency.exponentialRampToValueAtTime(2400, ahora + 0.34);

      gain.gain.setValueAtTime(0.001, ahora);
      gain.gain.linearRampToValueAtTime(0.16, ahora + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.36);

      osc1.connect(filtro);
      osc2.connect(filtro);
      filtro.connect(gain);
      gain.connect(sfxGain);
      osc1.start(ahora);
      osc2.start(ahora);
      osc1.stop(ahora + 0.38);
      osc2.stop(ahora + 0.38);
    } catch (e) {}
  }

  function efectoGritoHadouken() {
    // Reemplazado por un cue energético limpio tipo arcade 16-bit (sin distorsión nasal)
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      [330, 440, 660].forEach((freq, i) => {
        const t = ahora + i * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.09);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.10);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.11);
      });
    } catch (e) {}
  }

  function efectoHadouken() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      // Pulso energético limpio con cuerpo grave + armónico brillante
      const oscSub = ctx.createOscillator();
      const gainSub = ctx.createGain();
      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(240, ahora);
      oscSub.frequency.exponentialRampToValueAtTime(75, ahora + 0.28);
      gainSub.gain.setValueAtTime(0.24, ahora);
      gainSub.gain.exponentialRampToValueAtTime(0.001, ahora + 0.30);
      oscSub.connect(gainSub);
      gainSub.connect(sfxGain);
      oscSub.start(ahora);
      oscSub.stop(ahora + 0.32);

      const osc = ctx.createOscillator();
      const filtro = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, ahora);
      osc.frequency.exponentialRampToValueAtTime(220, ahora + 0.38);
      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(2200, ahora);
      filtro.frequency.exponentialRampToValueAtTime(650, ahora + 0.38);
      gain.gain.setValueAtTime(0.18, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.40);
      osc.connect(filtro);
      filtro.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 0.42);

      if (ruidoBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = ruidoBuffer;
        const fR = ctx.createBiquadFilter();
        fR.type = 'bandpass';
        fR.frequency.setValueAtTime(1900, ahora);
        fR.frequency.exponentialRampToValueAtTime(600, ahora + 0.36);
        fR.Q.setValueAtTime(1.4, ahora);
        const gR = ctx.createGain();
        gR.gain.setValueAtTime(0.16, ahora);
        gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.38);
        src.connect(fR);
        fR.connect(gR);
        gR.connect(sfxGain);
        src.start(ahora);
        src.stop(ahora + 0.40);
      }
    } catch (e) {}
  }

  function efectoDash() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      if (ruidoBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = ruidoBuffer;
        const fR = ctx.createBiquadFilter();
        fR.type = 'bandpass';
        fR.frequency.setValueAtTime(900, ahora);
        fR.frequency.exponentialRampToValueAtTime(2600, ahora + 0.14);
        fR.Q.setValueAtTime(1.6, ahora);
        const gR = ctx.createGain();
        gR.gain.setValueAtTime(0.16, ahora);
        gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.16);
        src.connect(fR);
        fR.connect(gR);
        gR.connect(sfxGain);
        src.start(ahora);
        src.stop(ahora + 0.18);
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, ahora);
      osc.frequency.exponentialRampToValueAtTime(620, ahora + 0.12);
      gain.gain.setValueAtTime(0.10, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.14);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 0.15);
    } catch (e) {}
  }

  function efectoGolpeCombo() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, ahora);
      osc.frequency.exponentialRampToValueAtTime(52, ahora + 0.14);
      gain.gain.setValueAtTime(0.30, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.16);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 0.18);

      if (ruidoBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = ruidoBuffer;
        const fR = ctx.createBiquadFilter();
        fR.type = 'bandpass';
        fR.frequency.setValueAtTime(1400, ahora);
        fR.Q.setValueAtTime(1.2, ahora);
        const gR = ctx.createGain();
        gR.gain.setValueAtTime(0.20, ahora);
        gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.09);
        src.connect(fR);
        fR.connect(gR);
        gR.connect(sfxGain);
        src.start(ahora);
        src.stop(ahora + 0.10);
      }
    } catch (e) {}
  }

  function efectoShoryuken() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      // Impacto inicial potente + barrido ascendente flameante estilo arcade
      efectoGolpeCombo();

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filtro = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(220, ahora + 0.02);
      osc1.frequency.exponentialRampToValueAtTime(980, ahora + 0.36);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(330, ahora + 0.02);
      osc2.frequency.exponentialRampToValueAtTime(1470, ahora + 0.36);

      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(1400, ahora + 0.02);
      filtro.frequency.exponentialRampToValueAtTime(3600, ahora + 0.36);

      gain.gain.setValueAtTime(0.001, ahora + 0.02);
      gain.gain.linearRampToValueAtTime(0.20, ahora + 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.42);

      osc1.connect(filtro);
      osc2.connect(filtro);
      filtro.connect(gain);
      gain.connect(sfxGain);
      osc1.start(ahora + 0.02);
      osc2.start(ahora + 0.02);
      osc1.stop(ahora + 0.44);
      osc2.stop(ahora + 0.44);

      if (ruidoBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = ruidoBuffer;
        const fR = ctx.createBiquadFilter();
        fR.type = 'bandpass';
        fR.frequency.setValueAtTime(750, ahora + 0.02);
        fR.frequency.exponentialRampToValueAtTime(3200, ahora + 0.38);
        fR.Q.setValueAtTime(1.5, ahora);
        const gR = ctx.createGain();
        gR.gain.setValueAtTime(0.18, ahora + 0.02);
        gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.40);
        src.connect(fR);
        fR.connect(gR);
        gR.connect(sfxGain);
        src.start(ahora + 0.02);
        src.stop(ahora + 0.42);
      }
    } catch (e) {}
  }

  function efectoDespegue() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, ahora);
      osc.frequency.exponentialRampToValueAtTime(1120, ahora + 0.72);
      gain.gain.setValueAtTime(0.22, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.78);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 0.8);
    } catch (e) {}
  }

  function efectoSilbidoCaida() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, ahora);
      osc.frequency.exponentialRampToValueAtTime(210, ahora + 0.52);
      gain.gain.setValueAtTime(0.001, ahora);
      gain.gain.linearRampToValueAtTime(0.20, ahora + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.55);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 0.58);
    } catch (e) {}
  }

  function efectoTensionOk() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const notas = [587.33, 880];
      notas.forEach((f, idx) => {
        const t = ctx.currentTime + idx * 0.06;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.16);
      });
    } catch (e) {}
  }

  function efectoTensionError() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(195, ahora);
      osc.frequency.exponentialRampToValueAtTime(140, ahora + 0.16);
      gain.gain.setValueAtTime(0.20, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.18);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora);
      osc.stop(ahora + 0.2);
    } catch (e) {}
  }

  function efectoTensionEstable() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const notas = [523.25, 659.25, 783.99, 1046.5];
      notas.forEach((f, idx) => {
        const t = ctx.currentTime + idx * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.30);
      });
    } catch (e) {}
  }

  function efectoPapel() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const ahora = ctx.currentTime;
      if (ruidoBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = ruidoBuffer;
        const filtro = ctx.createBiquadFilter();
        filtro.type = 'bandpass';
        filtro.frequency.setValueAtTime(2800, ahora);
        filtro.Q.setValueAtTime(1.4, ahora);
        const gR = ctx.createGain();
        gR.gain.setValueAtTime(0.18, ahora);
        gR.gain.exponentialRampToValueAtTime(0.001, ahora + 0.16);
        src.connect(filtro);
        filtro.connect(gR);
        gR.connect(sfxGain);
        src.start(ahora);
        src.stop(ahora + 0.18);
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, ahora + 0.06);
      osc.frequency.exponentialRampToValueAtTime(880, ahora + 0.18);
      gain.gain.setValueAtTime(0.15, ahora + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.22);
      osc.connect(gain);
      gain.connect(sfxGain);
      osc.start(ahora + 0.06);
      osc.stop(ahora + 0.24);
    } catch (e) {}
  }

  function efectoLlegada() {
    if (silenciado || !ctx || !sfxGain) return;
    try {
      const notas = [523.25, 659.25, 783.99];
      notas.forEach((f, idx) => {
        const t = ctx.currentTime + idx * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(gain);
        gain.connect(sfxGain);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    } catch (e) {}
  }

  const EFECTOS_BASE = {
    inicio: efectoInicio,
    llegada: efectoLlegada,
    ui: efectoUi,
    opcion: efectoOpcion,
    paso: efectoPaso,
    vuelo: efectoVuelo,
    pista: efectoPista,
    robo: efectoRobo,
    golpe: efectoGolpe,
    chapuzon: efectoChapuzon,
    pelea: efectoPelea,
    hadouken_carga: efectoHadoukenCarga,
    grito_hadouken: efectoGritoHadouken,
    hadouken: efectoHadouken,
    dash: efectoDash,
    golpe_combo: efectoGolpeCombo,
    shoryuken: efectoShoryuken,
    despegue: efectoDespegue,
    silbido_caida: efectoSilbidoCaida,
    tension_ok: efectoTensionOk,
    tension_error: efectoTensionError,
    tension_estable: efectoTensionEstable,
    papel: efectoPapel
  };

  function reproducirEfecto(nombre, arg) {
    if (!nombre) return;
    if (EFECTOS_EXTRA[nombre]) {
      if (!silenciado && ctx && sfxGain) {
        try {
          EFECTOS_EXTRA[nombre]({ ctx, sfxGain, ruidoBuffer }, arg);
        } catch (e) {}
      }
      return;
    }
    if (EFECTOS_BASE[nombre]) {
      EFECTOS_BASE[nombre](arg);
    }
  }

  return {
    iniciar,
    alternarSonido,
    estaActivo,
    setVolumenDialogo,
    cambiarMusica,
    reproducirClip,
    detenerClip,
    hablarSilaba,
    registrarPerfiles,
    registrarTemas,
    registrarEfecto,
    reproducirEfecto,
    efectoInicio,
    efectoUi,
    efectoOpcion,
    efectoPaso,
    efectoVuelo,
    efectoPista,
    efectoRobo,
    efectoGolpe,
    efectoChapuzon,
    efectoPelea,
    efectoHadoukenCarga,
    efectoGritoHadouken,
    efectoHadouken,
    efectoDash,
    efectoGolpeCombo,
    efectoShoryuken,
    efectoDespegue,
    efectoSilbidoCaida,
    efectoTensionOk,
    efectoTensionError,
    efectoTensionEstable,
    efectoPapel,
    efectoLlegada
  };
})();