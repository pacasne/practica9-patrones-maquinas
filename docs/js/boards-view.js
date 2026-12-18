(function (global) {
  'use strict';

  const COLOR_HEX = {
    rojo: '#dc2626',
    azul: '#2563eb',
    amarillo: '#facc15'
  };

  // Dibujo de iconos de operadores dentro de un rectángulo centrado en (cx, cy)
  function drawShapeOutline(shape, cx, cy, r) {
    if (shape === 'circulo') {
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#334155" stroke-width="1.8"/>`;
    }
    if (shape === 'cuadrado') {
      const s = r * 1.7;
      return `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" fill="none" stroke="#334155" stroke-width="1.8"/>`;
    }
    if (shape === 'rectangulo') {
      const w = r * 2.15;
      const h = r * 1.25;
      return `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="none" stroke="#334155" stroke-width="1.8"/>`;
    }
    if (shape === 'triangulo') {
      const w = r * 1.95;
      const h = r * 1.75;
      return `<polygon points="${cx},${cy - h * 0.55} ${cx + w / 2},${cy + h * 0.45} ${cx - w / 2},${cy + h * 0.45}" fill="none" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/>`;
    }
    return '';
  }

  function drawArrowLine(x1, y1, x2, y2, color = '#1e293b', sw = 2.2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const head = 6.5;
    const bx = x2 - ux * head;
    const by = y2 - uy * head;
    const px = -uy * (head * 0.55);
    const py = ux * (head * 0.55);
    return `
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>
      <polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${(bx + px).toFixed(1)},${(by + py).toFixed(1)} ${(bx - px).toFixed(1)},${(by - py).toFixed(1)}" fill="${color}"/>
    `;
  }

  function drawDoubleArrowsH(cx, cy, halfW = 11) {
    return (
      drawArrowLine(cx - halfW, cy - 4.5, cx + halfW, cy - 4.5, '#1e293b', 1.8) +
      drawArrowLine(cx + halfW, cy + 4.5, cx - halfW, cy + 4.5, '#1e293b', 1.8)
    );
  }

  function drawDoubleArrowsV(cx, cy, halfH = 10) {
    return (
      drawArrowLine(cx - 4.5, cy - halfH, cx - 4.5, cy + halfH, '#1e293b', 1.8) +
      drawArrowLine(cx + 4.5, cy + halfH, cx + 4.5, cy - halfH, '#1e293b', 1.8)
    );
  }

  function drawStickPerson(cx, cy, h, label) {
    const r = h * 0.16;
    const headY = cy - h * 0.36;
    const neckY = headY + r;
    const hipY = cy + h * 0.14;
    const footY = cy + h * 0.44;
    const armY = neckY + h * 0.12;
    return `
      <circle cx="${cx}" cy="${headY}" r="${r}" fill="none" stroke="#1e293b" stroke-width="1.6"/>
      <line x1="${cx}" y1="${neckY}" x2="${cx}" y2="${hipY}" stroke="#1e293b" stroke-width="1.6"/>
      <line x1="${cx - h * 0.24}" y1="${armY + h * 0.12}" x2="${cx}" y2="${armY}" stroke="#1e293b" stroke-width="1.6"/>
      <line x1="${cx + h * 0.24}" y1="${armY + h * 0.12}" x2="${cx}" y2="${armY}" stroke="#1e293b" stroke-width="1.6"/>
      <line x1="${cx}" y1="${hipY}" x2="${cx - h * 0.2}" y2="${footY}" stroke="#1e293b" stroke-width="1.6"/>
      <line x1="${cx}" y1="${hipY}" x2="${cx + h * 0.2}" y2="${footY}" stroke="#1e293b" stroke-width="1.6"/>
      <text x="${cx}" y="${footY + 12}" text-anchor="middle" font-size="9.5" fill="#475569">${label}</text>
    `;
  }

  function drawThicknessIcon(cx, cy, isThick, label) {
    if (isThick) {
      return `
        <path d="M ${cx - 10} ${cy - 22} Q ${cx} ${cy - 18} ${cx + 9} ${cy - 19} L ${cx + 9} ${cy + 19} Q ${cx} ${cy + 18} ${cx - 10} ${cy + 22} Z" fill="#111827"/>
        <text x="${cx}" y="${cy + 34}" text-anchor="middle" font-size="9.5" fill="#475569">${label}</text>
      `;
    }
    return `
      <path d="M ${cx - 2} ${cy - 21} L ${cx + 3} ${cy - 18} L ${cx + 3} ${cy + 18} L ${cx - 2} ${cy + 21} Z" fill="#111827"/>
      <text x="${cx}" y="${cy + 34}" text-anchor="middle" font-size="9.5" fill="#475569">${label}</text>
    `;
  }

  function drawColorSplash(cx, cy, colorName, r = 13) {
    const hex = COLOR_HEX[colorName] || '#94a3b8';
    return `
      <g transform="translate(${cx},${cy})">
        <path d="M ${-r * 0.85},${-r * 0.35} C ${-r * 1.1},${-r * 0.95} ${-r * 0.2},${-r * 1.15} ${r * 0.2},${-r * 0.8} C ${r * 0.8},${-r * 1.1} ${r * 1.15},${-r * 0.25} ${r * 0.8},${r * 0.2} C ${r * 1.05},${r * 0.85} ${r * 0.25},${r * 1.1} ${-r * 0.2},${r * 0.78} C ${-r * 0.85},${r * 1.05} ${-r * 1.15},${r * 0.25} ${-r * 0.85},${-r * 0.35} Z" fill="${hex}" stroke="rgba(15,23,42,0.18)" stroke-width="0.8"/>
      </g>
    `;
  }

  function drawSelfLoop(cx, cy, r = 9) {
    return `
      <path d="M ${cx + 2} ${cy - r} A ${r} ${r} 0 1 1 ${cx - r + 2} ${cy + 2}" fill="none" stroke="#1e293b" stroke-width="1.8"/>
      <polygon points="${cx - r + 2},${cy + 5} ${cx - r - 2},${cy - 2} ${cx - r + 6},${cy - 1}" fill="#1e293b"/>
    `;
  }

  function drawVisualSpec(spec, cx, cy, scale = 1) {
    if (!spec) return '';
    if (spec.kind === 'color-cycle' || spec.kind === 'color-cycle-ccw') {
      const [c1, c2, c3] = spec.order;
      const p1 = { x: cx - 22 * scale, y: cy - 12 * scale };
      const p2 = { x: cx + 22 * scale, y: cy - 12 * scale };
      const p3 = { x: cx, y: cy + 20 * scale };
      let out = drawColorSplash(p1.x, p1.y, c1, 11 * scale) +
        drawColorSplash(p2.x, p2.y, c2, 11 * scale) +
        drawColorSplash(p3.x, p3.y, c3, 11 * scale);
      if (spec.kind === 'color-cycle') {
        out += drawArrowLine(p1.x + 12 * scale, p1.y, p2.x - 12 * scale, p2.y, '#1e293b', 1.8);
        out += drawArrowLine(p2.x - 5 * scale, p2.y + 11 * scale, p3.x + 9 * scale, p3.y - 9 * scale, '#1e293b', 1.8);
        out += drawArrowLine(p3.x - 9 * scale, p3.y - 9 * scale, p1.x + 5 * scale, p1.y + 11 * scale, '#1e293b', 1.8);
      } else {
        out += drawArrowLine(p2.x - 12 * scale, p2.y, p1.x + 12 * scale, p1.y, '#1e293b', 1.8);
        out += drawArrowLine(p1.x + 5 * scale, p1.y + 11 * scale, p3.x - 9 * scale, p3.y - 9 * scale, '#1e293b', 1.8);
        out += drawArrowLine(p3.x + 9 * scale, p3.y - 9 * scale, p2.x - 5 * scale, p2.y + 11 * scale, '#1e293b', 1.8);
      }
      return out;
    }

    if (spec.kind === 'size-swap') {
      const leftH = spec.left === 'grande' ? 42 * scale : 24 * scale;
      const rightH = spec.right === 'grande' ? 42 * scale : 24 * scale;
      return (
        drawStickPerson(cx - 26 * scale, cy - 2, leftH, spec.left === 'grande' ? 'grande' : 'pequeño') +
        drawDoubleArrowsH(cx, cy, 10 * scale) +
        drawStickPerson(cx + 26 * scale, cy - 2, rightH, spec.right === 'grande' ? 'grande' : 'pequeño')
      );
    }

    if (spec.kind === 'thick-swap') {
      return (
        drawThicknessIcon(cx - 24 * scale, cy - 4, spec.left === 'grueso', spec.left === 'grueso' ? 'grueso' : 'delgado') +
        drawDoubleArrowsH(cx, cy - 4, 10 * scale) +
        drawThicknessIcon(cx + 24 * scale, cy - 4, spec.right === 'grueso', spec.right === 'grueso' ? 'grueso' : 'delgado')
      );
    }

    if (spec.kind === 'shape-cycle4') {
      const dx = 22 * scale;
      const dy = 20 * scale;
      const r = 10 * scale;
      let out =
        drawShapeOutline(spec.tl, cx - dx, cy - dy, r) +
        drawShapeOutline(spec.tr, cx + dx, cy - dy, r) +
        drawShapeOutline(spec.br, cx + dx, cy + dy, r) +
        drawShapeOutline(spec.bl, cx - dx, cy + dy, r);
      if (spec.dir === 'cw') {
        out += drawArrowLine(cx - dx + 13 * scale, cy - dy, cx + dx - 13 * scale, cy - dy, '#1e293b', 1.8);
        out += drawArrowLine(cx + dx, cy - dy + 12 * scale, cx + dx, cy + dy - 12 * scale, '#1e293b', 1.8);
        out += drawArrowLine(cx + dx - 13 * scale, cy + dy, cx - dx + 13 * scale, cy + dy, '#1e293b', 1.8);
        out += drawArrowLine(cx - dx, cy + dy - 12 * scale, cx - dx, cy - dy + 12 * scale, '#1e293b', 1.8);
      } else {
        out += drawArrowLine(cx + dx - 13 * scale, cy - dy, cx - dx + 13 * scale, cy - dy, '#1e293b', 1.8);
        out += drawArrowLine(cx - dx, cy - dy + 12 * scale, cx - dx, cy + dy - 12 * scale, '#1e293b', 1.8);
        out += drawArrowLine(cx - dx + 13 * scale, cy + dy, cx + dx - 13 * scale, cy + dy, '#1e293b', 1.8);
        out += drawArrowLine(cx + dx, cy + dy - 12 * scale, cx + dx, cy - dy + 12 * scale, '#1e293b', 1.8);
      }
      return out;
    }

    if (spec.kind === 'shape-pairs') {
      const dx = 25 * scale;
      const dy = 18 * scale;
      const r = 10 * scale;
      return (
        drawShapeOutline(spec.p1[0], cx - dx, cy - dy, r) +
        drawDoubleArrowsH(cx, cy - dy, 9 * scale) +
        drawShapeOutline(spec.p1[1], cx + dx, cy - dy, r) +
        drawShapeOutline(spec.p2[0], cx - dx, cy + dy, r) +
        drawDoubleArrowsH(cx, cy + dy, 9 * scale) +
        drawShapeOutline(spec.p2[1], cx + dx, cy + dy, r)
      );
    }

    if (spec.kind === 'shape-pairs-vert') {
      const dx = 22 * scale;
      const dy = 20 * scale;
      const r = 10 * scale;
      return (
        drawShapeOutline(spec.p1[0], cx - dx, cy - dy, r) +
        drawDoubleArrowsV(cx - dx, cy, 7 * scale) +
        drawShapeOutline(spec.p1[1], cx - dx, cy + dy, r) +
        drawShapeOutline(spec.p2[0], cx + dx, cy - dy, r) +
        drawDoubleArrowsV(cx + dx, cy, 7 * scale) +
        drawShapeOutline(spec.p2[1], cx + dx, cy + dy, r)
      );
    }

    if (spec.kind === 'color-33mid') {
      const pR = { x: cx - 22, y: cy - 12 };
      const pB = { x: cx + 22, y: cy - 12 };
      const pY = { x: cx, y: cy + 18 };
      return (
        drawColorSplash(pR.x, pR.y, 'rojo', 10) +
        drawColorSplash(pB.x, pB.y, 'azul', 10) +
        drawColorSplash(pY.x, pY.y, 'amarillo', 10) +
        drawArrowLine(pR.x + 12, pR.y, pB.x - 12, pB.y, '#1e293b', 1.8) +
        drawArrowLine(pY.x + 4, pY.y - 11, pB.x - 9, pB.y + 8, '#1e293b', 1.8) +
        drawArrowLine(pB.x - 3, pB.y + 11, pY.x + 10, pY.y - 8, '#1e293b', 1.8)
      );
    }

    if (spec.kind === 'shape-33bot') {
      const s = { x: cx - 22, y: cy - 17 };
      const r = { x: cx + 22, y: cy - 17 };
      const t = { x: cx - 22, y: cy + 17 };
      const c = { x: cx + 22, y: cy + 17 };
      return (
        drawShapeOutline('cuadrado', s.x, s.y, 9) +
        drawShapeOutline('rectangulo', r.x, r.y, 9) +
        drawShapeOutline('triangulo', t.x, t.y, 9) +
        drawShapeOutline('circulo', c.x, c.y, 9) +
        drawArrowLine(s.x + 11, s.y, r.x - 12, r.y, '#1e293b', 1.7) +
        drawArrowLine(s.x + 10, s.y + 9, c.x - 10, c.y - 9, '#1e293b', 1.7) +
        drawArrowLine(r.x, r.y + 9, c.x, c.y - 11, '#1e293b', 1.7) +
        drawArrowLine(t.x + 12, t.y, c.x - 11, c.y, '#1e293b', 1.7) +
        drawSelfLoop(c.x + 10, c.y + 9, 7)
      );
    }

    if (spec.kind === 'shape-34top-m1') {
      const t = { x: cx - 22, y: cy - 18 };
      const c = { x: cx + 22, y: cy - 18 };
      const s = { x: cx - 22, y: cy + 16 };
      const r = { x: cx + 22, y: cy + 16 };
      return (
        drawShapeOutline('triangulo', t.x, t.y, 9) +
        drawShapeOutline('circulo', c.x, c.y, 9) +
        drawShapeOutline('cuadrado', s.x, s.y, 9) +
        drawShapeOutline('rectangulo', r.x, r.y, 9) +
        drawArrowLine(s.x, s.y - 10, t.x, t.y + 10, '#1e293b', 1.7) +
        drawArrowLine(t.x + 12, t.y, c.x - 11, c.y, '#1e293b', 1.7) +
        drawArrowLine(c.x - 10, c.y + 8, s.x + 10, s.y - 8, '#1e293b', 1.7) +
        drawSelfLoop(r.x + 10, r.y + 8, 7)
      );
    }

    if (spec.kind === 'color-34top-m2') {
      const pY = { x: cx - 22, y: cy - 12 };
      const pB = { x: cx + 22, y: cy - 12 };
      const pR = { x: cx, y: cy + 16 };
      return (
        drawColorSplash(pY.x, pY.y, 'amarillo', 10) +
        drawColorSplash(pB.x, pB.y, 'azul', 10) +
        drawColorSplash(pR.x, pR.y, 'rojo', 10) +
        drawDoubleArrowsH(cx, cy - 12, 9) +
        drawSelfLoop(pR.x + 11, pR.y + 7, 7)
      );
    }

    if (spec.kind === 'shape-34bot-m2') {
      const s = { x: cx - 22, y: cy - 18 };
      const t = { x: cx + 22, y: cy - 18 };
      const r = { x: cx - 22, y: cy + 16 };
      const c = { x: cx + 22, y: cy + 16 };
      return (
        drawShapeOutline('cuadrado', s.x, s.y, 9) +
        drawShapeOutline('triangulo', t.x, t.y, 9) +
        drawShapeOutline('rectangulo', r.x, r.y, 9) +
        drawShapeOutline('circulo', c.x, c.y, 9) +
        drawArrowLine(s.x + 11, s.y, t.x - 12, t.y, '#1e293b', 1.7) +
        drawArrowLine(r.x + 11, r.y - 7, t.x - 10, t.y + 9, '#1e293b', 1.7) +
        drawArrowLine(c.x, c.y - 10, t.x, t.y + 10, '#1e293b', 1.7) +
        drawSelfLoop(t.x + 12, t.y + 2, 7)
      );
    }

    if (spec.kind === 'color-34bot-m3') {
      const pR = { x: cx - 22, y: cy - 14 };
      const pB = { x: cx + 22, y: cy - 14 };
      const pY = { x: cx, y: cy + 16 };
      return (
        drawColorSplash(pR.x, pR.y, 'rojo', 10) +
        drawColorSplash(pB.x, pB.y, 'azul', 10) +
        drawColorSplash(pY.x, pY.y, 'amarillo', 10) +
        drawArrowLine(pR.x + 12, pR.y, pB.x - 12, pB.y, '#1e293b', 1.7) +
        drawArrowLine(pY.x + 7, pY.y - 10, pB.x - 7, pB.y + 9, '#1e293b', 1.7) +
        drawSelfLoop(pB.x + 11, pB.y + 8, 7)
      );
    }
    return '';
  }

  function renderMachineVisual(visualArr, cx, cy, isLarge) {
    if (!visualArr || visualArr.length === 0) return '';
    if (visualArr.length === 1) {
      return drawVisualSpec(visualArr[0], cx, cy, isLarge ? 1.0 : 0.92);
    }
    // Dos reglas apiladas verticalmente
    return (
      drawVisualSpec(visualArr[0], cx, cy - 42, 0.85) +
      drawVisualSpec(visualArr[1], cx, cy + 44, 0.85)
    );
  }

  function renderSlotBox(slotId, x, y, w, h, block, options) {
    const opts = options || {};
    const status = opts.status || null; // 'ok' | 'err' | null
    const fixed = !!opts.fixed;
    const label = opts.label || '';

    let stroke = fixed ? '#334155' : '#94a3b8';
    let fill = fixed ? '#f1f5f9' : '#ffffff';
    let sw = fixed ? 2 : 1.8;
    let dash = fixed || block ? 'none' : '5 4';

    if (status === 'ok') {
      stroke = '#15803d';
      fill = '#dcfce7';
      sw = 2.8;
      dash = 'none';
    } else if (status === 'err') {
      stroke = '#b91c1c';
      fill = '#fee2e2';
      sw = 2.8;
      dash = 'none';
    }

    const cx = x + w / 2;
    const cy = y + h / 2;
    const blockSvg = block ? global.Dienes.renderBlockSvgInner(block, cx, cy, Math.min(w, h) * 0.72) : '';
    const clearBtn =
      block && !fixed
        ? `<g class="slot-clear-btn" data-clear-slot="${slotId}" transform="translate(${x + w - 12},${y + 12})">
             <circle cx="0" cy="0" r="8.5" fill="#fff" stroke="#cbd5e1" stroke-width="1"/>
             <text x="0" y="3.5" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">×</text>
           </g>`
        : '';

    return `
      <g class="slot-group ${fixed ? 'fixed' : ''}" data-slot-id="${slotId}">
        <rect class="slot-bg" x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="${dash}"/>
        ${label ? `<text x="${cx}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">${label}</text>` : ''}
        ${blockSvg}
        ${clearBtn}
      </g>
    `;
  }

  function renderCircleSlot(slotId, cx, cy, r, block, status) {
    let stroke = '#1e293b';
    let fill = '#ffffff';
    let sw = 2.6;
    if (status === 'ok') {
      stroke = '#15803d';
      fill = '#dcfce7';
      sw = 3.5;
    } else if (status === 'err') {
      stroke = '#b91c1c';
      fill = '#fee2e2';
      sw = 3.5;
    }
    const blockSvg = block ? global.Dienes.renderBlockSvgInner(block, cx, cy, r * 1.45) : '';
    const clearBtn = block
      ? `<g class="slot-clear-btn" data-clear-slot="${slotId}" transform="translate(${cx + r * 0.72},${cy - r * 0.72})">
           <circle cx="0" cy="0" r="8.5" fill="#fff" stroke="#cbd5e1" stroke-width="1"/>
           <text x="0" y="3.5" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">×</text>
         </g>`
      : '';
    return `
      <g class="slot-group" data-slot-id="${slotId}">
        <circle class="slot-bg" cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
        ${blockSvg}
        ${clearBtn}
      </g>
    `;
  }

  function createBoardsController() {
    const selectEl = document.getElementById('board-select');
    const badgeEl = document.getElementById('board-type-badge');
    const titleEl = document.getElementById('board-title');
    const extraEl = document.getElementById('board-extra-controls');
    const wrapEl = document.getElementById('board-svg-wrap');
    const statusEl = document.getElementById('board-status-banner');
    const paletteContainer = document.getElementById('boards-palette-container');

    const palette = global.Dienes.createDienesPalette(paletteContainer);

    const params = new URLSearchParams(window.location.search);
    const reqBoard = params.get('board');
    let currentBoard = reqBoard ? global.BoardsData.getBoardById(reqBoard) : global.BoardsData.BOARDS[0];
    // Estado por tablero: { slotId: blockId }
    const boardStates = {};
    // Grosor elegido para entradas prefijadas de Tablero 1
    const fixedThickness = { 'c25-top': 'grueso', 'c25-bot': 'grueso' };
    // Resultados de validación: { slotStatuses: {}, edgeStatuses: {} }
    let checkResult = null;

    global.BoardsData.BOARDS.forEach((b) => {
      selectEl.innerHTML += `<option value="${b.id}">${b.title}</option>`;
      boardStates[b.id] = {};
    });
    selectEl.value = currentBoard.id;

    function initFixedSlots(board) {
      if (board.id !== 'tablero1') return;
      board.chains.forEach((ch) => {
        const fi = ch.fixedInput;
        const blk = global.Dienes.findBlock({
          forma: fi.forma,
          color: fi.color,
          tamano: fi.tamano,
          grosor: fixedThickness[ch.id]
        });
        boardStates.tablero1[`${ch.id}-s0`] = blk.id;
      });
    }
    initFixedSlots(global.BoardsData.BOARDS[0]);

    function setBanner(type, html) {
      if (!html) {
        statusEl.className = 'status-banner hidden';
        statusEl.innerHTML = '';
        return;
      }
      statusEl.className = `status-banner ${type}`;
      statusEl.innerHTML = html;
    }

    function renderLinearBoard(board) {
      const isDoubleRule = board.id === 'tablero9' || board.id === 'tablero10';
      const rowH = isDoubleRule ? 210 : 165;
      const chains = board.chains;
      const maxMachines = Math.max(...chains.map((c) => c.machines.length));
      const slotW = 86;
      const slotH = 86;
      const machW = isDoubleRule ? 148 : 134;
      const machR = isDoubleRule ? 82 : 66;
      const startX = 24;
      const width = Math.max(760, startX * 2 + (maxMachines + 1) * slotW + maxMachines * machW + 30);
      const height = chains.length * rowH + 24;

      let svgParts = [];

      chains.forEach((ch, rowIdx) => {
        const cy = 20 + rowIdx * rowH + rowH / 2;
        const tubeH = 98;
        const topY = cy - tubeH / 2;
        const botY = cy + tubeH / 2;
        const nM = ch.machines.length;

        // Etiquetas entrada / salida y tubo continuo con cámaras circulares
        let x = startX;
        svgParts.push(`<text x="${x + 12}" y="${topY - 8}" font-size="12" font-weight="700" fill="#334155">entrada</text>`);

        for (let i = 0; i < nM; i++) {
          const sx = x;
          const mx = x + slotW + machW / 2;
          const nextSx = x + slotW + machW;

          // Paredes del tubo antes de la máquina + cámara circular con muesca angular
          const notchX = sx + slotW + 24;
          const circleJoinL = mx - machR * 0.72;
          const circleJoinR = mx + machR * 0.72;

          svgParts.push(`
            <path d="M ${sx} ${topY} L ${circleJoinL} ${topY} A ${machR} ${machR} 0 0 1 ${circleJoinR} ${topY} L ${nextSx} ${topY}" fill="none" stroke="#1e293b" stroke-width="2.4"/>
            <path d="M ${sx} ${botY} L ${circleJoinL} ${botY} A ${machR} ${machR} 0 0 0 ${circleJoinR} ${botY} L ${nextSx} ${botY}" fill="none" stroke="#1e293b" stroke-width="2.4"/>
            <polyline points="${circleJoinL},${topY} ${notchX},${cy} ${circleJoinL},${botY}" fill="none" stroke="#1e293b" stroke-width="2.2"/>
            <polyline points="${circleJoinR},${topY} ${circleJoinR + 12},${cy} ${circleJoinR},${botY}" fill="none" stroke="#1e293b" stroke-width="2.2"/>
          `);

          // Visual de la máquina
          svgParts.push(renderMachineVisual(ch.machines[i].visual, mx + 4, cy, isDoubleRule));
          x = nextSx;
        }

        // Último tramo de salida
        svgParts.push(`
          <line x1="${x}" y1="${topY}" x2="${x + slotW + 10}" y2="${topY}" stroke="#1e293b" stroke-width="2.4"/>
          <line x1="${x}" y1="${botY}" x2="${x + slotW + 10}" y2="${botY}" stroke="#1e293b" stroke-width="2.4"/>
          <text x="${x + slotW - 14}" y="${topY - 8}" text-anchor="end" font-size="12" font-weight="700" fill="#334155">salida</text>
        `);

        // Casillas de la cadena
        let slotX = startX + 6;
        for (let s = 0; s <= nM; s++) {
          const sid = `${ch.id}-s${s}`;
          const blk = global.Dienes.getBlockById(boardStates[board.id][sid]);
          const isFixed = s === 0 && !!ch.fixedInput;
          const st = checkResult ? checkResult.slotStatuses[sid] : null;
          svgParts.push(
            renderSlotBox(sid, slotX, cy - slotH / 2, slotW - 12, slotH, blk, {
              fixed: isFixed,
              status: st
            })
          );
          slotX += slotW + machW;
        }
      });

      return `<svg id="active-board-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${svgParts.join('')}</svg>`;
    }

    function renderUBoard(board) {
      // Cadena de 6 máquinas dispuesta en 2 filas limpias sin guía en U
      const width = 860;
      const height = 500;
      const m = board.machines;

      const slots = [
        { id: 'u-s0', x: 24, y: 62, label: 'entrada' },
        { id: 'u-s1', x: 306, y: 62 },
        { id: 'u-s2', x: 588, y: 62 },
        { id: 'u-s3', x: 730, y: 212 },
        { id: 'u-s4', x: 588, y: 362 },
        { id: 'u-s5', x: 306, y: 362 },
        { id: 'u-s6', x: 24, y: 362, label: 'salida' }
      ];

      const chambers = [
        { cx: 204, cy: 100 },
        { cx: 486, cy: 100 },
        { cx: 768, cy: 100 },
        { cx: 768, cy: 400 },
        { cx: 486, cy: 400 },
        { cx: 204, cy: 400 }
      ];

      let svg = [];

      // Cámaras circulares de las 6 máquinas
      chambers.forEach((ch, idx) => {
        svg.push(`<circle cx="${ch.cx}" cy="${ch.cy}" r="60" fill="#ffffff" stroke="#1e293b" stroke-width="2.4"/>`);
        svg.push(renderMachineVisual(m[idx].visual, ch.cx, ch.cy, false));
      });

      // Flechas limpias conectando casillas y máquinas
      svg.push(drawArrowLine(106, 100, 136, 100, '#334155', 2.4));
      svg.push(drawArrowLine(270, 100, 300, 100, '#334155', 2.4));
      svg.push(drawArrowLine(388, 100, 418, 100, '#334155', 2.4));
      svg.push(drawArrowLine(552, 100, 582, 100, '#334155', 2.4));
      svg.push(drawArrowLine(670, 100, 700, 100, '#334155', 2.4));
      svg.push(drawArrowLine(768, 166, 768, 206, '#334155', 2.4));
      svg.push(drawArrowLine(768, 294, 768, 334, '#334155', 2.4));
      svg.push(drawArrowLine(702, 400, 672, 400, '#334155', 2.4));
      svg.push(drawArrowLine(582, 400, 552, 400, '#334155', 2.4));
      svg.push(drawArrowLine(420, 400, 390, 400, '#334155', 2.4));
      svg.push(drawArrowLine(300, 400, 270, 400, '#334155', 2.4));
      svg.push(drawArrowLine(138, 400, 108, 400, '#334155', 2.4));

      // Casillas
      slots.forEach((s) => {
        const blk = global.Dienes.getBlockById(boardStates[board.id][s.id]);
        const st = checkResult ? checkResult.slotStatuses[s.id] : null;
        svg.push(renderSlotBox(s.id, s.x, s.y, 76, 76, blk, { status: st, label: s.label || '' }));
      });

      return `<svg id="active-board-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${svg.join('')}</svg>`;
    }

    function renderCycleBoard(board) {
      const width = 920;
      const height = 560;
      const nodeR = 45;
      let svg = [];

      // Panel izquierdo de leyenda (fiel a las tarjetas 29-32)
      const panelW = 225;
      svg.push(`<rect x="10" y="10" width="${panelW}" height="${height - 20}" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="2"/>`);
      const legH = (height - 20) / board.legend.length;
      board.legend.forEach((leg, i) => {
        const y0 = 10 + i * legH;
        if (i > 0) {
          svg.push(`<line x1="10" y1="${y0}" x2="${10 + panelW}" y2="${y0}" stroke="#1e293b" stroke-width="1.8"/>`);
        }
        // Flecha del color del operador arriba del recuadro
        svg.push(drawArrowLine(65, y0 + 22, 180, y0 + 22, leg.arrowColor, 4));
        svg.push(`<text x="${10 + panelW / 2}" y="${y0 + 39}" text-anchor="middle" font-size="11" font-weight="700" fill="${leg.arrowColor}">${leg.label}</text>`);
        svg.push(drawVisualSpec(leg.visual, 10 + panelW / 2, y0 + legH * 0.62, 0.88));
      });

      // Aristas del circuito
      board.edges.forEach((edge, idx) => {
        const n1 = board.nodes[edge.from];
        const n2 = board.nodes[edge.to];
        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const x1 = n1.x + ux * (nodeR + 6);
        const y1 = n1.y + uy * (nodeR + 6);
        const x2 = n2.x - ux * (nodeR + 8);
        const y2 = n2.y - uy * (nodeR + 8);

        const edgeStatus = checkResult ? checkResult.edgeStatuses[`e${idx}`] : null;
        if (edgeStatus === 'ok') {
          svg.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#86efac" stroke-width="10" stroke-linecap="round"/>`);
        } else if (edgeStatus === 'err') {
          svg.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fca5a5" stroke-width="10" stroke-linecap="round"/>`);
        }
        svg.push(drawArrowLine(x1, y1, x2, y2, edge.stroke, 4.2));
      });

      // Nodos circulares
      board.nodes.forEach((n, idx) => {
        const sid = `n-${idx}`;
        const blk = global.Dienes.getBlockById(boardStates[board.id][sid]);
        const st = checkResult ? checkResult.slotStatuses[sid] : null;
        svg.push(renderCircleSlot(sid, n.x, n.y, nodeR, blk, st));
      });

      return `<svg id="active-board-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${svg.join('')}</svg>`;
    }

    function renderBoard() {
      const b = currentBoard;
      badgeEl.textContent = b.type;
      titleEl.textContent = b.title;

      // Controles extra para Tablero 1 (grosor inicial configurable)
      if (b.id === 'tablero1') {
        extraEl.innerHTML = `
          <label class="field-label" style="font-size:0.8rem">Grosor entrada sup.:</label>
          <select id="c25-thick-top" class="select-input" style="padding:4px 8px;font-size:0.82rem">
            <option value="grueso" ${fixedThickness['c25-top'] === 'grueso' ? 'selected' : ''}>Grueso</option>
            <option value="delgado" ${fixedThickness['c25-top'] === 'delgado' ? 'selected' : ''}>Delgado</option>
          </select>
          <label class="field-label" style="font-size:0.8rem">Grosor entrada inf.:</label>
          <select id="c25-thick-bot" class="select-input" style="padding:4px 8px;font-size:0.82rem">
            <option value="grueso" ${fixedThickness['c25-bot'] === 'grueso' ? 'selected' : ''}>Grueso</option>
            <option value="delgado" ${fixedThickness['c25-bot'] === 'delgado' ? 'selected' : ''}>Delgado</option>
          </select>
        `;
        extraEl.querySelector('#c25-thick-top').addEventListener('change', (e) => {
          fixedThickness['c25-top'] = e.target.value;
          initFixedSlots(b);
          checkResult = null;
          setBanner(null, '');
          renderBoard();
        });
        extraEl.querySelector('#c25-thick-bot').addEventListener('change', (e) => {
          fixedThickness['c25-bot'] = e.target.value;
          initFixedSlots(b);
          checkResult = null;
          setBanner(null, '');
          renderBoard();
        });
      } else {
        extraEl.innerHTML = '';
      }

      if (b.layout === 'u-6') {
        wrapEl.innerHTML = renderUBoard(b);
      } else if (b.layout === 'cycle') {
        wrapEl.innerHTML = renderCycleBoard(b);
      } else {
        wrapEl.innerHTML = renderLinearBoard(b);
      }
      bindSlotEvents();
    }

    function placeBlockInSlot(slotId, blockId) {
      if (currentBoard.id === 'tablero1' && slotId.endsWith('-s0')) return;
      boardStates[currentBoard.id][slotId] = blockId;
      checkResult = null;
      setBanner(null, '');
      renderBoard();
    }

    function clearSlot(slotId) {
      if (currentBoard.id === 'tablero1' && slotId.endsWith('-s0')) return;
      delete boardStates[currentBoard.id][slotId];
      checkResult = null;
      setBanner(null, '');
      renderBoard();
    }

    function bindSlotEvents() {
      wrapEl.querySelectorAll('.slot-group').forEach((g) => {
        const sid = g.dataset.slotId;
        const isFixed = g.classList.contains('fixed');

        g.addEventListener('click', (e) => {
          const clr = e.target.closest('[data-clear-slot]');
          if (clr) {
            e.stopPropagation();
            clearSlot(clr.dataset.clearSlot);
            return;
          }
          if (isFixed) return;
          const sel = palette.getSelectedBlock();
          if (sel) placeBlockInSlot(sid, sel.id);
        });

        g.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          if (!isFixed) clearSlot(sid);
        });

        if (!isFixed) {
          g.addEventListener('dragover', (e) => {
            e.preventDefault();
            g.classList.add('drag-over');
          });
          g.addEventListener('dragleave', () => {
            g.classList.remove('drag-over');
          });
          g.addEventListener('drop', (e) => {
            e.preventDefault();
            g.classList.remove('drag-over');
            const bid = e.dataTransfer.getData('text/plain');
            if (global.Dienes.getBlockById(bid)) {
              placeBlockInSlot(sid, bid);
            }
          });
        }
      });
    }

    function evaluateBoard() {
      const b = currentBoard;
      const state = boardStates[b.id];
      const slotStatuses = {};
      const edgeStatuses = {};
      let totalTransitions = 0;
      let checkedTransitions = 0;
      let errorCount = 0;

      function recordEdge(edgeKey, inSid, outSid, rule) {
        totalTransitions++;
        const inBlk = global.Dienes.getBlockById(state[inSid]);
        const outBlk = global.Dienes.getBlockById(state[outSid]);
        if (!inBlk || !outBlk) return;
        checkedTransitions++;
        const ok = global.BoardsData.isStepValid(rule, inBlk, outBlk);
        edgeStatuses[edgeKey] = ok ? 'ok' : 'err';
        if (ok) {
          if (slotStatuses[inSid] !== 'err') slotStatuses[inSid] = 'ok';
          if (slotStatuses[outSid] !== 'err') slotStatuses[outSid] = 'ok';
        } else {
          errorCount++;
          slotStatuses[outSid] = 'err';
        }
      }

      if (b.layout === 'u-6') {
        for (let i = 0; i < b.machines.length; i++) {
          recordEdge(`e${i}`, `u-s${i}`, `u-s${i + 1}`, b.machines[i].rule);
        }
      } else if (b.layout === 'cycle') {
        b.edges.forEach((edge, idx) => {
          recordEdge(`e${idx}`, `n-${edge.from}`, `n-${edge.to}`, b.rulesByColor[edge.colorKey]);
        });
      } else {
        b.chains.forEach((ch) => {
          for (let i = 0; i < ch.machines.length; i++) {
            recordEdge(`${ch.id}-e${i}`, `${ch.id}-s${i}`, `${ch.id}-s${i + 1}`, ch.machines[i].rule);
          }
        });
      }

      checkResult = { slotStatuses, edgeStatuses };
      renderBoard();

      if (checkedTransitions === 0) {
        setBanner('warn', 'Coloca al menos dos bloques conectados por una máquina o flecha para poder comprobar esa transición.');
        return;
      }

      const missing = totalTransitions - checkedTransitions;
      if (errorCount === 0 && missing === 0) {
        setBanner('success', `<strong>¡Correcto!</strong> Todas las transformaciones (${checkedTransitions}/${totalTransitions}) cumplen las reglas de la máquina.`);
      } else if (errorCount === 0 && missing > 0) {
        setBanner('warn', `Las ${checkedTransitions} transiciones completadas son correctas, pero aún faltan ${missing} transiciones por completar en el tablero.`);
      } else {
        setBanner('error', `Se han detectado <strong>${errorCount}</strong> transiciones que no cumplen la regla (marcadas en rojo). Revisa los descriptores que cambian y los que deben mantenerse iguales.`);
      }
    }

    selectEl.addEventListener('change', () => {
      currentBoard = global.BoardsData.getBoardById(selectEl.value);
      checkResult = null;
      setBanner(null, '');
      renderBoard();
    });

    document.getElementById('btn-board-clear').addEventListener('click', () => {
      boardStates[currentBoard.id] = {};
      initFixedSlots(currentBoard);
      checkResult = null;
      setBanner(null, '');
      renderBoard();
    });

    document.getElementById('btn-board-check').addEventListener('click', evaluateBoard);

    document.getElementById('btn-board-png').addEventListener('click', () => {
      const svg = document.getElementById('active-board-svg');
      global.ExportPng.exportSvgToPng(svg, `practica9_${currentBoard.id}.png`, currentBoard.title);
    });

    renderBoard();
  }

  global.BoardsView = {
    createBoardsController
  };
})(typeof window !== 'undefined' ? window : globalThis);
