(function (global) {
  'use strict';

  function exportSvgToPng(svgEl, filename, titleText) {
    if (!svgEl) return;
    const vb = svgEl.viewBox.baseVal;
    const svgW = (vb && vb.width) ? vb.width : svgEl.getBoundingClientRect().width || 1000;
    const svgH = (vb && vb.height) ? vb.height : svgEl.getBoundingClientRect().height || 600;

    const clone = svgEl.cloneNode(true);
    // Quitar botones interactivos de borrado del PNG exportado
    clone.querySelectorAll('.slot-clear-btn').forEach((n) => n.remove());

    const padTop = titleText ? 44 : 16;
    const pad = 16;
    const outW = svgW + pad * 2;
    const outH = svgH + padTop + pad;

    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', svgW);
    clone.setAttribute('height', svgH);

    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(clone);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const img = new Image();
    img.onload = function () {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(outW * scale);
      canvas.height = Math.round(outH * scale);
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);

      if (titleText) {
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 18px system-ui, -apple-system, Segoe UI, sans-serif';
        ctx.fillText(titleText, pad, 28);
      }

      ctx.drawImage(img, pad, padTop, svgW, svgH);
      URL.revokeObjectURL(url);

      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(pngBlob);
        a.download = filename || 'practica9.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      }, 'image/png');
    };
    img.src = url;
  }

  global.ExportPng = {
    exportSvgToPng
  };
})(typeof window !== 'undefined' ? window : globalThis);
