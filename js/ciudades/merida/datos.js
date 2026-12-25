window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const AudioMod = window.JuegoNavidad.Audio;
  const Sprites = window.JuegoNavidad.Sprites;
  const Historia = window.JuegoNavidad.Historia;

  // --- VOCES ---
  AudioMod.registrarPerfiles({
    rosita:  { base: 365, rango: 110, tipo: 'triangle', formante: 1480, dur: 0.058, vol: 0.28 },
    sofia:   { base: 510, rango: 115, tipo: 'triangle', formante: 1950, dur: 0.054, vol: 0.27 },
    camila:  { base: 485, rango: 120, tipo: 'triangle', formante: 1850, dur: 0.055, vol: 0.27 },
    coral:   { base: 525, rango: 145, tipo: 'triangle', formante: 1980, dur: 0.062, vol: 0.29 },
    vivi:    { base: 325, rango: 75,  tipo: 'triangle', formante: 1300, dur: 0.064, vol: 0.29 },
    ricardo: { base: 165, rango: 48,  tipo: 'triangle', formante: 720,  dur: 0.072, vol: 0.31 },
    cf:      { base: 455, rango: 130, tipo: 'triangle', formante: 1760, dur: 0.054, vol: 0.27 },
    gianna:  { base: 640, rango: 150, tipo: 'sine',     formante: 2200, dur: 0.068, vol: 0.25 }
  });

  // --- EFECTO GRUPAL DE ASOMBRO ("¡OH!") PARA LA CORAL ---
  AudioMod.registrarEfecto('coro_oh', ({ ctx, sfxGain }) => {
    const ahora = ctx.currentTime;
    const voces = [
      { f0: 440, f1: 620, f2: 370, delay: 0.00, vol: 0.16 },
      { f0: 523, f1: 740, f2: 440, delay: 0.02, vol: 0.15 },
      { f0: 587, f1: 830, f2: 494, delay: 0.035, vol: 0.14 }
    ];

    voces.forEach((v) => {
      const t = ahora + v.delay;
      const osc = ctx.createOscillator();
      const filtro = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(v.f0, t);
      osc.frequency.exponentialRampToValueAtTime(v.f1, t + 0.09);
      osc.frequency.exponentialRampToValueAtTime(v.f2, t + 0.34);

      filtro.type = 'bandpass';
      filtro.frequency.setValueAtTime(920, t);
      filtro.Q.setValueAtTime(2.6, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(v.vol, t + 0.03);
      gain.gain.setValueAtTime(v.vol * 0.85, t + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

      osc.connect(filtro);
      filtro.connect(gain);
      gain.connect(sfxGain);

      osc.start(t);
      osc.stop(t + 0.40);
    });
  });

  // --- MÚSICAS DE MÉRIDA (coral con notas sostenidas, exploración andina y baile) ---
  AudioMod.registrarTemas({
    merida_coro: {
      ms: 150,
      estiloMel: 'coro',
      campanaEnRitmo: true,
      volNormal: 0.48,
      volDialogo: 0.45,
      volMel: 0.38,
      volBajo: 0.19,
      // Melodía con notas sostenidas (-1) basada en tu grabación (~105-110 BPM)
      melodia: [
        // Frase 1: subida arpegiada + giro + nota sostenida + respiro ("Si de noche ves que brillan...")
        262, 349, 440, 523, -1, 523, 587, 523, 466, 440, -1, 392, -1, -1, 0, 0,
        // Frase 2: impulso hacia clímax agudo sostenido + cadencia ("titilantes las estrellas...")
        440, 494, 523, 587, 659, -1, -1, -1, -1, -1, 698, 659, 587, -1, 523, -1, 0, 0,
        // Frase 3: descenso navideño (se corta justo al caer Javier)
        587, 523, 466, 440, -1, 392, 349, -1, -1, 392, 440, -1, 349, -1, -1, 0
      ],
      armonia: [
        196, 262, 349, 440, -1, 440, 466, 440, 392, 349, -1, 330, -1, -1, 0, 0,
        349, 392, 440, 494, 523, -1, -1, -1, -1, -1, 587, 523, 494, -1, 440, -1, 0, 0,
        466, 440, 392, 349, -1, 330, 262, -1, -1, 330, 349, -1, 262, -1, -1, 0
      ],
      bajo: [
        175, -1, -1, 175, -1, -1, 233, -1, 233, 175, -1, 131, -1, -1, 0, 0,
        220, -1, -1, -1, 165, -1, -1, 220, -1, -1, 147, -1, 196, -1, 131, -1, 0, 0,
        233, -1, -1, 175, -1, 131, 175, -1, -1, 131, -1, -1, 175, -1, -1, 0
      ],
      ritmo: [1, 0, 0, 0, 1, 0, 0, 0],
      tipoRitmo: 'campana'
    },

    merida: {
      ms: 210,
      tipoMel: 'triangle',
      corteFiltro: 1600,
      volMel: 0.28,
      volBajo: 0.22,
      melodia: [
        330, 0,   392, 330, 294, 0,
        262, 0,   294, 330, 294, 0,
        294, 0,   349, 330, 294, 0,
        247, 0,   262, 294, 262, 0,
        392, 0,   440, 392, 349, 0,
        330, 0,   349, 392, 330, 0,
        349, 0,   330, 294, 262, 0,
        294, 0,   247, 0,   262, 0
      ],
      bajo: [
        131, 0, 196, 0, 165, 0,
        131, 0, 196, 0, 147, 0,
        147, 0, 196, 0, 175, 0,
        98,  0, 147, 0, 131, 0,
        131, 0, 196, 0, 165, 0,
        110, 0, 165, 0, 131, 0,
        175, 0, 147, 0, 131, 0,
        147, 0, 98,  0, 131, 0
      ],
      ritmo: [1, 0, 0, 1, 0, 1],
      tipoRitmo: 'maraca'
    },

    merida_baile: {
      ms: 175,
      estiloMel: 'coro_alegre',
      volNormal: 0.42,
      volDialogo: 0.34,
      volMel: 0.30,
      volBajo: 0.21,
      melodia: [
        330, 349, 392, 0,   440, 440, 392, 0,
        349, 392, 440, 392, 330, 0,   0,   0,
        330, 349, 392, 0,   440, 440, 392, 0,
        349, 330, 294, 330, 262, 0,   0,   0
      ],
      armonia: [
        262, 294, 330, 0,   349, 349, 330, 0,
        294, 330, 349, 330, 262, 0,   0,   0,
        262, 294, 330, 0,   349, 349, 330, 0,
        294, 262, 247, 262, 196, 0,   0,   0
      ],
      bajo: [
        131, 0, 196, 0, 175, 0, 196, 0,
        147, 0, 196, 0, 131, 0, 196, 0,
        131, 0, 196, 0, 175, 0, 196, 0,
        147, 0, 196, 0, 131, 0, 196, 0
      ],
      ritmo: [1, 0, 1, 0, 1, 0, 1, 1],
      tipoRitmo: 'maraca'
    }
  });

  // --- RETRATO GRUPAL DE LA CORAL NAVIDEÑA ASUSTADA ---
  function dibujarRetratoCoral(ctx, f, opts, H) {
    const tiempo = (opts && opts.tiempo) || 0;
    const temblor = Math.sin(tiempo * 28) > 0 ? 1 : 0;

    ctx.fillStyle = '#1b2847';
    ctx.fillRect(0, 0, 48, 48);

    const grad = ctx.createRadialGradient(24, 20, 4, 24, 24, 26);
    grad.addColorStop(0, 'rgba(255, 214, 112, 0.25)');
    grad.addColorStop(1, 'rgba(8, 10, 22, 0.5)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);

    const ninos = [
      { cx: 10, cy: 25, pelo: '#2b1d17', piel: '#ecc0a3', bufanda: '#d93848' },
      { cx: 38, cy: 25, pelo: '#1f1817', piel: '#dfb090', bufanda: '#d93848' },
      { cx: 24, cy: 23, pelo: '#543828', piel: '#f3cab0', bufanda: '#2d8a64' }
    ];

    ninos.forEach((n, idx) => {
      const y = n.cy + (idx === 2 ? -temblor : temblor);
      ctx.fillStyle = H.CONTORNO;
      ctx.fillRect(n.cx - 8, y + 10, 16, 15);
      ctx.fillStyle = '#24325c';
      ctx.fillRect(n.cx - 7, y + 11, 14, 14);
      ctx.fillStyle = n.bufanda;
      ctx.fillRect(n.cx - 7, y + 11, 14, 3);

      ctx.fillStyle = H.CONTORNO;
      ctx.fillRect(n.cx - 7, y - 3, 14, 14);
      ctx.fillStyle = n.piel;
      ctx.fillRect(n.cx - 6, y - 2, 12, 12);
      ctx.fillStyle = n.pelo;
      ctx.fillRect(n.cx - 6, y - 2, 12, 3);

      ctx.fillStyle = '#cf2738';
      ctx.fillRect(n.cx - 6, y - 7, 12, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(n.cx - 7, y - 4, 14, 2);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(n.cx - 4, y + 2, 3, 4);
      ctx.fillRect(n.cx + 1, y + 2, 3, 4);
      ctx.fillStyle = '#14141f';
      ctx.fillRect(n.cx - 3, y + 3, 2, 2);
      ctx.fillRect(n.cx + 2, y + 3, 2, 2);

      ctx.fillStyle = '#7a2230';
      ctx.fillRect(n.cx - 2, y + 7, 4, 3);
      ctx.fillStyle = '#d96b78';
      ctx.fillRect(n.cx - 1, y + 8, 2, 1);
    });

    ctx.fillStyle = '#ffd670';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('?!', 24, 11 - temblor);
  }

  // --- DIBUJOS EXCLUSIVOS DE GIANNA EN SU COCHE ---
  function dibujarCocheGianna(ctx, f, x, sueloY, dir, tiempo, opts, H) {
    const balanceo = Math.sin(tiempo * 3.2) * 0.5;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(sueloY));

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(dir, 1);

    ctx.fillStyle = '#8c694a';
    ctx.fillRect(-10, -14, 2, 11);
    ctx.fillRect(7, -14, 2, 11);
    ctx.fillStyle = '#202430';
    ctx.fillRect(-13, -27, 2, 14);
    ctx.fillRect(-15, -28, 4, 2);

    ctx.fillStyle = H.CONTORNO;
    ctx.fillRect(-12, -5, 6, 5);
    ctx.fillRect(5, -5, 6, 5);
    ctx.fillStyle = '#4e5566';
    ctx.fillRect(-10, -3, 2, 2);
    ctx.fillRect(7, -3, 2, 2);

    ctx.fillStyle = H.CONTORNO;
    ctx.fillRect(-12, -26, 22, 15);
    ctx.fillStyle = '#535b6e';
    ctx.fillRect(-11, -25, 20, 13);
    ctx.fillStyle = '#6c758a';
    ctx.fillRect(-11, -25, 16, 4);
    ctx.fillStyle = '#f2b6cc';
    ctx.fillRect(-7, -22, 12, 9);

    const by = Math.round(balanceo);
    ctx.fillStyle = '#f7f8fc';
    ctx.fillRect(-3, -16 + by, 8, 5);
    ctx.fillStyle = '#d93848';
    ctx.fillRect(0, -15 + by, 2, 2);
    ctx.fillStyle = '#c92836';
    ctx.fillRect(4, -12, 4, 3);
    ctx.fillRect(2, -10, 4, 3);
    ctx.fillStyle = H.CONTORNO;
    ctx.fillRect(-5, -24 + by, 10, 9);
    ctx.fillStyle = f.piel;
    ctx.fillRect(-4, -23 + by, 8, 7);
    ctx.fillStyle = '#181822';
    ctx.fillRect(-1, -21 + by, 2, 2);
    ctx.fillRect(2, -21 + by, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, -21 + by, 1, 1);
    ctx.fillRect(2, -21 + by, 1, 1);
    ctx.fillStyle = '#a37be0';
    ctx.fillRect(0, -18 + by, 4, 2);
    ctx.fillStyle = '#e5d4ff';
    ctx.fillRect(1, -18 + by, 2, 1);
    ctx.fillStyle = '#cf2738';
    ctx.fillRect(-5, -27 + by, 9, 4);
    ctx.fillRect(-7, -26 + by, 3, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-5, -24 + by, 10, 2);
    ctx.fillRect(-8, -25 + by, 2, 2);

    ctx.fillStyle = '#383e4d';
    ctx.fillRect(-3, -14, 15, 3);
    ctx.fillStyle = '#4ad2d6';
    ctx.fillRect(9, -12, 3, 4);

    ctx.restore();

    if (opts && opts.indicador) {
      H.dibujarIndicadorNpc(ctx, x, sueloY - 40, opts.indicador, tiempo);
    }
  }

  function dibujarRetratoGianna(ctx, f, opts, H) {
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

    ctx.fillStyle = '#47253e';
    ctx.fillRect(0, 0, 48, 48);
    r(3, 5, 18, 19, '#f2b6cc');
    r(4, 6, 16, 17, '#f8cce0');
    const bob = Math.sin(tiempo * 4) * 0.4;
    r(6, 18 + bob, 12, 6, H.CONTORNO);
    r(6.5, 18.5 + bob, 11, 5.5, '#ffffff');
    r(10, 20 + bob, 4, 2, '#d93848');
    r(6.5, 7 + bob, 11, 11, H.CONTORNO);
    r(7, 7.5 + bob, 10, 10, f.piel);
    r(8, 13 + bob, 2, 1.5, 'rgba(240, 125, 145, 0.5)');
    r(14, 13 + bob, 2, 1.5, 'rgba(240, 125, 145, 0.5)');
    r(5.5, 2 + bob, 13, 6, H.CONTORNO);
    r(6, 2.5 + bob, 12, 5, '#cf2738');
    r(5, 6.5 + bob, 14, 2.5, '#ffffff');
    r(16.5, 4 + bob, 3, 3, '#ffffff');
    const yO = Math.round((11 + bob) * P);
    r1(17, yO, 5, 5, '#191924');
    r1(18, yO + 1, 2, 2, '#ffffff');
    r1(26, yO, 5, 5, '#191924');
    r1(27, yO + 1, 2, 2, '#ffffff');
    const yCh = Math.round((14.5 + bob) * P);
    r1(19, yCh, 10, 6, '#7b56b8');
    r1(20, yCh + 1, 8, 4, '#b894f0');
    r1(22, yCh + 2, 4, 2, '#efe5ff');
  }

  // --- FICHAS VISUALES ---
  Sprites.registrarFichas({
    coral: {
      altura: 16,
      fondoRetrato: '#1b2847',
      dibujarRetrato: dibujarRetratoCoral
    },
    rosita: {
      altura: 22,
      fondoRetrato: '#38224a',
      piel: '#f2c4aa',
      pielSombra: '#d49f83',
      pielLuz: '#ffe0cc',
      pelo: '#2b1e1a',
      peloLuz: '#4f3830',
      peinado: 'largoLiso',
      brackets: true,
      camisa: '#222530',
      camisaSombra: '#161820',
      pantalon: '#3d5f8f',
      zapatos: '#22212b',
      esNino: false
    },
    sofia: {
      altura: 17,
      fondoRetrato: '#3d2238',
      piel: '#f4c9b0',
      pielSombra: '#d5a387',
      pielLuz: '#ffe2d1',
      pelo: '#30201a',
      peloLuz: '#54392e',
      peinado: 'ninaTrenzas',
      diademaReno: true,
      camisa: '#1f222c',
      camisaSombra: '#14161d',
      escudoColor: true,
      correaBolso: true,
      pantalon: '#1b1e28',
      mediasBlancas: true,
      zapatos: '#15151a',
      esNino: true
    },
    camila: {
      altura: 16,
      fondoRetrato: '#2c2447',
      piel: '#f4c9b0',
      pielSombra: '#d5a387',
      pielLuz: '#ffe2d1',
      pelo: '#2e1e19',
      peloLuz: '#52362d',
      peinado: 'colaAlta',
      diademaReno: true,
      camisa: '#1f222c',
      camisaSombra: '#14161d',
      escudoColor: true,
      correaBolso: true,
      pantalon: '#1b1e28',
      mediasBlancas: true,
      zapatos: '#15151a',
      esNino: true
    },
    vivi: {
      altura: 22,
      fondoRetrato: '#1d3b47',
      piel: '#f2c5aa',
      pielSombra: '#d4a083',
      pielLuz: '#ffe0cc',
      pelo: '#4a3225',
      peloLuz: '#73503c',
      peinado: 'largoLiso',
      camisa: '#eef3f9',
      camisaSombra: '#ccd6e3',
      bataMedica: true,
      pantalon: '#6c8eb8',
      zapatos: '#1d1d24',
      esNino: false
    },
    ricardo: {
      altura: 24,
      fondoRetrato: '#33243b',
      piel: '#efc0a2',
      pielSombra: '#ce9c7d',
      pielLuz: '#ffdbc4',
      pelo: '#2a211d',
      peloLuz: '#473932',
      peinado: 'rapado',
      barbaCompleta: '#261e1b',
      camisa: '#df789b',
      camisaSombra: '#ba5a7b',
      tatuajeBrazo: true,
      pantalon: '#242b3b',
      zapatos: '#1c1d24',
      esNino: false
    },
    cf: {
      altura: 17,
      fondoRetrato: '#1e334a',
      piel: '#f3c7ad',
      pielSombra: '#d3a286',
      pielLuz: '#ffe1cf',
      pelo: '#36251c',
      peloLuz: '#5c4031',
      peinado: 'flequillo',
      camisa: '#25395c',
      camisaSombra: '#1a2942',
      sueterRayas: '#9ca8ba',
      telefonoFoami: true,
      pantalon: '#232a3a',
      zapatos: '#1c1d24',
      esNino: true
    },
    gianna: {
      altura: 16,
      fondoRetrato: '#42233d',
      piel: '#fad7c5',
      pielSombra: '#deb19b',
      pielLuz: '#ffebdf',
      pelo: '#6e523d',
      peloLuz: '#947258',
      dibujarCuerpo: dibujarCocheGianna,
      dibujarRetrato: dibujarRetratoGianna
    }
  });

  // --- DIÁLOGOS ---
  Historia.registrarDialogos({
    merida_llegada: [
      {
        quien: 'Coral Navideña',
        retrato: 'coral',
        voz: 'coral',
        emocion: 'sorprendido',
        noMarcarHablado: true,
        efecto: { sonido: 'coro_oh', extrasEscena: { coralAsustada: true } },
        texto: '¡OH!'
      },
      {
        quien: 'Coral Navideña',
        retrato: 'coral',
        voz: 'coral',
        emocion: 'sorprendido',
        noMarcarHablado: true,
        texto: '¡¿Qué es eso?!'
      },
      {
        quien: 'Sofía',
        retrato: 'sofia',
        voz: 'sofia',
        emocion: 'nervioso',
        poseNpc: 'sorprendido',
        noMarcarHablado: true,
        texto: 'Ehhh... parece...'
      },
      {
        quien: 'Sofía',
        retrato: 'sofia',
        voz: 'sofia',
        emocion: 'feliz',
        poseNpc: 'feliz',
        noMarcarHablado: true,
        efecto: { extrasEscena: { coralAsustada: false } },
        texto: '¡Es mi tío!!'
      },
      {
        quien: 'Sofía',
        retrato: 'sofia',
        voz: 'sofia',
        emocion: 'feliz',
        poseNpc: 'feliz',
        poseJavi: 'feliz',
        cinematicaAntes: 'sofia_baja_coral',
        noMarcarHablado: true,
        texto: '¡Chamorrooo!'
      },
      {
        quien: 'Camila',
        retrato: 'camila',
        voz: 'camila',
        emocion: 'risa',
        poseJavi: 'feliz',
        noMarcarHablado: true,
        texto: '¡Chamorrooo! Tremendo aterrizaje, chamo.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'nervioso',
        poseJavi: 'nervioso',
        cinematicaAntes: 'ninas_vuelven_rosita',
        noMarcarHablado: true,
        texto: '¡Ouch! No conocía esas artimañas de Adrián.'
      }
    ],

    merida_rosita: (flags) => {
      const detalleParis = flags.luci_fuente
        ? 'lancé a Luci a una fuente'
        : 'casi me roban la caja en París';

      return [
        {
          quien: 'Rossana',
          retrato: 'rosita',
          voz: 'rosita',
          emocion: 'risa',
          poseNpc: 'feliz',
          texto: '¡Hola Javielito! ¿Y esa caída del cielo? Te ves acabado.'
        },
        {
          quien: 'Javier',
          retrato: 'javi',
          voz: 'javi',
          emocion: 'nervioso',
          texto: "Vengo directo de París, Rosita. Luci casi me roba el regalo y Adrián me mandó volando literal. Pero la pista decía 'montañas altas, neblina y pastelitos andinos', así que tiene que ser por aquí. ¿No serás tú mi amigo secreto?"
        },
        {
          quien: 'Rossana',
          retrato: 'rosita',
          voz: 'rosita',
          emocion: 'risa',
          texto: '¡Bo! Y yo qué voy a saber, Javielito. Pues sí, el sorteo lo hizo Luci en secreto, ¿cómo voy a saber si te toqué? Aunque si esa caja trae algo bueno, no me opongo.'
        },
        {
          quien: 'Sofía',
          retrato: 'sofia',
          voz: 'sofia',
          emocion: 'feliz',
          texto: '¡Tío Javi, qué bueno que llegaste justo para mi presentación! ¿Te gustó cómo cantamos?'
        },
        {
          quien: 'Javier',
          retrato: 'javi',
          voz: 'javi',
          emocion: 'feliz',
          poseJavi: 'feliz',
          texto: 'Muy lindo, Sofi, sonaron de lujo... lástima que interrumpí el concierto aterrizando de cabeza.'
        },
        {
          quien: 'Camila',
          retrato: 'camila',
          voz: 'camila',
          emocion: 'risa',
          texto: 'Pero tío, si de verdad no sabes para quién es el regalo... nos lo puedes dejar a nosotras y te ahorras el viaje.'
        },
        {
          quien: 'Javier',
          retrato: 'javi',
          voz: 'javi',
          emocion: 'sudando',
          poseJavi: 'sudando',
          texto: 'No, no... espera. Aquí están tu mamá y la tía Vivi, la tinta sigue corrida, ' + detalleParis + ' y todavía no sé de quién es esta caja...'
        },
        {
          quien: 'Rossana',
          retrato: 'rosita',
          voz: 'rosita',
          emocion: 'sorprendido',
          efecto: {
            flag: 'merida_rosita_ok',
            fijarPoseJavi: 'sudando',
            marcarGrupo: ['rosita', 'sofia', 'camila']
          },
          texto: 'Te pusiste blaaanco, de verdad verdaita. Vamos rápido con Vivi allá con Ricardo y los niños, antes de que te dé un patatús.'
        }
      ];
    },

    merida_sofia: (flags, DIALOGOS) => {
      if (!flags.merida_rosita_ok) {
        return DIALOGOS.merida_rosita(flags);
      }
      return [
        {
          quien: 'Sofía',
          retrato: 'sofia',
          voz: 'sofia',
          emocion: 'feliz',
          texto: flags.merida_resuelto
            ? '¡Nos vemos mañana por la mañana, tío! ¡Suerte en Italia!'
            : '¡Vamos con la tía Vivi, tío, te pusiste muy pálido!'
        }
      ];
    },

    merida_camila: (flags, DIALOGOS) => {
      if (!flags.merida_rosita_ok) {
        return DIALOGOS.merida_rosita(flags);
      }
      return [
        {
          quien: 'Camila',
          retrato: 'camila',
          voz: 'camila',
          emocion: 'feliz',
          texto: flags.merida_resuelto
            ? 'No vayas a botar el mapa que te dibujé, tío. ¡Nos vemos mañana por la mañana!'
            : 'Vamos con la tía Vivi, tío... allá te ayudo con lo que haga falta.'
        }
      ];
    },

    merida_vivi: (flags) => {
      if (!flags.merida_rosita_ok) {
        return [
          {
            quien: 'Viviana',
            retrato: 'vivi',
            voz: 'vivi',
            emocion: 'feliz',
            noMarcarHablado: true,
            texto: '¡Javi! ¿Llegaste cayendo del cielo? Saluda primero a Rosita y a las niñas allá junto a la coral y se vienen todos para acá.'
          }
        ];
      }
      return [
        {
          quien: 'Ricardo',
          retrato: 'ricardo',
          voz: 'ricardo',
          emocion: 'feliz',
          efecto: { evento: 'reunir_familia_merida' },
          texto: '¡Hola cuñado! ¿Cómo me le va, papá? ¿Qué hace un guaro apareciendo así en plena Plaza Montalbán?'
        },
        {
          quien: 'Javier',
          retrato: 'javi',
          voz: 'javi',
          emocion: 'sudando',
          poseJavi: 'sudando',
          texto: 'Qué más, Ricky Ricón... vine volando literal. Y de verdad, creo que me va a dar algo con este bendito amigo secreto.'
        },
        {
          quien: 'Gianna',
          retrato: 'gianna',
          voz: 'gianna',
          emocion: 'feliz',
          texto: '¡Baa-bá!'
        },
        {
          quien: 'Viviana',
          retrato: 'vivi',
          voz: 'vivi',
          emocion: 'serio',
          poseNpc: 'doctora',
          texto: 'A ver, Javier. Siéntese ahí y deme el brazo. Con esa cara no deberías ir para ningún lado hasta que te revise, no sea que te dé algo.'
        },
        {
          quien: 'Ricardo',
          retrato: 'ricardo',
          voz: 'ricardo',
          emocion: 'risa',
          texto: 'Hágale caso a la doctora, chamito, que ahorita después de esto te preparo unos rollitos bien buenos para que te recuperes.'
        },
        {
          quien: 'Viviana',
          retrato: 'vivi',
          voz: 'vivi',
          emocion: 'serio',
          poseNpc: 'doctora',
          noMarcarHablado: true,
          efecto: { alCerrar: 'minijuego_tensiometro' },
          texto: 'Quédate quieto que te voy a medir la tensión.'
        }
      ];
    },

    merida_post_tensiometro: [
      {
        quien: 'Viviana',
        retrato: 'vivi',
        voz: 'vivi',
        emocion: 'feliz',
        efecto: { fijarPoseJavi: null },
        texto: 'Ajá, listo, ya bajó a 120/80. Ahora sí te ves gente otra vez.'
      },
      {
        quien: 'Ricardo',
        retrato: 'ricardo',
        voz: 'ricardo',
        emocion: 'feliz',
        texto: 'Muy bien, hermanito. Menos mal que caíste aquí, porque en París esa consulta te salía en euros.'
      },
      {
        quien: 'Carlos Fabián',
        retrato: 'cf',
        voz: 'cf',
        emocion: 'feliz',
        texto: '¡Hola chamorroooo! Bendición.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'feliz',
        poseJavi: 'feliz',
        texto: 'Dios te bendiga, chamorrito. ¿Y ese teléfono nuevo?'
      },
      {
        quien: 'Carlos Fabián',
        retrato: 'cf',
        voz: 'cf',
        emocion: 'risa',
        texto: 'Es de cartón y foami, edición especial. Te digo algo, chamorro: este es mejor que un iPhone 18 Pro Max. No se le acaba la batería nunca y si se cae no se parte la pantalla.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'risa',
        poseJavi: 'feliz',
        texto: 'Jajaja, tremenda nave, chamorrito. Que tiemble Apple.'
      },
      {
        quien: 'Carlos Fabián',
        retrato: 'cf',
        voz: 'cf',
        emocion: 'feliz',
        efecto: { sonido: 'pista', flag: 'pista_torino' },
        texto: 'Oye, y aprovechando que andaba miroteando tu caja... mira lo que hay pegado abajo: tiene una banderita verde, blanca y roja.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'sorprendido',
        poseJavi: 'sorprendido',
        texto: "A ver... dice 'Torino — Ojo con los bolsillos y prepara el sentido del humor'. ¡Es en Italia! ¡Donde Faby y Soly!"
      },
      {
        quien: 'Carlos Fabián',
        retrato: 'cf',
        voz: 'cf',
        emocion: 'risa',
        texto: '¡Yeeees! ¡Torino, chamorro! ¡Ahí es donde hacen los Fiat y quedan cerquita los Ferrari! Si ves uno me mandas foto.'
      },
      {
        quien: 'Camila',
        retrato: 'camila',
        voz: 'camila',
        emocion: 'feliz',
        poseNpc: 'dibujo',
        texto: 'Tío, te dibujé un mapa de Torino para que llegues rápido donde Faby y Soly.',
        opciones: [
          {
            texto: '🗺️ Abrir mapa de Camila',
            efecto: { extrasEscena: { mostrarMapaCamila: true }, sonido: 'papel' },
            siguiente: [
              {
                quien: 'Camila',
                retrato: 'camila',
                voz: 'camila',
                emocion: 'risa',
                poseNpc: 'dibujo',
                texto: 'Chamorro, lo hice porque usted siempre se pierde. Ahí te marqué el edificio grandote para que no te pierdas.'
              },
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'feliz',
                poseJavi: 'feliz',
                texto: '¡Wooow, quedó genial Cami! Mucho mejor que Google Maps.'
              },
              {
                quien: 'Viviana',
                retrato: 'vivi',
                voz: 'vivi',
                emocion: 'risa',
                efecto: { extrasEscena: { mostrarMapaCamila: false } },
                texto: 'Qué lala volver a cruzar el charco, pero abrígate bien y saluda a las primas.'
              }
            ]
          }
        ]
      },
      {
        quien: 'Ricardo',
        retrato: 'ricardo',
        voz: 'ricardo',
        emocion: 'feliz',
        texto: 'Dale papá, cuídate mucho por allá.'
      },
      {
        quien: 'Carlos Fabián',
        retrato: 'cf',
        voz: 'cf',
        emocion: 'feliz',
        texto: '¡Espera, chamorro!'
      },
      {
        quien: 'Carlos Fabián',
        retrato: 'cf',
        voz: 'cf',
        emocion: 'feliz',
        cinematicaAntes: 'cf_entrega_telefono',
        efecto: {
          flag: 'telefono_cf_recibido',
          extrasEscena: { mostrarTelefonoCf: true }
        },
        texto: 'Tome chamo. Mejor se lo lleva usted, que este agarra señal internacional.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'risa',
        poseJavi: 'feliz',
        texto: '¡Gracias, chamorrito! Con este te mando la foto del Ferrari apenas pise Italia.'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'serio',
        efecto: { extrasEscena: { mostrarTelefonoCf: false } },
        texto: 'Bueno... el teleférico no llega hasta Italia, así que toca agarrar vuelo otra vez. ¡Nos vemos, familia!'
      },
      {
        quien: 'Camila, Carlos Fabián y Sofía',
        retrato: 'sofia',
        voz: 'sofia',
        emocion: 'feliz',
        cinematicaAntes: 'reunir_ninos_baile',
        texto: '♪ Nos vemos mañana por la mañana... ♪'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'risa',
        poseJavi: 'baile_manana',
        efecto: {
          flag: 'merida_resuelto',
          marcarGrupo: ['vivi', 'ricardo', 'cf', 'gianna'],
          alCerrar: 'baile_despedida_final'
        },
        texto: 'Jajaja, ¡nos vemos mañana por la mañana!'
      }
    ],

    merida_ricardo: (flags, DIALOGOS) => {
      if (!flags.merida_rosita_ok) {
        return [
          {
            quien: 'Ricardo',
            retrato: 'ricardo',
            voz: 'ricardo',
            emocion: 'feliz',
            noMarcarHablado: true,
            texto: '¡Hola cuñado! Saluda primero a Rosita y a las niñas allá junto a la coral y se vienen todos para acá.'
          }
        ];
      }
      if (!flags.merida_resuelto) {
        return DIALOGOS.merida_vivi(flags);
      }
      return [
        {
          quien: 'Ricardo',
          retrato: 'ricardo',
          voz: 'ricardo',
          emocion: 'feliz',
          texto: 'Dale papá, el vuelo a Torino te espera allá a la derecha.'
        }
      ];
    },

    merida_cf: (flags, DIALOGOS) => {
      if (!flags.merida_rosita_ok) {
        return [
          {
            quien: 'Carlos Fabián',
            retrato: 'cf',
            voz: 'cf',
            emocion: 'feliz',
            noMarcarHablado: true,
            texto: '¡Hola chamorroooo! Saluda a tía Ross y las niñas allá atrás primero.'
          }
        ];
      }
      if (!flags.merida_resuelto) {
        return DIALOGOS.merida_vivi(flags);
      }
      return [
        {
          quien: 'Carlos Fabián',
          retrato: 'cf',
          voz: 'cf',
          emocion: 'feliz',
          texto: '¡Nos vemos mañana por la mañana, chamorro! ¡Con ese teléfono sí me llega la foto del Ferrari!'
        }
      ];
    },

    merida_gianna: [
      {
        quien: 'Gianna',
        retrato: 'gianna',
        voz: 'gianna',
        emocion: 'feliz',
        noMarcarHablado: true,
        texto: '¡Baa-bá! *mueve las manitos feliz desde su coche*'
      }
    ]
  });

  // --- REPETICIONES ---
  Historia.registrarRepeticiones({
    merida_rosita: (flags) => [
      {
        quien: 'Rossana',
        retrato: 'rosita',
        voz: 'rosita',
        emocion: 'feliz',
        texto: flags.merida_resuelto
          ? '¡Buen viaje a Italia, Javielito! ¡Saluda a Faby y a Soly en Torino!'
          : 'Vamos con Vivi, Javielito, no te vayas a desplomar aquí en plena Plaza Montalbán.'
      }
    ],
    merida_sofia: (flags) => [
      {
        quien: 'Sofía',
        retrato: 'sofia',
        voz: 'sofia',
        emocion: 'feliz',
        texto: flags.merida_resuelto
          ? '¡Nos vemos mañana por la mañana, tío! ¡Suerte en Italia!'
          : '¡Vamos rápido con la tía Vivi, tío!'
      }
    ],
    merida_camila: (flags) => [
      {
        quien: 'Camila',
        retrato: 'camila',
        voz: 'camila',
        emocion: 'feliz',
        texto: flags.merida_resuelto
          ? 'No vayas a botar el mapa que te dibujé, tío. ¡Nos vemos mañana por la mañana!'
          : 'Vamos con la tía Vivi, tío.'
      }
    ],
    merida_vivi: [
      {
        quien: 'Viviana',
        retrato: 'vivi',
        voz: 'vivi',
        emocion: 'feliz',
        texto: 'Ya tienes la tensión en 120/80, Javi. ¡Corre a la derecha que se te va el vuelo a Torino!'
      }
    ],
    merida_ricardo: [
      {
        quien: 'Ricardo',
        retrato: 'ricardo',
        voz: 'ricardo',
        emocion: 'feliz',
        texto: 'Dale papá, el vuelo a Italia te espera allá a la derecha.'
      }
    ],
    merida_cf: [
      {
        quien: 'Carlos Fabián',
        retrato: 'cf',
        voz: 'cf',
        emocion: 'feliz',
        texto: '¡Nos vemos mañana por la mañana, chamorro! ¡Con ese teléfono sí me llega la foto del Ferrari!'
      }
    ],
    merida_gianna: [
      {
        quien: 'Gianna',
        retrato: 'gianna',
        voz: 'gianna',
        emocion: 'feliz',
        texto: '¡Baa-bá! *mueve las manitos feliz desde su coche*'
      }
    ]
  });
})();