// Shared helpers for the geometry figures: an oblique 3-D projection and
// small UI controls (segmented chips) that live in the plot's settings card.
window.Fig = (function () {
  'use strict';

  // Oblique projection: rotate around the vertical axis, then shear depth.
  // Returns [x, y] in the plot's 2-D coordinates.
  function view3(opts) {
    const o = opts || {};
    const yaw = ((o.yaw == null ? 0 : o.yaw) * Math.PI) / 180;
    const kx = o.kx == null ? 0.58 : o.kx;
    const ky = o.ky == null ? 0.36 : o.ky;
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    return (x, y, z) => {
      const xr = c * x - s * y;
      const yr = s * x + c * y;
      const zz = z || 0;
      return [xr + kx * zz, yr + ky * zz];
    };
  }

  // Filled / stroked polygon given in 2-D plot coordinates.
  function poly(p, pts, o) {
    const opts = o || {};
    const ctx = p.ctx;
    ctx.save();
    ctx.beginPath();
    pts.forEach((pt, i) => {
      const [sx, sy] = p.map(pt[0], pt[1]);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    if (opts.fill) {
      ctx.fillStyle = opts.fill;
      ctx.fill();
    }
    if (opts.stroke) {
      ctx.strokeStyle = opts.stroke;
      ctx.lineWidth = opts.width || 1.6;
      if (opts.dash) ctx.setLineDash(opts.dash);
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function line3(p, proj, a, b, o) {
    const A = proj(a[0], a[1], a[2] || 0);
    const B = proj(b[0], b[1], b[2] || 0);
    p.line(A[0], A[1], B[0], B[1], o);
  }

  function dot3(p, proj, a, o) {
    const A = proj(a[0], a[1], a[2] || 0);
    p.dot(A[0], A[1], o);
  }

  function text3(p, proj, a, label, o) {
    const A = proj(a[0], a[1], a[2] || 0);
    p.text(A[0], A[1], label, o);
  }

  // Arrow in projected space: segment plus a small open arrowhead at b.
  function arrow3(p, proj, a, b, o) {
    const opts = o || {};
    const A = proj(a[0], a[1], a[2] || 0);
    const B = proj(b[0], b[1], b[2] || 0);
    p.line(A[0], A[1], B[0], B[1], opts);
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const head = opts.head || 0.15;
    p.line(B[0], B[1], B[0] - ux * head - uy * head * 0.55, B[1] - uy * head + ux * head * 0.55, {
      color: opts.color,
      width: opts.width,
    });
    p.line(B[0], B[1], B[0] - ux * head + uy * head * 0.55, B[1] - uy * head - ux * head * 0.55, {
      color: opts.color,
      width: opts.width,
    });
  }

  // A 3-D parallelogram (a plane patch) from four corner points.
  function plane3(p, proj, corners, o) {
    poly(p, corners.map((c) => proj(c[0], c[1], c[2] || 0)), o);
  }

  // Segmented buttons in the plot's settings card. Returns a handle whose
  // .value is updated, and calls onChange(value) on every click.
  function chips(panel, items, onChange, initial) {
    if (panel) panel.setAttribute('data-focus-panel', '');
    const bar = document.createElement('div');
    bar.className = 'chips';
    bar.setAttribute('role', 'group');
    const first = items[0] && items[0].value != null ? items[0].value : items[0];
    let current = initial != null ? initial : first;
    const buttons = items.map((item) => {
      const value = item && item.value != null ? item.value : item;
      const label = item && item.label != null ? item.label : item;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.textContent = label;
      btn.dataset.value = String(value);
      btn.addEventListener('click', () => {
        current = value;
        buttons.forEach((b) => b.classList.toggle('is-on', b.dataset.value === String(current)));
        onChange(current);
      });
      bar.appendChild(btn);
      return btn;
    });
    buttons.forEach((b) => b.classList.toggle('is-on', b.dataset.value === String(current)));
    if (panel) panel.appendChild(bar);
    return {
      get value() {
        return current;
      },
    };
  }

  return { view3, poly, line3, dot3, text3, arrow3, plane3, chips };
})();
