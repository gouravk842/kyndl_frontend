/**
 * Painted sunflower — 2D contour bloom from the wow demo.
 * Contours load from /garden-letter/painted-sunflower-regions.json.
 */

let regionsPromise = null;

/** Prefetch contours so the first Painted mount isn't racing a network round-trip. */
export function preloadPaintedSunflowerRegions() {
  return loadRegions().catch(() => null);
}

function loadRegions() {
  if (!regionsPromise) {
    regionsPromise = fetch("/garden-letter/painted-sunflower-regions.json")
      .then((res) => {
        if (!res.ok) throw new Error(`regions HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data) || !data.length) {
          throw new Error("regions payload empty");
        }
        return /** @type {{ c: number[]; p: number[][] }[]} */ (data);
      })
      .catch((err) => {
        regionsPromise = null;
        throw err;
      });
  }
  return regionsPromise;
}

/** Near-black silhouette fills from the demo background — skip on our night sky. */
function isBackdrop(color) {
  const [r, g, b] = color;
  return r + g + b < 100;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @returns {Promise<{ setPaused: (paused: boolean) => void, dispose: () => void } | null>}
 */
export async function mountPaintedSunflowerEngine(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;

  // Size immediately so a slow fetch doesn't leave the default 300×150 buffer.
  let W = 1;
  let H = 1;
  let dpr = 1;
  function resize() {
    const parentRect = canvas.parentElement?.getBoundingClientRect();
    const cssW = Math.max(1, canvas.clientWidth || parentRect?.width || 1);
    const cssH = Math.max(1, canvas.clientHeight || parentRect?.height || 1);
    W = cssW;
    H = cssH;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bufW = Math.max(1, Math.floor(W * dpr));
    const bufH = Math.max(1, Math.floor(H * dpr));
    if (canvas.width !== bufW || canvas.height !== bufH) {
      canvas.width = bufW;
      canvas.height = bufH;
    }
    canvas.style.width = "100%";
    canvas.style.height = "100%";
  }
  resize();

  const regions = await loadRegions();

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const region of regions) {
    for (const p of region.p) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
  }
  const dataW = maxX - minX || 1;
  const dataH = maxY - minY || 1;
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  let revealed = 0;
  let angle = 0;
  let frame = 0;
  let paused = false;
  let disposed = false;
  let raf = 0;

  function drawRegion(region, scale, dot) {
    if (isBackdrop(region.c)) return;
    const [r, g, b] = region.c;
    ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    for (const p of region.p) {
      const x = (p[0] - centerX) * scale;
      const y = (centerY - p[1]) * scale;
      ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
    }
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const scale = Math.min((W * 0.92) / dataW, (H * 0.88) / dataH);
    const dot = Math.max(1.25, scale);
    const originX = W * 0.5;
    const originY = H * 0.5;

    ctx.translate(originX, originY);
    ctx.rotate(angle);
    for (let i = 0; i < revealed; i++) {
      drawRegion(regions[i], scale, dot);
    }
  }

  function loop() {
    if (disposed) return;
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    if (
      cssW > 1 &&
      cssH > 1 &&
      (Math.abs(cssW - W) > 1 || Math.abs(cssH - H) > 1)
    ) {
      resize();
    }
    if (!paused) {
      frame++;
      if (revealed < regions.length) {
        revealed = Math.min(regions.length, revealed + (frame < 40 ? 3 : 1));
      }
      angle += 0.0015;
      render();
    }
    raf = requestAnimationFrame(loop);
  }

  const onResize = () => {
    resize();
    render();
  };
  window.addEventListener("resize", onResize);
  const ro = new ResizeObserver(onResize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);

  resize();
  // Full bloom immediately — the reveal still advances for late joiners,
  // but the first paint should already read as a sunflower.
  revealed = regions.length;
  render();
  requestAnimationFrame(() => {
    if (!disposed) {
      resize();
      render();
    }
  });
  raf = requestAnimationFrame(loop);

  return {
    setPaused(next) {
      paused = next;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    },
  };
}
