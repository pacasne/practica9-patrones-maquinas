(function (global) {
  'use strict';

  const FORMAS = [
    { id: 'circulo', label: 'Círculo' },
    { id: 'cuadrado', label: 'Cuadrado' },
    { id: 'rectangulo', label: 'Rectángulo' },
    { id: 'triangulo', label: 'Triángulo' }
  ];

  const COLORES = [
    { id: 'rojo', label: 'Rojo', hex: '#dc2626' },
    { id: 'azul', label: 'Azul', hex: '#2563eb' },
    { id: 'amarillo', label: 'Amarillo', hex: '#facc15' }
  ];

  const TAMANOS = [
    { id: 'grande', label: 'Grande' },
    { id: 'pequeno', label: 'Pequeño' }
  ];

  const GROSORES = [
    { id: 'grueso', label: 'Grueso' },
    { id: 'delgado', label: 'Delgado' }
  ];

  const COLOR_HEX = {
    rojo: '#dc2626',
    azul: '#2563eb',
    amarillo: '#facc15'
  };

  const LABEL_MAP = {
    circulo: 'Círculo',
    cuadrado: 'Cuadrado',
    rectangulo: 'Rectángulo',
    triangulo: 'Triángulo',
    rojo: 'rojo',
    azul: 'azul',
    amarillo: 'amarillo',
    grande: 'grande',
    pequeno: 'pequeño',
    grueso: 'grueso',
    delgado: 'delgado'
  };

  const ALL_BLOCKS = [];
  const BLOCK_BY_ID = {};

  FORMAS.forEach((f) => {
    COLORES.forEach((c) => {
      TAMANOS.forEach((t) => {
        GROSORES.forEach((g) => {
          const id = `${f.id}-${c.id}-${t.id}-${g.id}`;
          const block = {
            id,
            forma: f.id,
            color: c.id,
            tamano: t.id,
            grosor: g.id,
            label: `${f.label} ${c.label.toLowerCase()}, ${t.label.toLowerCase()} y ${g.label.toLowerCase()}`
          };
          ALL_BLOCKS.push(block);
          BLOCK_BY_ID[id] = block;
        });
      });
    });
  });

  function getBlockById(id) {
    return BLOCK_BY_ID[id] || null;
  }

  function findBlock(attrs) {
    return ALL_BLOCKS.find(
      (b) =>
        b.forma === attrs.forma &&
        b.color === attrs.color &&
        b.tamano === attrs.tamano &&
        b.grosor === attrs.grosor
    ) || null;
  }

  function renderBlockSvgInner(block, cx, cy, size) {
    if (!block) return '';
    const fill = COLOR_HEX[block.color] || '#94a3b8';
    const scale = block.tamano === 'pequeno' ? 0.54 : 1.0;
    const s = size * scale;
    const isThick = block.grosor === 'grueso';
    const stroke = isThick ? '#111827' : '#1f2937';
    const strokeWidth = isThick
      ? Math.max(2.6, +(size * 0.095).toFixed(2))
      : Math.max(0.9, +(size * 0.024).toFixed(2));

    if (block.forma === 'circulo') {
      const r = (s * 0.43).toFixed(2);
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`;
    }
    if (block.forma === 'cuadrado') {
      const w = s * 0.80;
      const x = (cx - w / 2).toFixed(2);
      const y = (cy - w / 2).toFixed(2);
      return `<rect x="${x}" y="${y}" width="${w.toFixed(2)}" height="${w.toFixed(2)}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;
    }
    if (block.forma === 'rectangulo') {
      const w = s * 0.94;
      const h = s * 0.54;
      const x = (cx - w / 2).toFixed(2);
      const y = (cy - h / 2).toFixed(2);
      return `<rect x="${x}" y="${y}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;
    }
    if (block.forma === 'triangulo') {
      const w = s * 0.86;
      const h = s * 0.76;
      const x1 = cx.toFixed(2);
      const y1 = (cy - h * 0.54).toFixed(2);
      const x2 = (cx + w / 2).toFixed(2);
      const y2 = (cy + h * 0.46).toFixed(2);
      const x3 = (cx - w / 2).toFixed(2);
      const y3 = y2;
      return `<polygon points="${x1},${y1} ${x2},${y2} ${x3},${y3}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;
    }
    return '';
  }

  function renderBlockSvg(block, pxSize) {
    const vb = 60;
    const inner = renderBlockSvgInner(block, 30, 30, 50);
    return `<svg viewBox="0 0 ${vb} ${vb}" width="${pxSize}" height="${pxSize}" aria-hidden="true">${inner}</svg>`;
  }

  function createDienesPalette(container, options) {
    const opts = options || {};
    let selectedBlockId = ALL_BLOCKS[0].id;
    const filters = { forma: 'all', color: 'all', tamano: 'all', grosor: 'all' };

    container.innerHTML = `
      <h3 class="palette-title">Bloques lógicos de Dienes (48)</h3>
      <div class="palette-filters">
        <select data-filter="forma" aria-label="Filtrar por forma">
          <option value="all">Forma: todas</option>
          ${FORMAS.map((f) => `<option value="${f.id}">${f.label}</option>`).join('')}
        </select>
        <select data-filter="color" aria-label="Filtrar por color">
          <option value="all">Color: todos</option>
          ${COLORES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}
        </select>
        <select data-filter="tamano" aria-label="Filtrar por tamaño">
          <option value="all">Tamaño: todos</option>
          ${TAMANOS.map((t) => `<option value="${t.id}">${t.label}</option>`).join('')}
        </select>
        <select data-filter="grosor" aria-label="Filtrar por grosor">
          <option value="all">Grosor: todos</option>
          ${GROSORES.map((g) => `<option value="${g.id}">${g.label}</option>`).join('')}
        </select>
      </div>
      <div class="palette-selected-bar" data-role="selected-bar"></div>
      <div class="palette-grid" data-role="grid"></div>
      <div class="notation-legend">
        <strong>Notación del tema (Dienes):</strong>
        <div class="legend-row">
          ${renderBlockSvg(findBlock({ forma: 'cuadrado', color: 'amarillo', tamano: 'grande', grosor: 'grueso' }), 26)}
          <span>Grande · borde grueso = <b>Grueso</b></span>
        </div>
        <div class="legend-row">
          ${renderBlockSvg(findBlock({ forma: 'cuadrado', color: 'amarillo', tamano: 'pequeno', grosor: 'delgado' }), 26)}
          <span>Pequeño · borde fino = <b>Delgado (fino)</b></span>
        </div>
      </div>
    `;

    const gridEl = container.querySelector('[data-role="grid"]');
    const selBar = container.querySelector('[data-role="selected-bar"]');

    function updateSelectedBar() {
      const blk = getBlockById(selectedBlockId);
      if (!blk) {
        selBar.innerHTML = '<span>Ningún bloque seleccionado</span>';
        return;
      }
      selBar.innerHTML = `
        ${renderBlockSvg(blk, 32)}
        <div>
          <div style="font-weight:700;color:#1e3a8a">Bloque activo</div>
          <div>${blk.label}</div>
        </div>
      `;
    }

    function renderGrid() {
      const visible = ALL_BLOCKS.filter((b) => {
        if (filters.forma !== 'all' && b.forma !== filters.forma) return false;
        if (filters.color !== 'all' && b.color !== filters.color) return false;
        if (filters.tamano !== 'all' && b.tamano !== filters.tamano) return false;
        if (filters.grosor !== 'all' && b.grosor !== filters.grosor) return false;
        return true;
      });

      gridEl.innerHTML = visible
        .map(
          (b) => `
          <button
            type="button"
            class="palette-item ${b.id === selectedBlockId ? 'selected' : ''}"
            data-block-id="${b.id}"
            title="${b.label}"
            draggable="true"
          >
            ${renderBlockSvg(b, 44)}
          </button>
        `
        )
        .join('');
    }

    container.querySelectorAll('[data-filter]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        filters[e.target.dataset.filter] = e.target.value;
        renderGrid();
      });
    });

    gridEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-block-id]');
      if (!btn) return;
      selectedBlockId = btn.dataset.blockId;
      updateSelectedBar();
      gridEl.querySelectorAll('.palette-item').forEach((el) => {
        el.classList.toggle('selected', el.dataset.blockId === selectedBlockId);
      });
      if (typeof opts.onSelect === 'function') {
        opts.onSelect(getBlockById(selectedBlockId));
      }
    });

    gridEl.addEventListener('dragstart', (e) => {
      const btn = e.target.closest('[data-block-id]');
      if (!btn) return;
      selectedBlockId = btn.dataset.blockId;
      updateSelectedBar();
      e.dataTransfer.setData('text/plain', selectedBlockId);
      e.dataTransfer.effectAllowed = 'copy';
    });

    updateSelectedBar();
    renderGrid();

    return {
      getSelectedBlock() {
        return getBlockById(selectedBlockId);
      },
      setSelectedBlock(id) {
        if (getBlockById(id)) {
          selectedBlockId = id;
          updateSelectedBar();
          renderGrid();
        }
      }
    };
  }

  global.Dienes = {
    FORMAS,
    COLORES,
    TAMANOS,
    GROSORES,
    COLOR_HEX,
    LABEL_MAP,
    ALL_BLOCKS,
    getBlockById,
    findBlock,
    renderBlockSvgInner,
    renderBlockSvg,
    createDienesPalette
  };
})(typeof window !== 'undefined' ? window : globalThis);
