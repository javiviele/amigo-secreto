window.JuegoNavidad = window.JuegoNavidad || {};

(function () {
  const AudioMod = window.JuegoNavidad.Audio;
  const Sprites = window.JuegoNavidad.Sprites;
  const Historia = window.JuegoNavidad.Historia;

  // --- VOCES ---
  AudioMod.registrarPerfiles({
    luci:   { base: 435, rango: 145, tipo: 'sawtooth', formante: 1750, dur: 0.052, vol: 0.23 },
    kevin:  { base: 158, rango: 42,  tipo: 'triangle', formante: 680,  dur: 0.074, vol: 0.32 },
    adrian: { base: 520, rango: 125, tipo: 'triangle', formante: 1920, dur: 0.056, vol: 0.28 }
  });

  // --- MÚSICA: "Mon Beau Sapin" en vals francés 3/4 estilo acordeón musette ---
  AudioMod.registrarTemas({
    paris: {
      ms: 215,
      tipoMel: 'triangle',
      estiloMel: 'acordeon',
      corteFiltro: 1450,
      volMel: 0.28,
      volBajo: 0.22,
      melodia: [
        0,   0,   0,   0,   196, 0,
        262, 0,   262, 262, 294, 0,
        330, 0,   330, 330, 330, 0,
        330, 0,   294, 330, 349, 0,
        247, 0,   294, 0,   262, 0,
        262, 0,   0,   0,   392, 0,
        392, 330, 440, 0,   392, 0,
        392, 349, 349, 0,   0,   0,
        349, 294, 392, 0,   349, 0,
        349, 330, 330, 0,   196, 0,
        262, 0,   262, 262, 294, 0,
        330, 0,   330, 330, 330, 0,
        330, 0,   294, 330, 349, 0,
        247, 0,   294, 0,   262, 0,
        262, 0,   0,   0,   0,   0
      ],
      bajo: [
        131, 0, 196, 0, 196, 0,
        131, 0, 196, 0, 196, 0,
        131, 0, 165, 0, 165, 0,
        147, 0, 196, 0, 196, 0,
        98,  0, 147, 0, 131, 0,
        131, 0, 196, 0, 196, 0,
        131, 0, 165, 0, 165, 0,
        175, 0, 220, 0, 220, 0,
        147, 0, 196, 0, 196, 0,
        131, 0, 196, 0, 196, 0,
        131, 0, 196, 0, 196, 0,
        131, 0, 165, 0, 165, 0,
        147, 0, 196, 0, 196, 0,
        98,  0, 147, 0, 131, 0,
        131, 0, 196, 0, 131, 0
      ],
      ritmo: [1, 0, 0, 0, 0, 0],
      tipoRitmo: 'campana'
    }
  });

  // --- FICHAS VISUALES ---
  Sprites.registrarFichas({
    luci: {
      altura: 22,
      fondoRetrato: '#3b1f33',
      piel: '#f3c3a8',
      pielSombra: '#d69d81',
      pielLuz: '#ffdecb',
      pelo: '#5c3d2e',
      peloLuz: '#855a44',
      peinado: 'largoOndulado',
      boina: '#1f2438',
      boinaLuz: '#353e5e',
      camisa: '#c92632',
      camisaSombra: '#991a24',
      camisaNavidad: true,
      pantalon: '#1b2030',
      zapatos: '#2b1d1b',
      esNino: false
    },
    kevin: {
      altura: 24,
      fondoRetrato: '#1e3547',
      piel: '#f2c7ac',
      pielSombra: '#d1a184',
      pielLuz: '#ffe0cc',
      pelo: '#4d3729',
      peloLuz: '#755642',
      peinado: 'copete',
      camisa: '#c92632',
      camisaSombra: '#991a24',
      cuelloNegro: true,
      camisaNavidad: true,
      relojAmarillo: true,
      pantalon: '#3d6394',
      zapatos: '#25262e',
      esNino: false
    },
    adrian: {
      altura: 16,
      fondoRetrato: '#233a42',
      piel: '#f5ccb2',
      pielSombra: '#d6a689',
      pielLuz: '#ffe4d1',
      pelo: '#806244',
      peloLuz: '#ab8660',
      peinado: 'flequillo',
      camisa: '#cc9131',
      camisaSombra: '#a16f1f',
      pantalon: '#2b384f',
      zapatos: '#262121',
      esNino: true
    }
  });

  // --- DIÁLOGOS ---
  Historia.registrarDialogos({
    paris_luci: [
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'feliz',
        texto: '¡Luci! ¡Qué frío hace aquí! Crucé el océano porque estoy casi seguro de que este regalo es para ti.'
      },
      {
        quien: 'Lucianna',
        retrato: 'luci',
        voz: 'luci',
        emocion: 'enojado',
        poseNpc: 'enojado',
        texto: 'Pardon ?! Qui es-tu ? Éloigne-toi de moi tout de suite !',
        traduccion: '"¿Perdón? ¿Quién eres tú? ¡Aléjate de mí de inmediato!"'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'sorprendido',
        poseJavi: 'sorprendido',
        texto: '¿Cómo que quién soy, Luci? ¡Soy yo, Javi! Te traje tu regalo del amigo secreto...'
      },
      {
        quien: 'Lucianna',
        retrato: 'luci',
        voz: 'luci',
        emocion: 'enojado',
        poseNpc: 'enojado',
        texto: "Non, non et NON ! Je n'accepte RIEN des mendiants ! ...Aunque esa cajita se ve buena.",
        traduccion: '"¡No, no y NO! ¡No acepto NADA de mendigos! ...Aunque esa cajita se ve buena."'
      },
      {
        quien: 'Lucianna',
        retrato: 'luci',
        voz: 'luci',
        emocion: 'risa',
        poseNpc: 'feliz',
        poseJavi: 'enojado',
        cinematicaAntes: 'luci_robo_persecucion',
        texto: "¡Tas' robao chamo! Ahora este regalo es mío, merci beaucoup !",
        traduccion: '"¡Estás robado, chamo! Ahora este regalo es mío, ¡muchas gracias!"'
      },
      {
        quien: 'Javier',
        retrato: 'javi',
        voz: 'javi',
        emocion: 'enojado',
        poseJavi: 'enojado',
        texto: '¿Qué?! ¡¿Cómo que "tas\' robao"?! Según tu sorteíto manipulado, este año no había robo de regalos. Así que no vengas tú con tu cuerpo e\' yuca.'
      },
      {
        quien: 'Lucianna',
        retrato: 'luci',
        voz: 'luci',
        emocion: 'enojado',
        poseNpc: 'enojado',
        texto: "Allez, ouste ! C'est moi qui fais les règles ici !",
        traduccion: '"¡Vamos, fuera! ¡Aquí las reglas las pongo yo!"',
        opciones: [
          {
            texto: '1. Golpear a Luci y lanzarla a la fuente.',
            efecto: {
              flag: 'luci_fuente',
              valorFlag: true,
              flagsExtra: { luci_resuelto: true },
              evento: 'luci_a_la_fuente'
            },
            siguiente: [
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'feliz',
                poseJavi: 'feliz',
                poseNpc: 'alAgua',
                texto: '¡Lo siento, prima, pero este paquete me costó cruzar el Atlántico! ¡Directo a la fuente!'
              },
              {
                quien: 'Lucianna',
                retrato: 'luci',
                voz: 'luci',
                emocion: 'mojado',
                poseNpc: 'alAgua',
                texto: "Aaaah !! C'est GLACIAL !! Mon pull de Noël ! Tu es fou, Javi !!",
                traduccion: '"¡¡Aaaah!! ¡¡Está HELADA!! ¡Mi suéter de Navidad! ¡¡Estás loco, Javi!!"'
              },
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'risa',
                poseNpc: 'alAgua',
                texto: 'Regalo recuperado. Qué refrescante el turismo en París... Mejor hablo con Kevin y Adrián allá adelante.'
              }
            ]
          },
          {
            texto: '2. Quitar el regalo amablemente y seguir con tu camino.',
            efecto: {
              flag: 'luci_fuente',
              valorFlag: false,
              flagsExtra: { luci_resuelto: true },
              evento: 'javi_recupera_regalo',
              sonido: 'opcion'
            },
            siguiente: [
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'serio',
                texto: 'Con permiso, Luci... *le quita la caja con calma*. Lástima, prima, pero hoy no coronaste.'
              },
              {
                quien: 'Lucianna',
                retrato: 'luci',
                voz: 'luci',
                emocion: 'enojado',
                poseNpc: 'enojado',
                texto: "Hmph ! Allez, ouste ! Va chercher quelqu'un d'autre ! Mon chocolat chaud refroidit !",
                traduccion: '"¡Hmph! ¡Vamos, fuera! ¡Ve a buscar a otra persona! ¡Se me enfría el chocolate caliente!"'
              },
              {
                quien: 'Javier',
                retrato: 'javi',
                voz: 'javi',
                emocion: 'nervioso',
                poseJavi: 'nervioso',
                texto: 'Sobreviví al modo parisino sin heridos. Mejor hablo con Kevin y Adrián allá adelante.'
              }
            ]
          }
        ]
      }
    ],

    paris_kevin: (flags) => {
      if (!flags.luci_resuelto) {
        return [
          {
            quien: 'Kevin',
            retrato: 'kevin',
            voz: 'kevin',
            emocion: 'feliz',
            noMarcarHablado: true,
            texto: '¡Hey Javi! Qué bueno verte por aquí. Habla primero con Luci allá atrás... hoy amaneció en modo parisino intenso.'
          }
        ];
      }
      if (flags.luci_fuente) {
        return [
          {
            quien: 'Kevin',
            retrato: 'kevin',
            voz: 'kevin',
            emocion: 'risa',
            poseNpc: 'feliz',
            texto: '¡Jajaja, no puede ser, Javi! ¡De verdad mandaste a Luci directo a la fuente! Cuando se le quite el frío nos regaña a los dos.'
          },
          {
            quien: 'Javier',
            retrato: 'javi',
            voz: 'javi',
            emocion: 'nervioso',
            texto: 'En mi defensa, me dijo mendigo en francés y me quiso robar el regalo. Oye, ¿Adrián podrá leer algo más en la caja?'
          },
          {
            quien: 'Kevin',
            retrato: 'kevin',
            voz: 'kevin',
            emocion: 'feliz',
            texto: 'Habla con él aquí al lado, ese muchacho tiene vista de águila.'
          }
        ];
      }
      return [
        {
          quien: 'Kevin',
          retrato: 'kevin',
          voz: 'kevin',
          emocion: 'risa',
          poseNpc: 'feliz',
          texto: '¡Jajaja, tranquilo Javi! Cuando a Luci le da el modo parisino no hay quien la pare. Bien ahí con esa paciencia.'
        },
        {
          quien: 'Javier',
          retrato: 'javi',
          voz: 'javi',
          emocion: 'nervioso',
          texto: 'Me dijo mendigo en francés y hasta me quería robar el regalo. Oye, ¿Adrián podrá leer algo más en la caja?'
        },
        {
          quien: 'Kevin',
          retrato: 'kevin',
          voz: 'kevin',
          emocion: 'feliz',
          texto: 'Habla con él aquí al lado, ese muchacho tiene vista de águila.'
        }
      ];
    },

    paris_adrian: (flags) => {
      if (!flags.luci_resuelto) {
        return [
          {
            quien: 'Adrián',
            retrato: 'adrian',
            voz: 'adrian',
            emocion: 'feliz',
            noMarcarHablado: true,
            texto: '¡Bonjour, primo Javi! Qué alegría verte... pero primero ve a hablar con mi mamá allá atrás, ¡te está buscando!'
          }
        ];
      }
      return [
        {
          quien: 'Adrián',
          retrato: 'adrian',
          voz: 'adrian',
          emocion: 'feliz',
          poseNpc: 'feliz',
          texto: '¡Bonjour, primo Javi! Qué alegría verte aquí en Paguís.'
        },
        {
          quien: 'Javier',
          retrato: 'javi',
          voz: 'javi',
          emocion: 'normal',
          texto: '¡Hola, Adrián! Oye, tú que tienes vista de águila, ¿me ayudas a leer esta etiqueta? Se corrió la tinta y ya yo no veo nada.'
        },
        {
          quien: 'Adrián',
          retrato: 'adrian',
          voz: 'adrian',
          emocion: 'serio',
          efecto: { flag: 'pista_merida', sonido: 'pista' },
          texto: 'A veg, primo... mmm, c\'est bizarre, aquí no habla de croissants. Abajito dice: "Montañas bien altas, neblina y pastelitos andinos".'
        },
        {
          quien: 'Javier',
          retrato: 'javi',
          voz: 'javi',
          emocion: 'sorprendido',
          poseJavi: 'sorprendido',
          texto: '¿Qué?! ¡¿Montañas, neblina y pastelitos andinos?! ¡Crucé todo el Atlántico por gusto!'
        },
        {
          quien: 'Kevin',
          retrato: 'kevin',
          voz: 'kevin',
          emocion: 'risa',
          texto: 'Jajaja, te toca devolverte a Venezuela, Javi. ¡Eso grita Mérida por todos lados!'
        },
        {
          quien: 'Adrián',
          retrato: 'adrian',
          voz: 'adrian',
          emocion: 'feliz',
          poseNpc: 'pelea',
          efecto: { sonido: 'pelea' },
          texto: 'Primo Javi, antes de irte, ¿no quieres venir a jugar Strilfaitere en mi PS? Mi papá no ve vida.'
        },
        {
          quien: 'Kevin',
          retrato: 'kevin',
          voz: 'kevin',
          emocion: 'nervioso',
          texto: '¡Ey! Eso fue porque el control estaba malo...'
        },
        {
          quien: 'Javier',
          retrato: 'javi',
          voz: 'javi',
          emocion: 'feliz',
          texto: 'Me encantaría, pero tengo que salir volando para Mérida antes de que se haga más tarde. ¡Quedamos pendientes para la próxima!'
        },
        {
          quien: 'Adrián',
          retrato: 'adrian',
          voz: 'adrian',
          emocion: 'feliz',
          poseNpc: 'hadouken',
          efecto: { sonido: 'hadouken_carga', alCerrar: 'hadouken_a_merida' },
          texto: '¿Salir volando? ¡Yo te ayudo, primo!'
        }
      ];
    }
  });

  // --- REPETICIONES ---
  Historia.registrarRepeticiones({
    paris_luci: (flags) => {
      if (flags.luci_fuente) {
        return [
          {
            quien: 'Lucianna',
            retrato: 'luci',
            voz: 'luci',
            emocion: 'mojado',
            poseNpc: 'alAgua',
            texto: "Brrr... Encore toi ?! J'ai tellement froid ! Va voir Kevin et Adrián !",
            traduccion: '"Brrr... ¿Otra vez tú?! ¡Tengo muchísimo frío! ¡Ve con Kevin y Adrián!"'
          }
        ];
      }
      return [
        {
          quien: 'Lucianna',
          retrato: 'luci',
          voz: 'luci',
          emocion: 'enojado',
          poseNpc: 'enojado',
          texto: 'Encore toi ?! Va voir Kevin et Adrián !',
          traduccion: '"¿Otra vez tú?! ¡Ve a buscar a Kevin y Adrián allá adelante!"'
        }
      ];
    },
    paris_kevin: (flags) => [
      {
        quien: 'Kevin',
        retrato: 'kevin',
        voz: 'kevin',
        emocion: 'feliz',
        texto: flags.pista_merida
          ? '¿Olvidaste algo, Javi? ¡El vuelo a Mérida te espera!'
          : '¿Olvidaste algo, Javi? Habla con Adrián aquí al lado, él tiene vista de águila.'
      }
    ],
    paris_adrian: [
      {
        quien: 'Adrián',
        retrato: 'adrian',
        voz: 'adrian',
        emocion: 'feliz',
        texto: '¿Olvidaste algo, primo Javi? ¡A volar para Mérida!'
      }
    ]
  });
})();