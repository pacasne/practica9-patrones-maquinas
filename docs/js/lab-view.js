(function (global) {
  'use strict';

  // Pares exactos de la Figura 9.4 (Actividad 9.6)
  const ACT96_CASES = {
    a: {
      title: 'Actividad 9.6 (a) · Deduce la regla de la máquina',
      subtitle: 'Observa cada pareja entrada → salida y configura debajo qué cambia y qué permanece igual.',
      pairs: [
        {
          in: { forma: 'circulo', color: 'azul', tamano: 'grande', grosor: 'grueso' },
          out: { forma: 'circulo', color: 'rojo', tamano: 'grande', grosor: 'grueso' }
        },
        {
          in: { forma: 'cuadrado', color: 'azul', tamano: 'pequeno', grosor: 'delgado' },
          out: { forma: 'cuadrado', color: 'rojo', tamano: 'pequeno', grosor: 'delgado' }
        },
        {
          in: { forma: 'cuadrado', color: 'amarillo', tamano: 'pequeno', grosor: 'delgado' },
          out: { forma: 'cuadrado', color: 'amarillo', tamano: 'pequeno', grosor: 'delgado' }
        },
        {
          in: { forma: 'rectangulo', color: 'azul', tamano: 'grande', grosor: 'grueso' },
          out: { forma: 'rectangulo', color: 'rojo', tamano: 'grande', grosor: 'grueso' }
        }
      ]
    },
    b: {
      title: 'Actividad 9.6 (b) · Deduce la regla múltiple de la máquina',
      subtitle: 'Fíjate bien en los cuatro descriptores de Dienes (forma, color, tamaño y grosor) en los 6 pares.',
      pairs: [
        {
          in: { forma: 'triangulo', color: 'amarillo', tamano: 'pequeno', grosor: 'delgado' },
          out: { forma: 'circulo', color: 'rojo', tamano: 'grande', grosor: 'grueso' }
        },
        {
          in: { forma: 'rectangulo', color: 'azul', tamano: 'grande', grosor: 'grueso' },
          out: { forma: 'cuadrado', color: 'amarillo', tamano: 'pequeno', grosor: 'delgado' }
        },
        {
          in: { forma: 'circulo', color: 'azul', tamano: 'grande', grosor: 'delgado' },
          out: { forma: 'triangulo', color: 'amarillo', tamano: 'pequeno', grosor: 'grueso' }
        },
        {
          in: { forma: 'triangulo', color: 'azul', tamano: 'grande', grosor: 'delgado' },
          out: { forma: 'circulo', color: 'amarillo', tamano: 'pequeno', grosor: 'grueso' }
        },
        {
          in: { forma: 'cuadrado', color: 'amarillo', tamano: 'grande', grosor: 'delgado' },
          out: { forma: 'rectangulo', color: 'rojo', tamano: 'pequeno', grosor: 'grueso' }
        },
        {
          in: { forma: 'circulo', color: 'rojo', tamano: 'pequeno', grosor: 'delgado' },
          out: { forma: 'triangulo', color: 'azul', tamano: 'grande', grosor: 'grueso' }
        }
      ]
    }
  };

  function evaluateCustomRuleOnPairs(ruleMap, pairs) {
    // ruleMap: { forma: {circulo:'...', ...}, color: {...}, tamano: {...}, grosor: {...} }
    return pairs.map((pair) => {
      const predicted = {
        forma: ruleMap.forma[pair.in.forma],
        color: ruleMap.color[pair.in.color],
        tamano: ruleMap.tamano[pair.in.tamano],
        grosor: ruleMap.grosor[pair.in.grosor]
      };
      const ok =
        predicted.forma === pair.out.forma &&
        predicted.color === pair.out.color &&
        predicted.tamano === pair.out.tamano &&
        predicted.grosor === pair.out.grosor;
      return { pair, predicted, ok };
    });
  }

  function defaultIdentityRuleMap() {
    return {
      forma: { circulo: 'circulo', cuadrado: 'cuadrado', rectangulo: 'rectangulo', triangulo: 'triangulo' },
      color: { rojo: 'rojo', azul: 'azul', amarillo: 'amarillo' },
      tamano: { grande: 'grande', pequeno: 'pequeno' },
      grosor: { grueso: 'grueso', delgado: 'delgado' }
    };
  }

  const FREE_OPERATORS = [
    { id: 'none', label: 'Sin cambio (identidad)', rule: {} },
    { id: 'color-cw', label: 'Color: Rojo → Amarillo → Azul → Rojo', rule: { color: { rojo: ['amarillo'], amarillo: ['azul'], azul: ['rojo'] } } },
    { id: 'color-ccw', label: 'Color: Rojo → Azul → Amarillo → Rojo', rule: { color: { rojo: ['azul'], azul: ['amarillo'], amarillo: ['rojo'] } } },
    { id: 'shape-cw', label: 'Forma: □ → △ → ○ → ▭ → □', rule: { forma: { cuadrado: ['triangulo'], triangulo: ['circulo'], circulo: ['rectangulo'], rectangulo: ['cuadrado'] } } },
    { id: 'shape-swap', label: 'Forma: ○ ↔ △ y □ ↔ ▭', rule: { forma: { circulo: ['triangulo'], triangulo: ['circulo'], cuadrado: ['rectangulo'], rectangulo: ['cuadrado'] } } },
    { id: 'size-swap', label: 'Tamaño: Grande ↔ Pequeño', rule: { tamano: { grande: ['pequeno'], pequeno: ['grande'] } } },
    { id: 'thick-swap', label: 'Grosor: Grueso ↔ Delgado', rule: { grosor: { grueso: ['delgado'], delgado: ['grueso'] } } }
  ];

  function createLabController() {
    const contentEl = document.getElementById('lab-content');
    const toolbarActionsEl = document.getElementById('lab-toolbar-actions');
    const subtabs = document.querySelectorAll('[data-lab-tab]');

    let activeTab = 'act96';
    let current96 = 'a';
    let rule96 = defaultIdentityRuleMap();
    let check96 = null;

    // Estado del laboratorio libre
    let freeCount = 2;
    let freeOps = ['color-cw', 'size-swap', 'thick-swap'];
    let freeSlots = [null, null, null, null];
    let freeCheck = null;
    let freePalette = null;

    function renderAct96() {
      toolbarActionsEl.innerHTML = `
        <select id="sel-96-case" class="select-input">
          <option value="a" ${current96 === 'a' ? 'selected' : ''}>Figura 9.4 (a)</option>
          <option value="b" ${current96 === 'b' ? 'selected' : ''}>Figura 9.4 (b)</option>
        </select>
        <button id="btn-96-reset" class="btn btn-ghost" type="button">Reiniciar regla</button>
        <button id="btn-96-check" class="btn btn-primary" type="button">Comprobar regla</button>
      `;

      const data = ACT96_CASES[current96];
      const svgH = data.pairs.length * 76 + 34;
      const svgParts = [
        `<text x="72" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">ENTRADA</text>`,
        `<text x="310" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">SALIDA</text>`
      ];

      data.pairs.forEach((p, idx) => {
        const cy = 58 + idx * 76;
        const inBlk = global.Dienes.findBlock(p.in);
        const outBlk = global.Dienes.findBlock(p.out);
        const status = check96 ? check96[idx] : null;
        const rowBg = status ? (status.ok ? '#dcfce7' : '#fee2e2') : '#ffffff';
        const rowStroke = status ? (status.ok ? '#15803d' : '#b91c1c') : '#e2e8f0';

        svgParts.push(`<rect x="14" y="${cy - 32}" width="360" height="64" rx="10" fill="${rowBg}" stroke="${rowStroke}" stroke-width="1.8"/>`);
        svgParts.push(global.Dienes.renderBlockSvgInner(inBlk, 72, cy, 48));
        svgParts.push(`<line x1="145" y1="${cy}" x2="225" y2="${cy}" stroke="#1e293b" stroke-width="2.5"/>`);
        svgParts.push(`<polygon points="234,${cy} 222,${cy - 6} 222,${cy + 6}" fill="#1e293b"/>`);
        svgParts.push(global.Dienes.renderBlockSvgInner(outBlk, 310, cy, 48));
        if (status) {
          svgParts.push(`<text x="358" y="${cy + 5}" text-anchor="middle" font-size="16" font-weight="800" fill="${status.ok ? '#15803d' : '#b91c1c'}">${status.ok ? '✓' : '✗'}</text>`);
        }
      });

      let bannerHtml = '';
      if (check96) {
        const okCount = check96.filter((r) => r.ok).length;
        if (okCount === check96.length) {
          bannerHtml = `<div class="status-banner success"><strong>¡Regla válida!</strong> La transformación que has configurado explica exactamente los ${okCount}/${check96.length} pares observados.</div>`;
        } else {
          bannerHtml = `<div class="status-banner error">Tu regla acierta en <strong>${okCount}</strong> de ${check96.length} pares. Revisa los pares marcados con ✗.</div>`;
        }
      }

      function renderMappingOptions(descKey, items) {
        return items
          .map((item) => {
            const cur = rule96[descKey][item.id];
            return `
              <div class="map-row">
                <span>${item.label} →</span>
                <select data-rule-desc="${descKey}" data-rule-from="${item.id}">
                  ${items
                    .map((opt) => `<option value="${opt.id}" ${cur === opt.id ? 'selected' : ''}>${opt.label}</option>`)
                    .join('')}
                </select>
              </div>
            `;
          })
          .join('');
      }

      contentEl.innerHTML = `
        ${bannerHtml}
        <div class="lab-grid-96">
          <div class="card" style="padding:16px">
            <h2 style="margin:0 0 4px;font-size:1.05rem">${data.title}</h2>
            <p class="muted" style="margin-bottom:12px">${data.subtitle}</p>
            <div class="svg-wrap">
              <svg viewBox="0 0 390 ${svgH}" width="390" height="${svgH}">${svgParts.join('')}</svg>
            </div>
          </div>

          <div class="card rule-builder-card">
            <h3 style="margin:0 0 10px;font-size:1rem">Configura tu hipótesis de regla</h3>
            <div class="descriptor-rule-box">
              <h4>Forma</h4>
              <div class="map-grid">${renderMappingOptions('forma', global.Dienes.FORMAS)}</div>
            </div>
            <div class="descriptor-rule-box">
              <h4>Color</h4>
              <div class="map-grid">${renderMappingOptions('color', global.Dienes.COLORES)}</div>
            </div>
            <div class="descriptor-rule-box">
              <h4>Tamaño</h4>
              <div class="map-grid">${renderMappingOptions('tamano', global.Dienes.TAMANOS)}</div>
            </div>
            <div class="descriptor-rule-box">
              <h4>Grosor</h4>
              <div class="map-grid">${renderMappingOptions('grosor', global.Dienes.GROSORES)}</div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('sel-96-case').addEventListener('change', (e) => {
        current96 = e.target.value;
        rule96 = defaultIdentityRuleMap();
        check96 = null;
        renderAct96();
      });
      document.getElementById('btn-96-reset').addEventListener('click', () => {
        rule96 = defaultIdentityRuleMap();
        check96 = null;
        renderAct96();
      });
      document.getElementById('btn-96-check').addEventListener('click', () => {
        check96 = evaluateCustomRuleOnPairs(rule96, ACT96_CASES[current96].pairs);
        renderAct96();
      });
      contentEl.querySelectorAll('[data-rule-desc]').forEach((sel) => {
        sel.addEventListener('change', (e) => {
          rule96[e.target.dataset.ruleDesc][e.target.dataset.ruleFrom] = e.target.value;
          check96 = null;
        });
      });
    }

    function renderFreeLab() {
      toolbarActionsEl.innerHTML = `
        <label class="field-label" for="sel-free-count">N.º máquinas:</label>
        <select id="sel-free-count" class="select-input">
          <option value="1" ${freeCount === 1 ? 'selected' : ''}>1 máquina</option>
          <option value="2" ${freeCount === 2 ? 'selected' : ''}>2 máquinas</option>
          <option value="3" ${freeCount === 3 ? 'selected' : ''}>3 máquinas</option>
        </select>
        <button id="btn-free-clear" class="btn btn-ghost" type="button">Vaciar</button>
        <button id="btn-free-check" class="btn btn-primary" type="button">Comprobar</button>
        <button id="btn-free-png" class="btn btn-accent" type="button">Descargar imagen (PNG)</button>
      `;

      let bannerHtml = '';
      if (freeCheck) {
        if (freeCheck.checked === 0) {
          bannerHtml = `<div class="status-banner warn">Coloca al menos dos bloques consecutivos para comprobar una transición.</div>`;
        } else if (freeCheck.errors === 0 && freeCheck.missing === 0) {
          bannerHtml = `<div class="status-banner success"><strong>¡Correcto!</strong> Toda la cadena (${freeCheck.checked}/${freeCheck.total}) cumple los operadores seleccionados.</div>`;
        } else if (freeCheck.errors === 0) {
          bannerHtml = `<div class="status-banner warn">Las transiciones completadas son válidas; faltan ${freeCheck.missing} pasos por rellenar.</div>`;
        } else {
          bannerHtml = `<div class="status-banner error">Hay ${freeCheck.errors} pasos que no cumplen el operador elegido.</div>`;
        }
      }

      contentEl.innerHTML = `
        ${bannerHtml}
        <div class="workspace-grid">
          <aside class="palette-sidebar card" id="free-palette-container"></aside>
          <div class="canvas-area card">
            <div class="canvas-header">
              <div>
                <h2>Máquina libre · Crea tu propia cadena de transformaciones</h2>
                <p class="muted">Elige el operador de cada máquina, coloca bloques lógicos en los huecos y comprueba el resultado.</p>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px">
              ${Array.from({ length: freeCount }, (_, i) => `
                <div>
                  <label class="field-label" style="display:block;margin-bottom:4px;font-size:0.82rem">Operador Máquina ${i + 1}:</label>
                  <select class="select-input" style="width:100%" data-free-op="${i}">
                    ${FREE_OPERATORS.map((op) => `<option value="${op.id}" ${freeOps[i] === op.id ? 'selected' : ''}>${op.label}</option>`).join('')}
                  </select>
                </div>
              `).join('')}
            </div>
            <div id="free-svg-wrap" class="svg-wrap"></div>
          </div>
        </div>
      `;

      freePalette = global.Dienes.createDienesPalette(document.getElementById('free-palette-container'));
      drawFreeSvg();

      document.getElementById('sel-free-count').addEventListener('change', (e) => {
        freeCount = Number(e.target.value);
        freeCheck = null;
        renderFreeLab();
      });
      contentEl.querySelectorAll('[data-free-op]').forEach((sel) => {
        sel.addEventListener('change', (e) => {
          freeOps[Number(e.target.dataset.freeOp)] = e.target.value;
          freeCheck = null;
          drawFreeSvg();
        });
      });
      document.getElementById('btn-free-clear').addEventListener('click', () => {
        freeSlots = [null, null, null, null];
        freeCheck = null;
        renderFreeLab();
      });
      document.getElementById('btn-free-check').addEventListener('click', () => {
        const statuses = {};
        let checked = 0;
        let errors = 0;
        for (let i = 0; i < freeCount; i++) {
          const inB = global.Dienes.getBlockById(freeSlots[i]);
          const outB = global.Dienes.getBlockById(freeSlots[i + 1]);
          if (!inB || !outB) continue;
          checked++;
          const op = FREE_OPERATORS.find((o) => o.id === freeOps[i]) || FREE_OPERATORS[0];
          const ok = global.BoardsData.isStepValid(op.rule, inB, outB);
          if (ok) {
            if (statuses[i] !== 'err') statuses[i] = 'ok';
            if (statuses[i + 1] !== 'err') statuses[i + 1] = 'ok';
          } else {
            errors++;
            statuses[i + 1] = 'err';
          }
        }
        freeCheck = { checked, errors, total: freeCount, missing: freeCount - checked, statuses };
        renderFreeLab();
      });
      document.getElementById('btn-free-png').addEventListener('click', () => {
        const svg = document.getElementById('free-lab-svg');
        global.ExportPng.exportSvgToPng(svg, 'practica9_maquina_libre.png', 'Laboratorio · Cadena de máquinas de cambio');
      });
    }

    function drawFreeSvg() {
      const wrap = document.getElementById('free-svg-wrap');
      if (!wrap) return;
      const slotW = 86;
      const machW = 175;
      const width = 48 + (freeCount + 1) * slotW + freeCount * machW;
      const height = 180;
      const cy = 96;
      const parts = [];

      for (let i = 0; i <= freeCount; i++) {
        const x = 24 + i * (slotW + machW);
        const blk = global.Dienes.getBlockById(freeSlots[i]);
        const st = freeCheck && freeCheck.statuses ? freeCheck.statuses[i] : null;
        let stroke = '#94a3b8';
        let fill = '#ffffff';
        let sw = 2;
        if (st === 'ok') { stroke = '#15803d'; fill = '#dcfce7'; sw = 3; }
        if (st === 'err') { stroke = '#b91c1c'; fill = '#fee2e2'; sw = 3; }
        const label = i === 0 ? 'Entrada' : i === freeCount ? 'Salida' : `Paso ${i}`;
        parts.push(`
          <g class="slot-group" data-free-slot="${i}">
            <text x="${x + slotW / 2}" y="${cy - 54}" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">${label}</text>
            <rect class="slot-bg" x="${x}" y="${cy - 43}" width="${slotW}" height="86" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="${blk ? 'none' : '5 4'}"/>
            ${blk ? global.Dienes.renderBlockSvgInner(blk, x + slotW / 2, cy, 62) : ''}
          </g>
        `);
        if (i < freeCount) {
          const mx = x + slotW + machW / 2;
          const op = FREE_OPERATORS.find((o) => o.id === freeOps[i]) || FREE_OPERATORS[0];
          parts.push(`
            <line x1="${x + slotW + 4}" y1="${cy}" x2="${mx - 62}" y2="${cy}" stroke="#1e293b" stroke-width="2.2"/>
            <polygon points="${mx - 58},${cy} ${mx - 68},${cy - 5} ${mx - 68},${cy + 5}" fill="#1e293b"/>
            <rect x="${mx - 56}" y="${cy - 36}" width="112" height="72" rx="14" fill="#f8fafc" stroke="#1e293b" stroke-width="2.2"/>
            <text x="${mx}" y="${cy - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">Máquina ${i + 1}</text>
            <text x="${mx}" y="${cy + 12}" text-anchor="middle" font-size="9.5" fill="#334155">${op.label.slice(0, 22)}</text>
            <line x1="${mx + 56}" y1="${cy}" x2="${x + slotW + machW - 8}" y2="${cy}" stroke="#1e293b" stroke-width="2.2"/>
            <polygon points="${x + slotW + machW - 3},${cy} ${x + slotW + machW - 13},${cy - 5} ${x + slotW + machW - 13},${cy + 5}" fill="#1e293b"/>
          `);
        }
      }

      wrap.innerHTML = `<svg id="free-lab-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${parts.join('')}</svg>`;
      wrap.querySelectorAll('[data-free-slot]').forEach((g) => {
        const idx = Number(g.dataset.freeSlot);
        g.addEventListener('click', () => {
          const sel = freePalette.getSelectedBlock();
          if (sel) {
            freeSlots[idx] = sel.id;
            freeCheck = null;
            drawFreeSvg();
          }
        });
        g.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          freeSlots[idx] = null;
          freeCheck = null;
          drawFreeSvg();
        });
        g.addEventListener('dragover', (e) => { e.preventDefault(); g.classList.add('drag-over'); });
        g.addEventListener('dragleave', () => g.classList.remove('drag-over'));
        g.addEventListener('drop', (e) => {
          e.preventDefault();
          g.classList.remove('drag-over');
          const bid = e.dataTransfer.getData('text/plain');
          if (global.Dienes.getBlockById(bid)) {
            freeSlots[idx] = bid;
            freeCheck = null;
            drawFreeSvg();
          }
        });
      });
    }

    function renderActiveSubtab() {
      subtabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.labTab === activeTab));
      if (activeTab === 'act96') {
        renderAct96();
      } else {
        renderFreeLab();
      }
    }

    subtabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.labTab;
        renderActiveSubtab();
      });
    });

    renderActiveSubtab();
  }

  global.LabView = {
    ACT96_CASES,
    evaluateCustomRuleOnPairs,
    createLabController
  };
})(typeof window !== 'undefined' ? window : globalThis);
