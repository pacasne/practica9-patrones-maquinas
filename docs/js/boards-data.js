(function (global) {
  'use strict';

  const DESCRIPTORS = ['forma', 'color', 'tamano', 'grosor'];

  function cycle(arr) {
    const map = {};
    for (let i = 0; i < arr.length; i++) {
      map[arr[i]] = [arr[(i + 1) % arr.length]];
    }
    return map;
  }

  function swap(a, b) {
    return { [a]: [b], [b]: [a] };
  }

  function doubleSwap(a1, a2, b1, b2) {
    return { [a1]: [a2], [a2]: [a1], [b1]: [b2], [b2]: [b1] };
  }

  const SIZE_SWAP = swap('grande', 'pequeno');
  const THICK_SWAP = swap('grueso', 'delgado');

  // Paleta accesible para daltónicos (Okabe-Ito adaptada: sin rojo/verde/marrón juntos)
  const CB_BLUE = '#0072B2';
  const CB_ORANGE = '#E68A00';
  const CB_MAGENTA = '#B83280';
  const CB_BLACK = '#1E293B';

  function isStepValid(rule, inBlock, outBlock) {
    if (!rule || !inBlock || !outBlock) return false;
    for (const d of DESCRIPTORS) {
      if (rule[d]) {
        const allowed = rule[d][inBlock[d]];
        if (!allowed || !allowed.includes(outBlock[d])) {
          return false;
        }
      } else if (inBlock[d] !== outBlock[d]) {
        return false;
      }
    }
    return true;
  }

  function getValidOutputs(rule, inBlock, allBlocks) {
    return allBlocks.filter((b) => isStepValid(rule, inBlock, b));
  }

  const BOARDS = [
    {
      id: 'tablero1',
      number: 1,
      title: 'Tablero 1 · Dos cadenas lineales (con pieza inicial)',
      type: 'Cadena lineal',
      layout: 'linear-2x3',
      chains: [
        {
          id: 'c25-top',
          label: 'Cadena superior',
          fixedInput: { forma: 'rectangulo', color: 'amarillo', tamano: 'grande', grosor: 'grueso', allowThicknessToggle: true },
          machines: [
            {
              rule: { color: cycle(['rojo', 'amarillo', 'azul']) },
              visual: [{ kind: 'color-cycle', order: ['rojo', 'amarillo', 'azul'] }]
            },
            {
              rule: { tamano: SIZE_SWAP },
              visual: [{ kind: 'size-swap', left: 'grande', right: 'pequeno' }]
            },
            {
              rule: { grosor: THICK_SWAP },
              visual: [{ kind: 'thick-swap', left: 'grueso', right: 'delgado' }]
            }
          ]
        },
        {
          id: 'c25-bot',
          label: 'Cadena inferior',
          fixedInput: { forma: 'triangulo', color: 'rojo', tamano: 'grande', grosor: 'grueso', allowThicknessToggle: true },
          machines: [
            {
              rule: { forma: cycle(['triangulo', 'cuadrado', 'circulo', 'rectangulo']) },
              visual: [{ kind: 'shape-cycle4', tl: 'cuadrado', tr: 'triangulo', br: 'rectangulo', bl: 'circulo', dir: 'ccw' }]
            },
            {
              rule: { color: cycle(['azul', 'amarillo', 'rojo']) },
              visual: [{ kind: 'color-cycle', order: ['azul', 'amarillo', 'rojo'] }]
            },
            {
              rule: { tamano: SIZE_SWAP },
              visual: [{ kind: 'size-swap', left: 'pequeno', right: 'grande' }]
            }
          ]
        }
      ]
    },
    {
      id: 'tablero2',
      number: 2,
      title: 'Tablero 2 · Cadena de 6 máquinas (con inversas)',
      type: 'Cadena de 6 máquinas',
      layout: 'u-6',
      machines: [
        {
          rule: { forma: cycle(['cuadrado', 'triangulo', 'circulo', 'rectangulo']) },
          visual: [{ kind: 'shape-cycle4', tl: 'cuadrado', tr: 'triangulo', br: 'circulo', bl: 'rectangulo', dir: 'cw' }]
        },
        {
          rule: { color: cycle(['rojo', 'amarillo', 'azul']) },
          visual: [{ kind: 'color-cycle', order: ['rojo', 'amarillo', 'azul'] }]
        },
        {
          rule: { forma: doubleSwap('triangulo', 'rectangulo', 'cuadrado', 'circulo') },
          visual: [{ kind: 'shape-pairs', p1: ['triangulo', 'rectangulo'], p2: ['cuadrado', 'circulo'] }]
        },
        {
          rule: { grosor: THICK_SWAP },
          visual: [{ kind: 'thick-swap', left: 'grueso', right: 'delgado' }]
        },
        {
          rule: { color: cycle(['amarillo', 'rojo', 'azul']) },
          visual: [{ kind: 'color-cycle-ccw', order: ['rojo', 'amarillo', 'azul'] }]
        },
        {
          rule: { forma: doubleSwap('rectangulo', 'cuadrado', 'triangulo', 'circulo') },
          visual: [{ kind: 'shape-pairs', p1: ['rectangulo', 'cuadrado'], p2: ['triangulo', 'circulo'] }]
        }
      ]
    },
    {
      id: 'tablero3',
      number: 3,
      title: 'Tablero 3 · Dos cadenas lineales libres',
      type: 'Cadena lineal',
      layout: 'linear-2x3',
      chains: [
        {
          id: 'c27-top',
          label: 'Cadena superior',
          fixedInput: null,
          machines: [
            {
              rule: { color: cycle(['rojo', 'amarillo', 'azul']) },
              visual: [{ kind: 'color-cycle', order: ['rojo', 'amarillo', 'azul'] }]
            },
            {
              rule: { forma: doubleSwap('circulo', 'triangulo', 'cuadrado', 'rectangulo') },
              visual: [{ kind: 'shape-pairs-vert', p1: ['circulo', 'triangulo'], p2: ['cuadrado', 'rectangulo'] }]
            },
            {
              rule: { tamano: SIZE_SWAP },
              visual: [{ kind: 'size-swap', left: 'grande', right: 'pequeno' }]
            }
          ]
        },
        {
          id: 'c27-bot',
          label: 'Cadena inferior',
          fixedInput: null,
          machines: [
            {
              rule: { grosor: THICK_SWAP },
              visual: [{ kind: 'thick-swap', left: 'grueso', right: 'delgado' }]
            },
            {
              rule: { forma: cycle(['circulo', 'triangulo', 'rectangulo', 'cuadrado']) },
              visual: [{ kind: 'shape-cycle4', tl: 'triangulo', tr: 'circulo', br: 'cuadrado', bl: 'rectangulo', dir: 'ccw' }]
            },
            {
              rule: { tamano: SIZE_SWAP },
              visual: [{ kind: 'size-swap', left: 'pequeno', right: 'grande' }]
            }
          ]
        }
      ]
    },
    {
      id: 'tablero4',
      number: 4,
      title: 'Tablero 4 · Cadena de 6 máquinas',
      type: 'Cadena de 6 máquinas',
      layout: 'u-6',
      machines: [
        {
          rule: { forma: doubleSwap('circulo', 'triangulo', 'cuadrado', 'rectangulo') },
          visual: [{ kind: 'shape-pairs', p1: ['circulo', 'triangulo'], p2: ['cuadrado', 'rectangulo'] }]
        },
        {
          rule: { tamano: SIZE_SWAP },
          visual: [{ kind: 'size-swap', left: 'pequeno', right: 'grande' }]
        },
        {
          rule: { forma: cycle(['circulo', 'cuadrado', 'rectangulo', 'triangulo']) },
          visual: [{ kind: 'shape-cycle4', tl: 'circulo', tr: 'cuadrado', br: 'rectangulo', bl: 'triangulo', dir: 'cw' }]
        },
        {
          rule: { grosor: THICK_SWAP },
          visual: [{ kind: 'thick-swap', left: 'grueso', right: 'delgado' }]
        },
        {
          rule: { forma: doubleSwap('circulo', 'cuadrado', 'triangulo', 'rectangulo') },
          visual: [{ kind: 'shape-pairs', p1: ['circulo', 'cuadrado'], p2: ['triangulo', 'rectangulo'] }]
        },
        {
          rule: { color: cycle(['rojo', 'amarillo', 'azul']) },
          visual: [{ kind: 'color-cycle', order: ['rojo', 'amarillo', 'azul'] }]
        }
      ]
    },
    {
      id: 'tablero5',
      number: 5,
      title: 'Tablero 5 · Circuito cerrado de 7 estaciones',
      type: 'Circuito cerrado',
      layout: 'cycle',
      legend: [
        {
          arrowColor: CB_BLUE,
          label: 'Flecha azul: Forma',
          visual: { kind: 'shape-cycle4', tl: 'triangulo', tr: 'cuadrado', br: 'circulo', bl: 'rectangulo', dir: 'cw' }
        },
        {
          arrowColor: CB_ORANGE,
          label: 'Flecha naranja: Color',
          visual: { kind: 'color-cycle', order: ['rojo', 'amarillo', 'azul'] }
        }
      ],
      rulesByColor: {
        blue: { forma: cycle(['triangulo', 'cuadrado', 'circulo', 'rectangulo']) },
        orange: { color: cycle(['rojo', 'amarillo', 'azul']) }
      },
      nodes: [
        { x: 380, y: 120 },
        { x: 590, y: 110 },
        { x: 750, y: 195 },
        { x: 770, y: 345 },
        { x: 595, y: 455 },
        { x: 380, y: 440 },
        { x: 350, y: 280 }
      ],
      edges: [
        { from: 0, to: 1, colorKey: 'blue', stroke: CB_BLUE },
        { from: 1, to: 2, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 2, to: 3, colorKey: 'blue', stroke: CB_BLUE },
        { from: 3, to: 4, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 4, to: 5, colorKey: 'blue', stroke: CB_BLUE },
        { from: 5, to: 6, colorKey: 'blue', stroke: CB_BLUE },
        { from: 6, to: 0, colorKey: 'orange', stroke: CB_ORANGE }
      ]
    },
    {
      id: 'tablero6',
      number: 6,
      title: 'Tablero 6 · Circuito en espiral de 10 estaciones',
      type: 'Circuito cerrado',
      layout: 'cycle',
      legend: [
        {
          arrowColor: CB_ORANGE,
          label: 'Flecha naranja: Color',
          visual: { kind: 'color-cycle', order: ['azul', 'amarillo', 'rojo'] }
        },
        {
          arrowColor: CB_MAGENTA,
          label: 'Flecha magenta: Tamaño',
          visual: { kind: 'size-swap', left: 'grande', right: 'pequeno' }
        },
        {
          arrowColor: CB_BLACK,
          label: 'Flecha negra: Grosor',
          visual: { kind: 'thick-swap', left: 'grueso', right: 'delgado' }
        }
      ],
      rulesByColor: {
        orange: { color: cycle(['azul', 'amarillo', 'rojo']) },
        magenta: { tamano: SIZE_SWAP },
        black: { grosor: THICK_SWAP }
      },
      nodes: [
        { x: 345, y: 115 },
        { x: 540, y: 95 },
        { x: 720, y: 115 },
        { x: 810, y: 235 },
        { x: 645, y: 270 },
        { x: 530, y: 345 },
        { x: 775, y: 375 },
        { x: 675, y: 485 },
        { x: 390, y: 465 },
        { x: 320, y: 295 }
      ],
      edges: [
        { from: 0, to: 1, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 1, to: 2, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 2, to: 3, colorKey: 'magenta', stroke: CB_MAGENTA },
        { from: 3, to: 4, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 4, to: 5, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 5, to: 6, colorKey: 'black', stroke: CB_BLACK },
        { from: 6, to: 7, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 7, to: 8, colorKey: 'magenta', stroke: CB_MAGENTA },
        { from: 8, to: 9, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 9, to: 0, colorKey: 'black', stroke: CB_BLACK }
      ]
    },
    {
      id: 'tablero7',
      number: 7,
      title: 'Tablero 7 · Circuito cerrado de 11 estaciones (4 operadores)',
      type: 'Circuito cerrado',
      layout: 'cycle',
      legend: [
        {
          arrowColor: CB_BLUE,
          label: 'Flecha azul: Forma',
          visual: { kind: 'shape-cycle4', tl: 'circulo', tr: 'cuadrado', br: 'rectangulo', bl: 'triangulo', dir: 'cw' }
        },
        {
          arrowColor: CB_ORANGE,
          label: 'Flecha naranja: Color',
          visual: { kind: 'color-cycle', order: ['amarillo', 'rojo', 'azul'] }
        },
        {
          arrowColor: CB_MAGENTA,
          label: 'Flecha magenta: Tamaño',
          visual: { kind: 'size-swap', left: 'grande', right: 'pequeno' }
        },
        {
          arrowColor: CB_BLACK,
          label: 'Flecha negra: Grosor',
          visual: { kind: 'thick-swap', left: 'grueso', right: 'delgado' }
        }
      ],
      rulesByColor: {
        blue: { forma: cycle(['circulo', 'cuadrado', 'rectangulo', 'triangulo']) },
        orange: { color: cycle(['amarillo', 'rojo', 'azul']) },
        magenta: { tamano: SIZE_SWAP },
        black: { grosor: THICK_SWAP }
      },
      nodes: [
        { x: 375, y: 120 },
        { x: 310, y: 265 },
        { x: 315, y: 420 },
        { x: 430, y: 315 },
        { x: 525, y: 210 },
        { x: 615, y: 315 },
        { x: 660, y: 450 },
        { x: 785, y: 385 },
        { x: 800, y: 235 },
        { x: 745, y: 100 },
        { x: 560, y: 95 }
      ],
      edges: [
        { from: 0, to: 1, colorKey: 'black', stroke: CB_BLACK },
        { from: 1, to: 2, colorKey: 'blue', stroke: CB_BLUE },
        { from: 2, to: 3, colorKey: 'magenta', stroke: CB_MAGENTA },
        { from: 3, to: 4, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 4, to: 5, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 5, to: 6, colorKey: 'magenta', stroke: CB_MAGENTA },
        { from: 6, to: 7, colorKey: 'blue', stroke: CB_BLUE },
        { from: 7, to: 8, colorKey: 'black', stroke: CB_BLACK },
        { from: 8, to: 9, colorKey: 'blue', stroke: CB_BLUE },
        { from: 9, to: 10, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 10, to: 0, colorKey: 'blue', stroke: CB_BLUE }
      ]
    },
    {
      id: 'tablero8',
      number: 8,
      title: 'Tablero 8 · Circuito en doble espiral de 14 estaciones',
      type: 'Circuito cerrado',
      layout: 'cycle',
      legend: [
        {
          arrowColor: CB_BLUE,
          label: 'Flecha azul: Forma',
          visual: { kind: 'shape-cycle4', tl: 'triangulo', tr: 'circulo', br: 'cuadrado', bl: 'rectangulo', dir: 'cw' }
        },
        {
          arrowColor: CB_ORANGE,
          label: 'Flecha naranja: Color',
          visual: { kind: 'color-cycle', order: ['rojo', 'azul', 'amarillo'] }
        },
        {
          arrowColor: CB_MAGENTA,
          label: 'Flecha magenta: Tamaño',
          visual: { kind: 'size-swap', left: 'grande', right: 'pequeno' }
        }
      ],
      rulesByColor: {
        blue: { forma: cycle(['triangulo', 'circulo', 'cuadrado', 'rectangulo']) },
        orange: { color: cycle(['rojo', 'azul', 'amarillo']) },
        magenta: { tamano: SIZE_SWAP }
      },
      nodes: [
        { x: 350, y: 105 },
        { x: 515, y: 95 },
        { x: 675, y: 105 },
        { x: 795, y: 155 },
        { x: 690, y: 245 },
        { x: 530, y: 255 },
        { x: 525, y: 385 },
        { x: 660, y: 375 },
        { x: 820, y: 340 },
        { x: 795, y: 475 },
        { x: 590, y: 485 },
        { x: 400, y: 485 },
        { x: 315, y: 365 },
        { x: 315, y: 235 }
      ],
      edges: [
        { from: 0, to: 1, colorKey: 'magenta', stroke: CB_MAGENTA },
        { from: 1, to: 2, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 2, to: 3, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 3, to: 4, colorKey: 'blue', stroke: CB_BLUE },
        { from: 4, to: 5, colorKey: 'magenta', stroke: CB_MAGENTA },
        { from: 5, to: 6, colorKey: 'blue', stroke: CB_BLUE },
        { from: 6, to: 7, colorKey: 'magenta', stroke: CB_MAGENTA },
        { from: 7, to: 8, colorKey: 'blue', stroke: CB_BLUE },
        { from: 8, to: 9, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 9, to: 10, colorKey: 'magenta', stroke: CB_MAGENTA },
        { from: 10, to: 11, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 11, to: 12, colorKey: 'orange', stroke: CB_ORANGE },
        { from: 12, to: 13, colorKey: 'blue', stroke: CB_BLUE },
        { from: 13, to: 0, colorKey: 'orange', stroke: CB_ORANGE }
      ]
    },
    {
      id: 'tablero9',
      number: 9,
      title: 'Tablero 9 · Tres máquinas compuestas (doble regla)',
      type: 'Máquinas compuestas',
      layout: 'linear-3x1',
      chains: [
        {
          id: 'c33-1',
          label: 'Máquina superior (grosor + color)',
          fixedInput: null,
          machines: [
            {
              rule: {
                grosor: THICK_SWAP,
                color: cycle(['rojo', 'azul', 'amarillo'])
              },
              visual: [
                { kind: 'thick-swap', left: 'grueso', right: 'delgado' },
                { kind: 'color-cycle', order: ['rojo', 'azul', 'amarillo'] }
              ]
            }
          ]
        },
        {
          id: 'c33-2',
          label: 'Máquina central (forma + color no inyectivo)',
          fixedInput: null,
          machines: [
            {
              rule: {
                forma: doubleSwap('cuadrado', 'rectangulo', 'triangulo', 'circulo'),
                color: { rojo: ['azul'], amarillo: ['azul'], azul: ['amarillo'] }
              },
              visual: [
                { kind: 'shape-pairs', p1: ['cuadrado', 'rectangulo'], p2: ['triangulo', 'circulo'] },
                { kind: 'color-33mid' }
              ]
            }
          ]
        },
        {
          id: 'c33-3',
          label: 'Máquina inferior (relación multivaluada en forma + tamaño)',
          fixedInput: null,
          machines: [
            {
              rule: {
                forma: {
                  cuadrado: ['rectangulo', 'circulo'],
                  rectangulo: ['circulo'],
                  triangulo: ['circulo'],
                  circulo: ['circulo']
                },
                tamano: SIZE_SWAP
              },
              visual: [
                { kind: 'shape-33bot' },
                { kind: 'size-swap', left: 'grande', right: 'pequeno' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'tablero10',
      number: 10,
      title: 'Tablero 10 · Cadenas de máquinas compuestas',
      type: 'Máquinas compuestas',
      layout: 'linear-2-var',
      chains: [
        {
          id: 'c34-top',
          label: 'Cadena superior (2 máquinas compuestas)',
          fixedInput: null,
          machines: [
            {
              rule: {
                forma: {
                  cuadrado: ['triangulo'],
                  triangulo: ['circulo'],
                  circulo: ['cuadrado'],
                  rectangulo: ['rectangulo']
                },
                tamano: SIZE_SWAP
              },
              visual: [
                { kind: 'shape-34top-m1' },
                { kind: 'size-swap', left: 'grande', right: 'pequeno' }
              ]
            },
            {
              rule: {
                color: { amarillo: ['azul'], azul: ['amarillo'], rojo: ['rojo'] },
                grosor: THICK_SWAP
              },
              visual: [
                { kind: 'color-34top-m2' },
                { kind: 'thick-swap', left: 'grueso', right: 'delgado' }
              ]
            }
          ]
        },
        {
          id: 'c34-bot',
          label: 'Cadena inferior (3 máquinas)',
          fixedInput: null,
          machines: [
            {
              rule: { color: cycle(['azul', 'amarillo', 'rojo']) },
              visual: [{ kind: 'color-cycle', order: ['azul', 'amarillo', 'rojo'] }]
            },
            {
              rule: {
                forma: {
                  cuadrado: ['triangulo'],
                  rectangulo: ['triangulo'],
                  circulo: ['triangulo'],
                  triangulo: ['triangulo']
                },
                tamano: SIZE_SWAP
              },
              visual: [
                { kind: 'shape-34bot-m2' },
                { kind: 'size-swap', left: 'grande', right: 'pequeno' }
              ]
            },
            {
              rule: {
                color: { rojo: ['azul'], amarillo: ['azul'], azul: ['azul'] },
                grosor: THICK_SWAP
              },
              visual: [
                { kind: 'color-34bot-m3' },
                { kind: 'thick-swap', left: 'grueso', right: 'delgado' }
              ]
            }
          ]
        }
      ]
    }
  ];

  global.BoardsData = {
    DESCRIPTORS,
    BOARDS,
    isStepValid,
    getValidOutputs,
    getBoardById(id) {
      return BOARDS.find((b) => b.id === id) || BOARDS[0];
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
