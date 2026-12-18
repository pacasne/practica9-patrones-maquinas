(function (global) {
  'use strict';

  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }

  function lcm(a, b) {
    return (a * b) / gcd(a, b);
  }

  // Analiza una secuencia de bloques (filtrando nulos/?) según la teoría del Tema 5.2
  function analyzePatternBlocks(blocks) {
    const valid = blocks.filter(Boolean);
    if (valid.length < 2) {
      return { error: 'Coloca al menos 2 bloques lógicos en la serie para analizar el patrón.' };
    }

    const descriptors = [
      { key: 'forma', label: 'Forma' },
      { key: 'color', label: 'Color' },
      { key: 'tamano', label: 'Tamaño' },
      { key: 'grosor', label: 'Grosor' }
    ];

    const rows = [];
    const periodicLengths = [];
    let cyclicCount = 0;
    let distractorCount = 0;

    descriptors.forEach((d) => {
      const seq = valid.map((b) => b[d.key]);
      const unique = new Set(seq);

      if (unique.size === 1) {
        rows.push({
          descriptor: d.label,
          role: 'Constante',
          patternText: `Constante (${global.Dienes.LABEL_MAP[seq[0]]})`,
          lengthText: '—'
        });
        return;
      }

      // Buscar el periodo p más pequeño (1 <= p <= floor(N/2)) tal que seq[i] === seq[i % p] para todo i,
      // de modo que exista al menos una repetición completa o evidencia cíclica clara.
      let foundPeriod = null;
      const maxP = Math.floor(seq.length / 2);
      for (let p = 1; p <= maxP; p++) {
        let ok = true;
        for (let i = p; i < seq.length; i++) {
          if (seq[i] !== seq[i % p]) {
            ok = false;
            break;
          }
        }
        if (ok) {
          foundPeriod = p;
          break;
        }
      }

      if (foundPeriod !== null) {
        cyclicCount++;
        periodicLengths.push(foundPeriod);
        const coreLabels = seq.slice(0, foundPeriod).map((v) => global.Dienes.LABEL_MAP[v]).join(' – ');
        rows.push({
          descriptor: d.label,
          role: 'Descriptor cíclico',
          patternText: coreLabels,
          lengthText: String(foundPeriod)
        });
      } else {
        distractorCount++;
        rows.push({
          descriptor: d.label,
          role: 'Distractor (no cíclico)',
          patternText: 'Distractor (no sigue patrón cíclico)',
          lengthText: '—'
        });
      }
    });

    const nucleus = periodicLengths.length > 0 ? periodicLengths.reduce((acc, v) => lcm(acc, v), 1) : null;

    return {
      totalElements: valid.length,
      rows,
      cyclicCount,
      distractorCount,
      nucleus
    };
  }

  function createPatternsController() {
    const taskSelect = document.getElementById('pattern-task-type');
    const toggleRef = document.getElementById('pattern-toggle-ref');
    const canvasArea = document.getElementById('patterns-canvas-area');
    const paletteContainer = document.getElementById('patterns-palette-container');
    const palette = global.Dienes.createDienesPalette(paletteContainer);

    // Estado inicial: 8 casillas (6 vacías + 1 incógnita '?' en continuar)
    let slots = Array.from({ length: 8 }, (_, i) => ({
      blockId: null,
      isUnknown: i === 7
    }));
    let reproSlots = Array.from({ length: 8 }, () => ({
      blockId: null,
      isUnknown: true
    }));
    let refBlocks = []; // array de blockId
    let lastAnalysis = null;

    function syncTaskDefaults() {
      const t = taskSelect.value;
      if (t === 'continuar') {
        slots.forEach((s, idx) => {
          if (idx === slots.length - 1 && !s.blockId) s.isUnknown = true;
        });
      } else if (t === 'extender') {
        const start = Math.max(0, slots.length - 3);
        for (let i = start; i < slots.length; i++) {
          if (!slots[i].blockId) slots[i].isUnknown = true;
        }
      } else if (t === 'insertar') {
        const mid = Math.floor(slots.length / 2);
        if (slots[mid] && !slots[mid].blockId) slots[mid].isUnknown = true;
      }
    }

    function buildPatternExportSvg() {
      const showRepro = taskSelect.value === 'reproducir';
      const showRef = toggleRef.checked;
      const cellW = 72;
      const gap = 8;
      const padX = 24;
      const width = Math.max(660, padX * 2 + slots.length * (cellW + gap) - gap);

      let y = 26;
      const parts = [];

      // Serie principal
      parts.push(`<text x="${padX}" y="${y}" font-size="14" font-weight="700" fill="#1e293b">Serie (${taskSelect.options[taskSelect.selectedIndex].text})</text>`);
      y += 14;
      slots.forEach((s, idx) => {
        const x = padX + idx * (cellW + gap);
        const blk = global.Dienes.getBlockById(s.blockId);
        if (s.isUnknown) {
          parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellW}" rx="10" fill="#fffbeb" stroke="#f59e0b" stroke-width="2.2"/>`);
          parts.push(`<text x="${x + cellW / 2}" y="${y + cellW / 2 + 10}" text-anchor="middle" font-size="28" font-weight="800" fill="#b45309">?</text>`);
        } else if (blk) {
          parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellW}" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/>`);
          parts.push(global.Dienes.renderBlockSvgInner(blk, x + cellW / 2, y + cellW / 2, 54));
        } else {
          parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellW}" rx="10" fill="#ffffff" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="5 4"/>`);
        }
      });
      y += cellW + 24;

      // Fila reproducción
      if (showRepro) {
        parts.push(`<text x="${padX}" y="${y}" font-size="13" font-weight="700" fill="#475569">Reproducción con otros elementos</text>`);
        y += 12;
        reproSlots.forEach((s, idx) => {
          const x = padX + idx * (cellW + gap);
          const blk = global.Dienes.getBlockById(s.blockId);
          if (s.isUnknown && !blk) {
            parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellW}" rx="10" fill="#fffbeb" stroke="#f59e0b" stroke-width="2.2"/>`);
            parts.push(`<text x="${x + cellW / 2}" y="${y + cellW / 2 + 10}" text-anchor="middle" font-size="28" font-weight="800" fill="#b45309">?</text>`);
          } else if (blk) {
            parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellW}" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/>`);
            parts.push(global.Dienes.renderBlockSvgInner(blk, x + cellW / 2, y + cellW / 2, 54));
          } else {
            parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellW}" rx="10" fill="#ffffff" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="5 4"/>`);
          }
        });
        y += cellW + 24;
      }

      // Conjunto de referencia
      if (showRef) {
        parts.push(`<text x="${padX}" y="${y}" font-size="13" font-weight="700" fill="#334155">Conjunto de referencia (${refBlocks.length} elementos)</text>`);
        y += 12;
        const cols = Math.max(1, Math.floor((width - padX * 2 - 20) / 64));
        const rowsN = Math.max(1, Math.ceil(refBlocks.length / cols));
        const boxH = Math.max(76, rowsN * 64 + 16);
        parts.push(`<rect x="${padX}" y="${y}" width="${width - padX * 2}" height="${boxH}" rx="12" fill="#ffffff" stroke="#475569" stroke-width="2" stroke-dasharray="6 5"/>`);
        refBlocks.forEach((bid, idx) => {
          const blk = global.Dienes.getBlockById(bid);
          if (!blk) return;
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const cx = padX + 42 + col * 64;
          const cy = y + 40 + row * 64;
          parts.push(global.Dienes.renderBlockSvgInner(blk, cx, cy, 48));
        });
        y += boxH + 20;
      }

      const wrapper = document.createElement('div');
      wrapper.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${y}" width="${width}" height="${y}">${parts.join('')}</svg>`;
      return wrapper.firstElementChild;
    }

    function renderAnalysisHtml() {
      if (!lastAnalysis) return '';
      if (lastAnalysis.error) {
        return `<div class="status-banner warn" style="margin-top:12px">${lastAnalysis.error}</div>`;
      }
      const res = lastAnalysis;
      return `
        <div class="pattern-section-box" style="margin-top:14px;background:#fff">
          <h3 style="margin:0 0 6px;font-size:0.96rem">Tabla de análisis del patrón (${res.totalElements} bloques analizados)</h3>
          <table class="analysis-table">
            <thead>
              <tr>
                <th>Descriptor / Distractor</th>
                <th>Función en la serie</th>
                <th>Patrón detectado</th>
                <th>Longitud</th>
              </tr>
            </thead>
            <tbody>
              ${res.rows
                .map(
                  (r) => `
                  <tr>
                    <td><strong>${r.descriptor}</strong></td>
                    <td>${r.role}</td>
                    <td>${r.patternText}</td>
                    <td>${r.lengthText}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
          <div style="margin-top:10px;font-size:0.92rem">
            <strong>Núcleo resultante (m.c.m. de descriptores cíclicos):</strong>
            ${res.nucleus ? `<span class="badge" style="font-size:0.85rem">Núcleo-${res.nucleus}</span>` : 'No se detecta ningún descriptor cíclico todavía.'}
            · Descriptores cíclicos: <strong>${res.cyclicCount}</strong> · Distractores: <strong>${res.distractorCount}</strong>
          </div>
        </div>
      `;
    }

    function renderRowHtml(arr, rowKey) {
      return arr
        .map((cell, idx) => {
          const blk = global.Dienes.getBlockById(cell.blockId);
          const slotClass = cell.isUnknown ? 'unknown' : blk ? 'filled' : '';
          const inner = cell.isUnknown ? '?' : blk ? global.Dienes.renderBlockSvg(blk, 48) : '';
          return `
            <div class="pattern-cell">
              <div class="pattern-slot ${slotClass}" data-row="${rowKey}" data-idx="${idx}" title="${blk ? blk.label : 'Casilla vacía'}">
                ${inner}
              </div>
              <div class="pattern-cell-actions">
                <button type="button" class="mini-btn ${cell.isUnknown ? 'active-q' : ''}" data-toggle-q="${rowKey}:${idx}" title="Marcar o desmarcar como hueco ?">?</button>
                <button type="button" class="mini-btn" data-clear-cell="${rowKey}:${idx}" title="Vaciar casilla">×</button>
              </div>
            </div>
          `;
        })
        .join('');
    }

    function render() {
      const showRepro = taskSelect.value === 'reproducir';
      const showRef = toggleRef.checked;

      canvasArea.innerHTML = `
        <div class="canvas-header">
          <div>
            <h2>Taller de patrones lineales de repetición (Act. 9.2 y 9.3)</h2>
            <p class="muted">Construye series con bloques de Dienes, define huecos «?» según el tipo de tarea y analiza descriptores, distractores y longitud del núcleo.</p>
          </div>
        </div>

        <div class="pattern-section-box">
          <div class="pattern-section-header">
            <h3>Serie principal (${slots.length} posiciones)</h3>
            <div style="display:flex;gap:6px">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-pat-rem">- Quitar posición</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-pat-add">+ Añadir posición</button>
            </div>
          </div>
          <div class="pattern-row">${renderRowHtml(slots, 'main')}</div>
        </div>

        ${
          showRepro
            ? `
          <div class="pattern-section-box">
            <div class="pattern-section-header">
              <h3>Colección de reproducción (tarea de transferir el patrón)</h3>
            </div>
            <div class="pattern-row">${renderRowHtml(reproSlots, 'repro')}</div>
          </div>
        `
            : ''
        }

        ${
          showRef
            ? `
          <div class="pattern-section-box">
            <div class="pattern-section-header">
              <h3>Conjunto de referencia (${refBlocks.length} elementos disponibles para el estudiante)</h3>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn btn-secondary btn-sm" id="btn-ref-add-sel">+ Añadir bloque activo</button>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-ref-clear">Vaciar caja</button>
              </div>
            </div>
            <div class="ref-box" id="pattern-ref-box">
              ${
                refBlocks.length === 0
                  ? '<span class="muted">Arrastra bloques aquí o pulsa «+ Añadir bloque activo» para construir el conjunto de referencia (Colección A, B o C).</span>'
                  : refBlocks
                      .map((bid, idx) => {
                        const blk = global.Dienes.getBlockById(bid);
                        return `
                          <div class="ref-chip" title="${blk ? blk.label : ''}">
                            ${blk ? global.Dienes.renderBlockSvg(blk, 44) : ''}
                            <button type="button" class="chip-del" data-del-ref="${idx}" aria-label="Quitar">×</button>
                          </div>
                        `;
                      })
                      .join('')
              }
            </div>
          </div>
        `
            : ''
        }

        ${renderAnalysisHtml()}

        <p class="interaction-hint">
          Haz clic en un bloque de la paleta (o arrástralo) y haz clic en cualquier casilla. Usa el botón «?» debajo de cada casilla para crear huecos de continuar, insertar o extender.
        </p>
      `;

      bindEvents();
    }

    function bindEvents() {
      const addBtn = document.getElementById('btn-pat-add');
      const remBtn = document.getElementById('btn-pat-rem');
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          if (slots.length >= 16) return;
          slots.push({ blockId: null, isUnknown: false });
          reproSlots.push({ blockId: null, isUnknown: true });
          lastAnalysis = null;
          render();
        });
      }
      if (remBtn) {
        remBtn.addEventListener('click', () => {
          if (slots.length <= 3) return;
          slots.pop();
          reproSlots.pop();
          lastAnalysis = null;
          render();
        });
      }

      canvasArea.querySelectorAll('.pattern-slot').forEach((slotEl) => {
        const row = slotEl.dataset.row;
        const idx = Number(slotEl.dataset.idx);
        const arr = row === 'repro' ? reproSlots : slots;

        slotEl.addEventListener('click', () => {
          const sel = palette.getSelectedBlock();
          if (!sel) return;
          arr[idx] = { blockId: sel.id, isUnknown: false };
          lastAnalysis = null;
          render();
        });

        slotEl.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          arr[idx] = { blockId: null, isUnknown: false };
          lastAnalysis = null;
          render();
        });

        slotEl.addEventListener('dragover', (e) => {
          e.preventDefault();
          slotEl.classList.add('drag-over');
        });
        slotEl.addEventListener('dragleave', () => slotEl.classList.remove('drag-over'));
        slotEl.addEventListener('drop', (e) => {
          e.preventDefault();
          slotEl.classList.remove('drag-over');
          const bid = e.dataTransfer.getData('text/plain');
          if (global.Dienes.getBlockById(bid)) {
            arr[idx] = { blockId: bid, isUnknown: false };
            lastAnalysis = null;
            render();
          }
        });
      });

      canvasArea.querySelectorAll('[data-toggle-q]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [row, iStr] = btn.dataset.toggleQ.split(':');
          const arr = row === 'repro' ? reproSlots : slots;
          const idx = Number(iStr);
          const nextQ = !arr[idx].isUnknown;
          arr[idx] = { blockId: nextQ ? null : arr[idx].blockId, isUnknown: nextQ };
          lastAnalysis = null;
          render();
        });
      });

      canvasArea.querySelectorAll('[data-clear-cell]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [row, iStr] = btn.dataset.clearCell.split(':');
          const arr = row === 'repro' ? reproSlots : slots;
          arr[Number(iStr)] = { blockId: null, isUnknown: false };
          lastAnalysis = null;
          render();
        });
      });

      const refAddBtn = document.getElementById('btn-ref-add-sel');
      const refClearBtn = document.getElementById('btn-ref-clear');
      const refBox = document.getElementById('pattern-ref-box');

      if (refAddBtn) {
        refAddBtn.addEventListener('click', () => {
          const sel = palette.getSelectedBlock();
          if (sel) {
            refBlocks.push(sel.id);
            render();
          }
        });
      }
      if (refClearBtn) {
        refClearBtn.addEventListener('click', () => {
          refBlocks = [];
          render();
        });
      }
      if (refBox) {
        refBox.addEventListener('dragover', (e) => {
          e.preventDefault();
          refBox.style.borderColor = '#1d4ed8';
        });
        refBox.addEventListener('dragleave', () => {
          refBox.style.borderColor = '#475569';
        });
        refBox.addEventListener('drop', (e) => {
          e.preventDefault();
          refBox.style.borderColor = '#475569';
          const bid = e.dataTransfer.getData('text/plain');
          if (global.Dienes.getBlockById(bid)) {
            refBlocks.push(bid);
            render();
          }
        });
      }
      canvasArea.querySelectorAll('[data-del-ref]').forEach((btn) => {
        btn.addEventListener('click', () => {
          refBlocks.splice(Number(btn.dataset.delRef), 1);
          render();
        });
      });
    }

    taskSelect.addEventListener('change', () => {
      syncTaskDefaults();
      lastAnalysis = null;
      render();
    });

    toggleRef.addEventListener('change', render);

    document.getElementById('btn-pattern-clear').addEventListener('click', () => {
      slots = slots.map(() => ({ blockId: null, isUnknown: false }));
      reproSlots = reproSlots.map(() => ({ blockId: null, isUnknown: true }));
      refBlocks = [];
      lastAnalysis = null;
      syncTaskDefaults();
      render();
    });

    document.getElementById('btn-pattern-analyze').addEventListener('click', () => {
      const blocks = slots.map((s) => (s.isUnknown ? null : global.Dienes.getBlockById(s.blockId)));
      lastAnalysis = analyzePatternBlocks(blocks);
      render();
    });

    document.getElementById('btn-pattern-png').addEventListener('click', () => {
      const svg = buildPatternExportSvg();
      global.ExportPng.exportSvgToPng(svg, 'practica9_patron.png', 'Taller de patrones lineales de repetición');
    });

    render();
  }

  global.PatternsView = {
    analyzePatternBlocks,
    createPatternsController
  };
})(typeof window !== 'undefined' ? window : globalThis);
