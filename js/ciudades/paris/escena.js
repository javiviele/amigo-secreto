window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const Escenas = window.JuegoNavidad.Escenas;

  const COPOS_FONDO = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 67) % 480,
    y: (i * 41) % 230,
    velY: 11 + (i % 3) * 4,
    velX: -3 + (i % 3) * 2
  }));

  const COPOS_FRENTE = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 53) % 480,
    y: (i * 29) % 235,
    velY: 20 + (i % 4) * 6,
    velX: -7 + (i % 3) * 3,
    tam: i % 4 === 0 ? 2 : 1
  }));

  function dibujarFuenteParisina(ctx, cx, sueloY, tiempo) {
    ctx.fillStyle = 'rgba(6, 10, 24, 0.45)';
    ctx.fillRect(cx - 38, sueloY - 1, 76, 4);

    ctx.fillStyle = '#536080';
    ctx.fillRect(cx - 34, sueloY - 14, 68, 14);
    ctx.fillStyle = '#6f7fa3';
    ctx.fillRect(cx - 36, sueloY - 17, 72, 4);
    ctx.fillStyle = '#9aa8c7';
    ctx.fillRect(cx - 36, sueloY - 17, 72, 1);

    ctx.fillStyle = '#3e4966';
    for (let dx = -28; dx <= 22; dx += 12) {
      ctx.fillRect(cx + dx, sueloY - 11, 7, 8);
    }

    ctx.fillStyle = '#3996d4';
    ctx.fillRect(cx - 30, sueloY - 16, 60, 3);
    const onda = Math.round(Math.sin(tiempo * 5) * 2);
    ctx.fillStyle = '#8ee4ff';
    ctx.fillRect(cx - 24 + onda, sueloY - 16, 12, 1);
    ctx.fillRect(cx + 6 - onda, sueloY - 15, 14, 1);
    ctx.fillStyle = 'rgba(255, 224, 150, 0.55)';
    ctx.fillRect(cx - 4 + onda, sueloY - 16, 8, 1);

    ctx.fillStyle = '#4c5878';
    ctx.fillRect(cx - 6, sueloY - 36, 12, 21);
    ctx.fillStyle = '#7b8bad';
    ctx.fillRect(cx - 4, sueloY - 36, 4, 20);
    ctx.fillStyle = '#677699';
    ctx.fillRect(cx - 16, sueloY - 38, 32, 4);
    ctx.fillStyle = '#9aa8c7';
    ctx.fillRect(cx - 17, sueloY - 39, 34, 2);
    ctx.fillStyle = '#5a688a';
    ctx.fillRect(cx - 3, sueloY - 47, 6, 9);
    ctx.fillStyle = '#8d9cbd';
    ctx.fillRect(cx - 5, sueloY - 48, 10, 2);

    const fase = tiempo * 9;
    for (let i = 0; i < 6; i++) {
      const t = ((fase + i * 1.1) % 6) / 6;
      const dxTop = Math.round(t * 15);
      const dyTop = Math.round(-6 * Math.sin(t * Math.PI) + t * 12);
      ctx.fillStyle = i % 2 === 0 ? '#a8ecff' : '#e6f9ff';
      ctx.fillRect(cx - dxTop, sueloY - 48 + dyTop, 2, 2);
      ctx.fillRect(cx + dxTop - 1, sueloY - 48 + dyTop, 2, 2);

      const dxMid = 13 + Math.round(t * 11);
      const dyMid = Math.round(t * t * 22);
      ctx.fillStyle = '#8ee4ff';
      ctx.fillRect(cx - dxMid, sueloY - 37 + dyMid, 2, 2);
      ctx.fillRect(cx + dxMid - 1, sueloY - 37 + dyMid, 2, 2);
    }

    const salp = Math.sin(tiempo * 10) > 0 ? 1 : 0;
    ctx.fillStyle = '#e6f9ff';
    ctx.fillRect(cx - 24, sueloY - 17 - salp, 3, 2);
    ctx.fillRect(cx + 21, sueloY - 17 - (1 - salp), 3, 2);
    ctx.fillRect(cx - 1, sueloY - 52 - salp, 2, 4);
  }

  function dibujarHadouken(ctx, x, y, dir, tiempo) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(dir || 1, 1);

    const pulso = Math.sin(tiempo * 34) * 2;
    const halo = ctx.createRadialGradient(2, 0, 2, 2, 0, 20 + pulso);
    halo.addColorStop(0, 'rgba(130, 240, 255, 0.85)');
    halo.addColorStop(0.55, 'rgba(42, 175, 255, 0.42)');
    halo.addColorStop(1, 'rgba(42, 175, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(2, 0, 20 + pulso, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2596ff';
    ctx.fillRect(-20, -6, 14, 12);
    ctx.fillRect(-26, -3, 8, 6);
    ctx.fillStyle = '#6ce6ff';
    ctx.fillRect(-16, -4, 12, 8);
    ctx.fillRect(-22, -1, 8, 2);

    ctx.fillStyle = '#1f78ff';
    ctx.fillRect(-6, -10, 14, 20);
    ctx.fillRect(-8, -8, 18, 16);
    ctx.fillStyle = '#5ee6ff';
    ctx.fillRect(-4, -8, 12, 16);
    ctx.fillRect(-6, -6, 15, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -5, 8, 10);
    ctx.fillRect(2, -3, 6, 6);

    const dy = Math.sin(tiempo * 24) * 4;
    ctx.fillStyle = '#d9fcff';
    ctx.fillRect(-14, -10 + Math.round(dy), 2, 2);
    ctx.fillRect(-10, 9 - Math.round(dy), 2, 2);
    ctx.fillRect(10, -7 - Math.round(dy * 0.5), 2, 2);

    ctx.restore();
  }

  Escenas.registrarEscena({
    id: 'paris',
    nombreCorto: '🇫🇷 París',
    tituloHud: '🇫🇷 París, Francia',
    etiquetaPrueba: '🇫🇷 Ir a París',
    pasosNieve: true,
    anchoMundo: 920,
    sueloY: 220,
    inicioX: 80,
    fuenteX: 415,
    destinoSiguiente: 'merida',
    vueloTexto: 'París ➔ Mérida',
    vueloHaciaEuropa: false,
    portalX: 830,
    portalEtiqueta: '✈ IR A MÉRIDA',
    npcs: [
      {
        id: 'luci',
        nombre: 'Lucianna',
        x: 315,
        dir: -1,
        poseBase: 'normal',
        requerido: true,
        dialogoId: 'paris_luci'
      },
      {
        id: 'kevin',
        nombre: 'Kevin',
        x: 575,
        dir: -1,
        poseBase: 'normal',
        requerido: false,
        dialogoId: 'paris_kevin'
      },
      {
        id: 'adrian',
        nombre: 'Adrián',
        x: 640,
        dir: -1,
        poseBase: 'normal',
        requerido: true,
        dialogoId: 'paris_adrian'
      }
    ],

    eventos: {
      javi_recupera_regalo(api) {
        const npc = api.estado.dialogo.npcActual;
        if (npc) {
          const extra = api.obtenerExtraNpc(npc);
          extra.llevaRegalo = false;
        }
        api.estado.jugador.llevaRegalo = true;
        return false;
      },
      luci_a_la_fuente(api) {
        const npc = api.estado.dialogo.npcActual;
        if (!npc) return false;
        return api.iniciarCinematica('luci_a_la_fuente', npc);
      }
    },

    alCerrarAcciones: {
      hadouken_a_merida(api, npc) {
        if (!npc) return false;
        return api.iniciarCinematica('hadouken_a_merida', npc);
      }
    },

    cinematicas: {
      // 1. Robo de Luci + persecución automática
      luci_robo_persecucion: {
        iniciar(api, npcLuci) {
          if (!npcLuci) return null;
          api.ocultarUIAnimacion();
          return {
            npc: npcLuci,
            extra: api.obtenerExtraNpc(npcLuci),
            luciOrigenX: api.obtenerXNpc(npcLuci),
            javiOrigenX: api.estado.jugador.x,
            luciDestinoX: 368,
            javiDestinoX: 324,
            arrebatoHecho: false,
            timerPasoLuci: 0,
            timerPasoJavi: 0
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          const clave = api.claveNpc(c.npc);
          const extra = c.extra;

          if (c.t < 0.30) {
            const p = c.t / 0.30;
            const dirHaciaJavi = c.javiOrigenX < c.luciOrigenX ? -1 : 1;
            c.npc.dir = dirHaciaJavi;
            extra.x = c.luciOrigenX + Math.sin(p * Math.PI) * dirHaciaJavi * 16;

            if (!c.arrebatoHecho && c.t >= 0.14) {
              c.arrebatoHecho = true;
              estado.jugador.llevaRegalo = false;
              extra.llevaRegalo = true;
              estado.jugador.posePersistente = 'sorprendido';
              estado.posesPersistentes[clave] = 'feliz';
              estado.shake = 0.16;
              AudioMod.efectoRobo();
              api.crearChispas(extra.x, estado.escenaActual.sueloY - 24, '#ffd670', '#ff5964', 16);
            }
          } else {
            const pLuci = Math.min(1, (c.t - 0.30) / 0.90);
            if (pLuci < 1) {
              extra.x = c.luciOrigenX + (c.luciDestinoX - c.luciOrigenX) * pLuci;
              c.npc.dir = c.luciDestinoX >= c.luciOrigenX ? 1 : -1;
              estado.posesPersistentes[clave] = 'caminando';
              c.timerPasoLuci += dt;
              if (c.timerPasoLuci > 0.18) {
                c.timerPasoLuci = 0;
                AudioMod.efectoPaso(true);
              }
            } else {
              extra.x = c.luciDestinoX;
              c.npc.dir = -1;
              estado.posesPersistentes[clave] = 'feliz';
            }

            if (c.t >= 0.62) {
              const pJavi = Math.min(1, (c.t - 0.62) / 0.92);
              if (pJavi < 1) {
                estado.jugador.x = c.javiOrigenX + (c.javiDestinoX - c.javiOrigenX) * pJavi;
                estado.jugador.dir = c.javiDestinoX >= c.javiOrigenX ? 1 : -1;
                estado.jugador.caminando = true;
                estado.jugador.posePersistente = 'caminando';
                c.timerPasoJavi += dt;
                if (c.timerPasoJavi > 0.18) {
                  c.timerPasoJavi = 0;
                  AudioMod.efectoPaso(true);
                }
              } else {
                estado.jugador.x = c.javiDestinoX;
                estado.jugador.dir = 1;
                estado.jugador.caminando = false;
                estado.jugador.posePersistente = 'enojado';
              }
            }
          }

          const focoX = (estado.jugador.x + (extra.x || c.luciOrigenX)) * 0.5;
          api.enfocarCamara(focoX, dt, 8);

          if (c.t >= 1.80) {
            estado.jugador.caminando = false;
            estado.jugador.posePersistente = null;
            api.finalizarCinematicaADialogo(false);
          }
        }
      },

      // 2. Luci lanzada a la fuente
      luci_a_la_fuente: {
        iniciar(api, npcLuci) {
          if (!npcLuci) return null;
          const { estado, AudioMod } = api;
          const extra = api.obtenerExtraNpc(npcLuci);
          const origenX = api.obtenerXNpc(npcLuci);
          const destinoX = (estado.escenaActual.fuenteX || 415) - 14;

          estado.jugador.llevaRegalo = true;
          extra.llevaRegalo = false;
          extra.sinSombra = true;

          estado.shake = 0.25;
          estado.flash = 0.16;
          estado.flashColor = '#ffe6a3';
          AudioMod.efectoGolpe();
          api.crearChispas(origenX, estado.escenaActual.sueloY - 26, '#ffd670', '#ffffff', 16);
          api.ocultarUIAnimacion();

          return {
            npc: npcLuci,
            origenX,
            destinoX,
            salpico: false
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          const extra = api.obtenerExtraNpc(c.npc);
          const durVuelo = 0.62;
          const p = Math.min(1, c.t / durVuelo);

          if (p < 1) {
            extra.x = c.origenX + (c.destinoX - c.origenX) * p;
            extra.yOffset = -Math.sin(p * Math.PI) * 72;
            extra.rotacion = p * Math.PI * 2.2;
            estado.posesPersistentes[api.claveNpc(c.npc)] = 'sorprendido';
          } else if (!c.salpico) {
            c.salpico = true;
            extra.x = c.destinoX;
            extra.yOffset = 0;
            extra.rotacion = 0;
            extra.enFuente = true;
            extra.sinSombra = false;
            c.npc.dir = -1;
            estado.posesPersistentes[api.claveNpc(c.npc)] = 'alAgua';
            estado.shake = 0.22;
            AudioMod.efectoChapuzon();
            api.crearSalpicadura(c.destinoX, estado.escenaActual.sueloY - 14, 28);
          }

          const focoX = (estado.jugador.x + (extra.x || c.destinoX)) * 0.5;
          api.enfocarCamara(focoX, dt, 8);

          if (c.t >= 1.25) {
            api.finalizarCinematicaADialogo(true);
          }
        }
      },

      // 3. Combo Street Fighter de Adrián: Hadouken + Dash + Shoryuken (París -> Mérida)
      hadouken_a_merida: {
        iniciar(api, npcAdrian) {
          if (!npcAdrian) return null;
          const { estado, AudioMod } = api;
          const adrianOrigenX = api.obtenerXNpc(npcAdrian);
          const javiOrigenX = estado.jugador.x;
          const dir = javiOrigenX >= adrianOrigenX ? 1 : -1;

          const distActual = Math.abs(javiOrigenX - adrianOrigenX);
          let adrianDestinoX = adrianOrigenX;
          let javiDestinoX = javiOrigenX;
          if (distActual < 110) {
            const falta = 110 - distActual;
            adrianDestinoX = Math.max(40, Math.min(estado.escenaActual.anchoMundo - 40, adrianOrigenX - dir * (falta * 0.65)));
            javiDestinoX = Math.max(40, Math.min(estado.escenaActual.anchoMundo - 40, javiOrigenX + dir * (falta * 0.35)));
          }

          npcAdrian.dir = dir;
          estado.jugador.dir = -dir;
          AudioMod.setVolumenDialogo(false);
          api.ocultarUIAnimacion();

          return {
            npc: npcAdrian,
            extra: api.obtenerExtraNpc(npcAdrian),
            dir,
            fase: 'posicion',
            tFase: 0,
            adrianOrigenX,
            adrianDestinoX,
            javiOrigenX,
            javiDestinoX,
            javiStunIniX: javiDestinoX,
            javiStunFinX: javiDestinoX,
            dashIniX: adrianDestinoX,
            dashFinX: javiDestinoX,
            bolaActiva: false,
            bolaX: adrianDestinoX + dir * 20,
            bolaY: estado.escenaActual.sueloY - 18,
            upperImpacto: false,
            despego: false,
            javiVx: 0,
            javiVy: 0,
            textoGrito: '',
            colorBanner: '#5ee6ff'
          };
        },
        actualizar(c, dt, api) {
          const { estado, AudioMod } = api;
          const adrianClave = api.claveNpc(c.npc);
          c.tFase += dt;

          // FASE 1: Posicionamiento con saltito hacia atrás
          if (c.fase === 'posicion') {
            const p = Math.min(1, c.tFase / 0.32);
            c.extra.x = c.adrianOrigenX + (c.adrianDestinoX - c.adrianOrigenX) * p;
            c.extra.yOffset = -Math.sin(p * Math.PI) * 14;
            estado.jugador.x = c.javiOrigenX + (c.javiDestinoX - c.javiOrigenX) * p;
            estado.posesPersistentes[adrianClave] = 'hadouken';
            estado.jugador.posePersistente = 'sorprendido';
            if (p >= 1) {
              c.extra.x = c.adrianDestinoX;
              c.extra.yOffset = 0;
              c.fase = 'carga';
              c.tFase = 0;
              AudioMod.efectoGritoHadouken();
            }

          // FASE 2: Carga breve de energía y lanzamiento del Hadouken
          } else if (c.fase === 'carga') {
            estado.posesPersistentes[adrianClave] = 'hadouken';
            c.textoGrito = c.tFase < 0.16 ? 'HA-...' : 'HA-DOU-...';
            c.colorBanner = '#5ee6ff';

            if (Math.random() < 0.6) {
              estado.particulas.push({
                x: c.adrianDestinoX - c.dir * 10 + (Math.random() - 0.5) * 24,
                y: estado.escenaActual.sueloY - 18 + (Math.random() - 0.5) * 20,
                vx: c.dir * 26,
                vy: -10,
                grav: 0,
                vida: 0.2,
                maxVida: 0.2,
                tam: 2,
                color: Math.random() > 0.4 ? '#5ee6ff' : '#ffffff'
              });
            }

            if (c.tFase >= 0.32) {
              c.fase = 'bola';
              c.tFase = 0;
              c.bolaActiva = true;
              c.bolaX = c.adrianDestinoX + c.dir * 22;
              c.bolaY = estado.escenaActual.sueloY - 18;
              c.textoGrito = '⚡ ¡HADOUKEN! ⚡';
              c.colorBanner = '#5ee6ff';
              estado.posesPersistentes[adrianClave] = 'hadouken_lanzar';
              estado.shake = 0.14;
              AudioMod.efectoHadouken();
              api.crearChispas(c.bolaX, c.bolaY, '#5ee6ff', '#ffffff', 16);
            }

          // FASE 3: Vuelo de la bola de fuego hasta impactar a Javier
          } else if (c.fase === 'bola') {
            estado.posesPersistentes[adrianClave] = 'hadouken_lanzar';
            c.bolaX += c.dir * 185 * dt;

            if (Math.random() < 0.65) {
              estado.particulas.push({
                x: c.bolaX - c.dir * 10,
                y: c.bolaY + (Math.random() - 0.5) * 12,
                vx: -c.dir * 28,
                vy: (Math.random() - 0.5) * 16,
                grav: 0,
                vida: 0.22,
                maxVida: 0.22,
                tam: 2,
                color: Math.random() > 0.5 ? '#5ee6ff' : '#d8faff'
              });
            }

            const dist = Math.abs(c.bolaX - estado.jugador.x);
            const pasoPorEncima = (c.dir === 1 && c.bolaX >= estado.jugador.x - 6) ||
                                  (c.dir === -1 && c.bolaX <= estado.jugador.x + 6);
            if (dist < 14 || pasoPorEncima) {
              c.bolaActiva = false;
              c.fase = 'stun';
              c.tFase = 0;
              c.javiStunIniX = estado.jugador.x;
              c.javiStunFinX = Math.max(40, Math.min(estado.escenaActual.anchoMundo - 40, estado.jugador.x + c.dir * 24));
              c.textoGrito = '💥 ¡1 HIT! 💥';
              c.colorBanner = '#ffd670';
              estado.jugador.posePersistente = 'sorprendido';
              estado.shake = 0.24;
              estado.flash = 0.16;
              estado.flashColor = '#9ceeff';
              AudioMod.efectoGolpeCombo();
              api.crearChispas(estado.jugador.x, estado.escenaActual.sueloY - 22, '#5ee6ff', '#ffd670', 24);
            }

          // FASE 4: Javier retrocede aturdido por el Hadouken
          } else if (c.fase === 'stun') {
            const p = Math.min(1, c.tFase / 0.26);
            estado.jugador.x = c.javiStunIniX + (c.javiStunFinX - c.javiStunIniX) * p;
            estado.jugador.yOffset = -Math.sin(p * Math.PI) * 10;
            estado.jugador.posePersistente = 'sorprendido';
            if (p >= 1) {
              estado.jugador.yOffset = 0;
              c.fase = 'dash';
              c.tFase = 0;
              c.dashIniX = c.extra.x;
              c.dashFinX = estado.jugador.x - c.dir * 18;
              c.textoGrito = '🔥 ¡COMBO! 🔥';
              c.colorBanner = '#ff9f43';
              estado.posesPersistentes[adrianClave] = 'pelea';
              AudioMod.efectoDash();
            }

          // FASE 5: Adrián hace dash veloz hacia Javier para cerrar el combo
          } else if (c.fase === 'dash') {
            const p = Math.min(1, c.tFase / 0.22);
            const ease = 1 - Math.pow(1 - p, 2);
            c.extra.x = c.dashIniX + (c.dashFinX - c.dashIniX) * ease;
            c.extra.yOffset = -Math.sin(p * Math.PI) * 5;
            estado.posesPersistentes[adrianClave] = 'pelea';

            if (Math.random() < 0.85) {
              estado.particulas.push({
                x: c.extra.x - c.dir * 8,
                y: estado.escenaActual.sueloY - 16 + (Math.random() - 0.5) * 16,
                vx: -c.dir * 45,
                vy: (Math.random() - 0.5) * 12,
                grav: 0,
                vida: 0.18,
                maxVida: 0.18,
                tam: 2,
                color: Math.random() > 0.4 ? '#5ee6ff' : '#ffffff'
              });
            }

            if (p >= 1) {
              c.extra.x = c.dashFinX;
              c.extra.yOffset = 0;
              c.fase = 'uppercut';
              c.tFase = 0;
              c.textoGrito = '🔥 ¡SHORYUKEN! 🔥';
              c.colorBanner = '#ff6b35';
              estado.posesPersistentes[adrianClave] = 'uppercut';
              AudioMod.efectoShoryuken();
            }

          // FASE 6: Shoryuken ascendente + despegue de Javier directo a Mérida
          } else if (c.fase === 'uppercut') {
            // Arco vertical de Adrián durante el uppercut (0.55s)
            if (c.tFase < 0.55) {
              const pSalto = c.tFase / 0.55;
              c.extra.yOffset = -Math.sin(pSalto * Math.PI) * 46;
              c.extra.x = c.dashFinX + c.dir * Math.sin(pSalto * Math.PI * 0.5) * 10;
              estado.posesPersistentes[adrianClave] = 'uppercut';

              if (Math.random() < 0.85) {
                estado.particulas.push({
                  x: c.extra.x + c.dir * 6 + (Math.random() - 0.5) * 10,
                  y: estado.escenaActual.sueloY + c.extra.yOffset - 28,
                  vx: (Math.random() - 0.5) * 28,
                  vy: 24 + Math.random() * 20,
                  grav: 0,
                  vida: 0.26,
                  maxVida: 0.26,
                  tam: 3,
                  color: Math.random() > 0.4 ? '#ffd670' : '#ff6b35'
                });
              }
            } else {
              c.extra.yOffset = 0;
              estado.posesPersistentes[adrianClave] = 'feliz';
            }

            // Impacto del uppercut justo al arrancar el ascenso
            if (!c.upperImpacto && c.tFase >= 0.05) {
              c.upperImpacto = true;
              c.despego = true;
              c.javiVx = c.dir * 185;
              c.javiVy = -245;
              estado.jugador.sinSombra = true;
              estado.jugador.posePersistente = 'sorprendido';
              estado.shake = 0.44;
              estado.flash = 0.28;
              estado.flashColor = '#ffe484';
              api.crearChispas(estado.jugador.x, estado.escenaActual.sueloY - 26, '#ffd670', '#ff6b35', 38);
              AudioMod.efectoDespegue();
            }

            if (c.despego) {
              estado.jugador.x += c.javiVx * dt;
              estado.jugador.yOffset += c.javiVy * dt;
              c.javiVy += 68 * dt;
              estado.jugador.rotacion += c.dir * 10.5 * dt;

              if (Math.random() < 0.7) {
                estado.particulas.push({
                  x: estado.jugador.x,
                  y: estado.escenaActual.sueloY + estado.jugador.yOffset - 22,
                  vx: -c.javiVx * 0.12 + (Math.random() - 0.5) * 20,
                  vy: (Math.random() - 0.5) * 20,
                  grav: 18,
                  vida: 0.42,
                  maxVida: 0.42,
                  tam: 3,
                  color: Math.random() > 0.5 ? '#ffd670' : '#7aeaff'
                });
              }

              if (c.tFase >= 1.75) {
                estado.posesPersistentes[adrianClave] = 'feliz';
                estado.cinematica = null;
                api.iniciarVuelo(
                  estado.escenaActual.destinoSiguiente,
                  estado.escenaActual.vueloTexto,
                  estado.escenaActual.vueloHaciaEuropa
                );
                return;
              }
            }
          }

          const focoX = c.despego
            ? estado.jugador.x
            : (estado.jugador.x + (c.extra.x || c.adrianDestinoX)) * 0.5;
          api.enfocarCamara(focoX, dt, 7);
        }
      }
    },

    alDibujarMundo(ctx, api) {
      const c = api.estado.cinematica;
      if (c && c.tipo === 'hadouken_a_merida' && c.bolaActiva) {
        dibujarHadouken(ctx, c.bolaX - api.estado.camX, c.bolaY, c.dir, api.estado.tiempo);
      }
    },

    alDibujarOverlay(ctx, api) {
      const c = api.estado.cinematica;
      if (!c) return;
      if (c.tipo === 'luci_robo_persecucion' && c.arrebatoHecho) {
        api.dibujarBannerArcade("💨 ¡TAS' ROBAO CHAMO!", 20, '#ff5964', '#ffd670');
      } else if (c.tipo === 'hadouken_a_merida') {
        if (c.despego && c.tFase >= 0.55) {
          api.dibujarBannerArcade('✈ ¡DIRECTO A MÉRIDA! ✈', 20, '#ffd670', '#ffd670');
        } else if (c.textoGrito) {
          api.dibujarBannerArcade(c.textoGrito, 20, c.colorBanner || '#5ee6ff', '#ffffff');
        }
      }
    },

    dibujarFondo(ctx, camX, tiempo, listoParaViajar) {
      const cielo = ctx.createLinearGradient(0, 0, 0, 220);
      cielo.addColorStop(0, '#070b1c');
      cielo.addColorStop(0.55, '#131f42');
      cielo.addColorStop(1, '#263661');
      ctx.fillStyle = cielo;
      ctx.fillRect(0, 0, 480, 220);

      const lunaX = 88 - camX * 0.03;
      const haloLuna = ctx.createRadialGradient(lunaX, 42, 4, lunaX, 42, 34);
      haloLuna.addColorStop(0, 'rgba(225, 240, 255, 0.25)');
      haloLuna.addColorStop(1, 'rgba(225, 240, 255, 0)');
      ctx.fillStyle = haloLuna;
      ctx.beginPath();
      ctx.arc(lunaX, 42, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(lunaX, 42, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0c132d';
      ctx.beginPath();
      ctx.arc(lunaX + 4, 40, 8, 0, Math.PI * 2);
      ctx.fill();

      Escenas.dibujarEstrellas(ctx, tiempo);

      ctx.fillStyle = 'rgba(210, 230, 255, 0.45)';
      COPOS_FONDO.forEach((c) => {
        const ny = (c.y + tiempo * c.velY) % 220;
        const nx = (c.x + tiempo * c.velX + 4800) % 480;
        ctx.fillRect(Math.round(nx), Math.round(ny), 1, 1);
      });

      ctx.save();
      ctx.translate(-Math.round(camX * 0.18), 0);
      const ex = 278;

      const halo = ctx.createRadialGradient(ex, 120, 6, ex, 120, 102);
      halo.addColorStop(0, 'rgba(255, 214, 112, 0.28)');
      halo.addColorStop(1, 'rgba(255, 214, 112, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(ex, 120, 102, 0, Math.PI * 2);
      ctx.fill();

      const hazDir = Math.sin(tiempo * 1.1) * 90;
      ctx.fillStyle = 'rgba(255, 245, 196, 0.10)';
      ctx.beginPath();
      ctx.moveTo(ex, 36);
      ctx.lineTo(ex + hazDir - 20, 16);
      ctx.lineTo(ex + hazDir + 20, 48);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#c9974c';
      ctx.fillRect(ex - 1, 32, 2, 28);
      ctx.fillRect(ex - 4, 60, 8, 22);
      ctx.fillRect(ex - 10, 82, 20, 5);
      ctx.fillRect(ex - 12, 87, 24, 34);
      ctx.fillRect(ex - 20, 121, 40, 6);
      ctx.fillRect(ex - 28, 127, 14, 58);
      ctx.fillRect(ex + 14, 127, 14, 58);
      ctx.fillStyle = '#8c642e';
      ctx.fillRect(ex - 8, 90, 16, 28);
      ctx.fillStyle = '#1f2c52';
      ctx.beginPath();
      ctx.arc(ex, 185, 16, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(ex - 4, 94, 8, 20);

      for (let d = 0; d < 15; d++) {
        if (Math.sin(tiempo * 7.5 + d * 1.7) > 0.62) {
          const dx = ex + ((d * 17) % 26) - 13;
          const dy = 60 + ((d * 23) % 105);
          ctx.fillStyle = '#fff9d6';
          ctx.fillRect(dx, dy, 2, 2);
        }
      }
      ctx.restore();

      ctx.save();
      ctx.translate(-Math.round(camX * 0.5), 0);
      for (let bx = 0; bx < 840; bx += 96) {
        const esCafe = bx === 192;
        ctx.fillStyle = '#1a213b';
        ctx.fillRect(bx, 132, 88, 88);
        ctx.fillStyle = '#2d375c';
        ctx.fillRect(bx - 2, 124, 92, 10);
        ctx.fillStyle = '#dce8ff';
        ctx.fillRect(bx - 2, 123, 92, 2);
        ctx.fillStyle = '#242c4a';
        ctx.fillRect(bx + 14, 114, 8, 10);

        for (let wy = 142; wy <= 162; wy += 18) {
          for (let wx = 12; wx <= 64; wx += 22) {
            ctx.fillStyle = (wx + bx) % 3 === 0 ? '#ffd88a' : '#293354';
            ctx.fillRect(bx + wx, wy, 10, 12);
          }
        }

        if (esCafe) {
          ctx.fillStyle = '#5e1d2c';
          ctx.fillRect(bx + 6, 180, 76, 40);
          ctx.fillStyle = '#ffdf94';
          ctx.fillRect(bx + 12, 190, 26, 20);
          ctx.fillRect(bx + 46, 190, 26, 20);
          for (let tx = 0; tx < 80; tx += 8) {
            ctx.fillStyle = (tx / 8) % 2 === 0 ? '#c92a3e' : '#f5ece0';
            ctx.fillRect(bx + 4 + tx, 181, 8, 6);
          }
          ctx.fillStyle = '#14182b';
          ctx.fillRect(bx + 26, 171, 36, 9);
          ctx.fillStyle = '#ffd670';
          ctx.font = 'bold 7px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('CAFÉ', bx + 44, 178);
        } else {
          for (let wx = 12; wx <= 64; wx += 22) {
            ctx.fillStyle = (wx + bx) % 2 === 0 ? '#ffcf7d' : '#263050';
            ctx.fillRect(bx + wx, 180, 10, 14);
          }
        }
      }
      ctx.restore();

      ctx.save();
      ctx.translate(-Math.round(camX), 0);

      ctx.fillStyle = '#1c2338';
      ctx.fillRect(0, 220, this.anchoMundo, 50);
      ctx.fillStyle = '#d9e7ff';
      ctx.fillRect(0, 217, this.anchoMundo, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 217, this.anchoMundo, 1);

      ctx.fillStyle = '#29324d';
      for (let sx = 0; sx < this.anchoMundo; sx += 24) {
        ctx.fillRect(sx, 226, 18, 2);
      }

      const faroles = [120, 345, 555, 765];
      faroles.forEach((fx) => Escenas.dibujarFarol(ctx, fx, 220, tiempo));
      Escenas.dibujarGuirnaldaNavidena(ctx, 120, 345, 172, tiempo);
      Escenas.dibujarGuirnaldaNavidena(ctx, 555, 765, 172, tiempo);

      dibujarFuenteParisina(ctx, this.fuenteX, 220, tiempo);

      const ax = 720;
      ctx.fillStyle = '#4f3224';
      ctx.fillRect(ax - 3, 204, 6, 16);
      ctx.fillStyle = '#185942';
      ctx.fillRect(ax - 17, 192, 34, 13);
      ctx.fillRect(ax - 13, 180, 26, 13);
      ctx.fillRect(ax - 9, 168, 18, 13);
      ctx.fillRect(ax - 5, 159, 10, 10);
      ctx.fillStyle = '#e6f2ff';
      ctx.fillRect(ax - 17, 192, 5, 2);
      ctx.fillRect(ax + 11, 192, 6, 2);
      ctx.fillRect(ax - 13, 180, 5, 2);
      ctx.fillRect(ax + 8, 180, 5, 2);
      ctx.fillStyle = '#ffd670';
      ctx.fillRect(ax - 2, 153, 4, 5);
      const esferas = [
        [ax - 9, 197, '#ff5964'],
        [ax + 6, 196, '#ffd670'],
        [ax - 5, 185, '#7cc6ff'],
        [ax + 4, 184, '#ff5964'],
        [ax - 2, 173, '#ffd670'],
        [ax + 2, 166, '#5ce1b8']
      ];
      esferas.forEach(([ex2, ey2, col], idx) => {
        if (Math.sin(tiempo * 4 + idx * 1.3) > -0.35) {
          ctx.fillStyle = col;
          ctx.fillRect(ex2, ey2, 2, 2);
        }
      });

      if (listoParaViajar) {
        Escenas.dibujarPortalViaje(ctx, this.portalX, 220, tiempo, this.portalEtiqueta);
      }
      ctx.restore();

      ctx.fillStyle = 'rgba(240, 248, 255, 0.88)';
      COPOS_FRENTE.forEach((c) => {
        const ny = (c.y + tiempo * c.velY) % 245;
        const nx = (c.x + tiempo * c.velX + 4800) % 480;
        ctx.fillRect(Math.round(nx), Math.round(ny), c.tam, c.tam);
      });
    }
  });
})();