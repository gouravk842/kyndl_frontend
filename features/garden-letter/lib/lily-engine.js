/**
 * Point-line garden renderer for Garden Letter.
 * Blooms: lily, rose, tulip, sunflower (point-lines), peony.
 * Painted sunflower uses a separate 2D engine.
 */

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

const FLOWER_KINDS = new Set(["lily", "rose", "tulip", "sunflower", "peony"]);

/**
 * @param {HTMLCanvasElement} canvas
 * @param {"lily"|"rose"|"tulip"|"sunflower"|"peony"} [flower]
 * @returns {{ setPaused: (paused: boolean) => void, dispose: () => void } | null}
 */
export function mountLilyEngine(canvas, flower = "lily") {
  const kind = FLOWER_KINDS.has(flower) ? flower : "lily";
  const gl = canvas.getContext("webgl", {
    antialias: true,
    alpha: true,
    premultipliedAlpha: false,
  });
  if (!gl) return null;

  let _s = 20261110;
  function rand() {
    _s = (_s * 1664525 + 1013904223) >>> 0;
    return _s / 4294967296;
  }
  const rnd = (a, b) => a + rand() * (b - a);
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const smooth = (a, b, x) => {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const mix3 = (a, b, t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
  const norm = (v) => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const shade = (c, s) => [
    Math.min(1, c[0] * s),
    Math.min(1, c[1] * s),
    Math.min(1, c[2] * s),
  ];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const LIGHT = norm([-0.35, 0.55, 0.78]);

  const PTS = [];
  const HAIR = [];
  const CONN = [];
  const surfSamples = [];

  function put(arr, p, c, v, seed, flag) {
    arr.push(p[0], p[1], p[2], c[0], c[1], c[2], v[0], v[1], v[2], seed, flag);
  }

  function frame(center, axis) {
    const Z = norm(axis);
    let X = cross([0, 1, 0], Z);
    if (Math.hypot(...X) < 1e-3) X = [1, 0, 0];
    X = norm(X);
    const Y = cross(Z, X);
    return {
      pt: (p) => [
        center[0] + X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
        center[1] + X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
        center[2] + X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2],
      ],
      dir: (p) => [
        X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2],
        X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2],
        X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2],
      ],
    };
  }

  function petalSurface(o) {
    const N = 140;
    const R = new Float32Array(N + 1);
    const Zt = new Float32Array(N + 1);
    const PH = new Float32Array(N + 1);
    // Absolute r0/z0 (sunflower rays); otherwise a small fraction of petal length.
    let r = o.r0 != null ? o.r0 : 0.03 * o.L;
    let z = o.z0 != null ? o.z0 : 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const ph = o.phi0 + o.a1 * u + o.a2 * u * u * u;
      R[i] = r;
      Zt[i] = z;
      PH[i] = ph;
      r += (Math.sin(ph) * o.L) / N;
      z += (Math.cos(ph) * o.L) / N;
    }
    const ca = Math.cos(o.az);
    const sa = Math.sin(o.az);
    const form = o.form || "point";
    const wp = o.wp || 0.78;
    const wq = o.wq || 0.72;
    const width = (u) => {
      const uc = clamp(u, 0, 1);
      if (form === "round") {
        const grow = smooth(0, 0.16, uc);
        const tip = Math.max(0.42, 1 - smooth(0.8, 1, uc));
        const belly = Math.sin(Math.PI * clamp(uc * 0.9, 0, 1));
        return (
          o.W * grow * tip * (0.62 + 0.38 * Math.pow(Math.max(belly, 0), 0.45))
        );
      }
      // Rose petal: narrow base, broad heart belly, soft cleft tip.
      if (form === "heart") {
        const grow = Math.pow(smooth(0, 0.18, uc), 0.7);
        const tip = 1 - 0.22 * smooth(0.82, 1, uc);
        const belly = Math.pow(
          Math.sin(Math.PI * clamp(uc * 0.92, 0, 1)),
          0.42,
        );
        const cleft = 1 - 0.28 * Math.pow(smooth(0.78, 1, uc), 1.4);
        return o.W * grow * tip * cleft * (0.42 + 0.58 * belly);
      }
      // Tulip tepal: long egg silhouette, gentle point — not a star.
      if (form === "cup") {
        const grow = Math.pow(smooth(0, 0.12, uc), 0.85);
        const tip = Math.pow(Math.max(0.08, 1 - smooth(0.62, 1, uc)), 0.75);
        const belly = Math.pow(
          Math.sin(Math.PI * clamp(uc * 0.88, 0, 1)),
          0.55,
        );
        return o.W * grow * tip * (0.72 + 0.28 * Math.max(belly, 0));
      }
      // Peony petal: soft round lobe with gentle ruffled edge.
      if (form === "ruffle") {
        const grow = Math.pow(smooth(0, 0.1, uc), 0.75);
        const tip = Math.max(0.45, 1 - 0.28 * smooth(0.72, 1, uc));
        const belly = Math.pow(
          Math.sin(Math.PI * clamp(uc * 0.95, 0, 1)),
          0.38,
        );
        const jag =
          1 +
          0.08 *
            Math.sin(uc * 14 + (o.ph || 0)) *
            Math.sin(uc * 9 - (o.ph || 0) * 0.6) *
            smooth(0.35, 0.9, uc);
        return o.W * grow * tip * (0.55 + 0.45 * belly) * jag;
      }
      let w = o.W * Math.pow(Math.sin(Math.PI * Math.pow(uc, wp)), wq);
      if (o.serr) {
        w *=
          1 +
          o.serr *
            (Math.abs(Math.sin(uc * (o.sf || 70))) - 0.5) *
            smooth(0.05, 0.3, uc);
      }
      if (o.notch) w *= 1 - o.notch * smooth(0.9, 1, uc);
      return w;
    };
    function pos(u, v) {
      const uc = clamp(u, 0, 1);
      const f = uc * N;
      const i = Math.min(N - 1, f | 0);
      const t = f - i;
      const rr = R[i] + (R[i + 1] - R[i]) * t;
      const zz = Zt[i] + (Zt[i + 1] - Zt[i]) * t;
      const ph = PH[i] + (PH[i + 1] - PH[i]) * t;
      const w = width(uc);
      const nr = -Math.cos(ph);
      const nz = Math.sin(ph);
      const tw = o.tw * uc;
      const ct = Math.cos(tw);
      const st = Math.sin(tw);
      const off =
        w *
        (-o.k * v * v +
          o.ruf *
            Math.sin(uc * o.fr + o.ph + v * 1.3) *
            v *
            v *
            smooth(0.15, 0.6, uc) +
          o.ruf *
            0.5 *
            Math.sin(uc * o.fr * 2.3 + o.ph * 2 - v * 2.0) *
            Math.abs(v) *
            v *
            v *
            uc -
          0.1 * Math.exp(-(v * v) / 0.02));
      const sv = v * w;
      const sideAmt = sv * ct - off * st;
      const nAmt = sv * st + off * ct;
      const rad = rr + nr * nAmt;
      const zloc = zz + nz * nAmt;
      const tang = sideAmt + o.bend * uc * uc * o.L;
      return [ca * rad - sa * tang, sa * rad + ca * tang, zloc];
    }
    function inner(u) {
      const i = Math.round(clamp(u, 0, 1) * N);
      const ph = PH[i];
      return [-Math.cos(ph) * ca, -Math.cos(ph) * sa, Math.sin(ph)];
    }
    return { pos, width, inner };
  }

  const C = {
    crimson: [0.82, 0.07, 0.27],
    pink: [0.95, 0.33, 0.52],
    pale: [1.0, 0.86, 0.91],
    deep: [0.46, 0.01, 0.14],
    nectar: [0.9, 0.82, 0.22],
    backPink: [0.8, 0.42, 0.55],
    backGreen: [0.66, 0.7, 0.34],
    wiltY: [0.88, 0.76, 0.26],
    wiltP: [0.74, 0.4, 0.5],
    leafD: [0.1, 0.26, 0.08],
    leafL: [0.32, 0.52, 0.18],
    leafVein: [0.55, 0.72, 0.32],
    gold: [1.0, 0.68, 0.03],
    goldL: [1.0, 0.8, 0.12],
    goldEdge: [1.0, 0.91, 0.42],
    vein: [0.88, 0.44, 0.02],
    rayBase: [0.74, 0.3, 0.02],
    rayBack: [0.9, 0.64, 0.08],
    rayBackG: [0.42, 0.5, 0.12],
    bractD: [0.1, 0.27, 0.06],
    bractL: [0.34, 0.54, 0.15],
    bractTip: [0.14, 0.2, 0.05],
  };

  const PALETTES = {
    lily: {
      mid: C.crimson,
      edge: C.pale,
      deep: C.deep,
      throat: C.nectar,
      backA: C.backPink,
      backB: C.backGreen,
      spots: true,
      hair: [0.97, 0.8, 0.86],
      hairTip: [1, 0.95, 0.96],
      bud: [0.88, 0.84, 0.3],
    },
    rose: {
      mid: [0.78, 0.04, 0.12],
      edge: [0.95, 0.55, 0.58],
      deep: [0.22, 0.01, 0.04],
      throat: [0.48, 0.03, 0.08],
      backA: [0.42, 0.06, 0.1],
      backB: [0.3, 0.16, 0.12],
      spots: false,
      hair: [0.9, 0.35, 0.4],
      hairTip: [1, 0.78, 0.8],
      bud: [0.55, 0.08, 0.14],
    },
    tulip: {
      mid: [0.92, 0.22, 0.18],
      edge: [1, 0.86, 0.62],
      deep: [0.62, 0.06, 0.1],
      throat: [0.98, 0.88, 0.28],
      backA: [0.78, 0.32, 0.2],
      backB: [0.58, 0.42, 0.18],
      spots: false,
      hair: [0.98, 0.72, 0.52],
      hairTip: [1, 0.96, 0.86],
      bud: [0.82, 0.28, 0.16],
    },
    sunflower: {
      mid: [0.93, 0.62, 0.05],
      edge: [0.99, 0.9, 0.35],
      deep: [0.55, 0.28, 0.02],
      throat: [0.98, 0.82, 0.2],
      backA: [0.72, 0.48, 0.08],
      backB: [0.4, 0.42, 0.1],
      spots: false,
      hair: [0.98, 0.86, 0.4],
      hairTip: [1, 0.96, 0.7],
      bud: [0.9, 0.72, 0.16],
    },
    peony: {
      mid: [0.94, 0.55, 0.7],
      edge: [1, 0.96, 0.97],
      deep: [0.7, 0.22, 0.4],
      throat: [0.98, 0.72, 0.8],
      backA: [0.82, 0.42, 0.58],
      backB: [0.58, 0.38, 0.42],
      spots: false,
      hair: [0.98, 0.78, 0.86],
      hairTip: [1, 0.96, 0.98],
      bud: [0.9, 0.5, 0.64],
    },
  };

  function addPetal(fr, o, mode, nPts, nHair, fade = false) {
    const S = petalSurface(o);
    const pal = PALETTES[mode] || PALETTES.lily;
    const spots = [];
    if (mode !== "leaf" && pal.spots) {
      for (let i = 0; i < (mode === "lily" ? 110 : 40); i++) {
        spots.push([
          0.07 + 0.62 * Math.pow(rand(), 1.25),
          rnd(-0.8, 0.8),
          rnd(0.004, 0.011) * o.L,
        ]);
      }
    }
    for (let i = 0; i < nPts; i++) {
      const u = Math.pow(rand(), 0.85);
      const v = rnd(-1, 1);
      const av = Math.abs(v);
      const P = S.pos(u, v);
      const e = 0.004;
      const Pu = S.pos(u + e, v);
      const Pv = S.pos(u, v + e);
      let nl = norm(
        cross(
          [Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]],
          [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]],
        ),
      );
      const ni = S.inner(u);
      if (nl[0] * ni[0] + nl[1] * ni[1] + nl[2] * ni[2] < 0) {
        nl = [-nl[0], -nl[1], -nl[2]];
      }
      let n = fr.dir(nl);
      const W = fr.pt(P);
      const front = n[2] > 0;
      if (!front) n = [-n[0], -n[1], -n[2]];
      let c;
      if (mode === "leaf") {
        c = mix3(C.leafD, C.leafL, 0.2 + 0.5 * rand() * (0.4 + 0.6 * u));
        const lat = Math.abs(Math.sin((u * 7.5 - av * 1.6) * Math.PI));
        if (lat < 0.1 && av < 0.92) c = mix3(c, C.leafVein, 0.45 * (1 - av));
        if (av < 0.05) c = mix3(c, C.leafVein, 0.75);
        c = mix3(c, C.leafD, smooth(0.9, 1, av) * 0.4);
      } else if (mode === "bract") {
        c = mix3(C.bractD, C.bractL, 0.25 + 0.55 * rand() * (1 - 0.5 * u));
        if (av < 0.07) c = mix3(c, C.leafVein, 0.5);
        c = mix3(c, C.bractTip, smooth(0.75, 1, u) * 0.6);
      } else if (mode === "ray") {
        if (front) {
          c = mix3(C.gold, C.goldL, smooth(0.2, 0.9, u) * 0.7);
          c = mix3(
            c,
            C.goldEdge,
            Math.max(smooth(0.72, 1, av) * 0.65, smooth(0.9, 1, u) * 0.35),
          );
          const vn = Math.pow(Math.abs(Math.cos(v * Math.PI * (o.nv || 4))), 8);
          c = mix3(c, C.vein, 0.32 * vn * smooth(0.04, 0.45, u) * (1 - av));
          if (av < 0.07) c = mix3(c, C.vein, 0.3);
          c = mix3(c, C.rayBase, (1 - smooth(0.0, 0.2, u)) * 0.85);
        } else {
          c = mix3(C.rayBack, C.rayBackG, (1 - smooth(0.0, 0.32, u)) * 0.75);
          const vn = Math.pow(Math.abs(Math.cos(v * Math.PI * (o.nv || 4))), 8);
          c = mix3(c, C.vein, 0.22 * vn * (1 - av));
        }
      } else if (mode === "wilt") {
        c = mix3(
          C.wiltY,
          C.wiltP,
          smooth(0.25, 0.9, av) * 0.8 + 0.15 * Math.sin(u * 9 + v * 3),
        );
        c = mix3(c, C.pale, smooth(0.86, 1, av) * 0.8);
      } else if (front) {
        if (mode === "rose") {
          // Velvet crimson body; rolled rim stays warm, not washed-out pink.
          c = mix3(pal.deep, pal.mid, smooth(0.08, 0.6, u));
          c = mix3(
            c,
            pal.edge,
            Math.max(smooth(0.72, 1, av) * 0.55, smooth(0.85, 1, u) * 0.35),
          );
          if (av < 0.12 && u > 0.18)
            c = mix3(c, pal.deep, 0.45 * (1 - av / 0.12));
          c = mix3(c, pal.throat, (1 - smooth(0.0, 0.3, u)) * 0.4 * (1 - av));
        } else if (mode === "tulip") {
          // Coral egg cup: soft cream tip, yellow blotch at the floor.
          c = mix3(
            pal.mid,
            pal.edge,
            smooth(0.55, 1, u) * 0.7 + smooth(0.65, 1, av) * 0.35,
          );
          const blotch =
            (1 - smooth(0.0, 0.32, u)) * (1 - smooth(0.12, 0.5, av));
          c = mix3(c, pal.throat, blotch * 0.98);
          if (av < 0.07) c = mix3(c, pal.deep, 0.18 * (1 - av / 0.07));
        } else if (mode === "peony") {
          // Soft ball: blush midtones, nearly white ruffled edges.
          c = mix3(
            pal.mid,
            pal.edge,
            smooth(0.2, 0.88, av) * 0.92 + smooth(0.65, 1, u) * 0.4,
          );
          c = mix3(c, pal.deep, (1 - smooth(0.12, 0.5, u)) * 0.32 * (1 - av));
          c = mix3(c, pal.throat, (1 - smooth(0.0, 0.35, u)) * 0.22);
        } else {
          c = mix3(pal.mid, pal.edge, smooth(0.3, 0.85, av));
          if (av < 0.12 && u > 0.25)
            c = mix3(c, pal.deep, 0.35 * (1 - av / 0.12));
          c = mix3(
            c,
            pal.edge,
            Math.max(smooth(0.8, 1.0, av), smooth(0.86, 1, u) * 0.55),
          );
          const nect =
            (1 - smooth(0.12, 0.5, u)) *
            (1 - smooth(0.08, 0.3 + 0.2 * (1 - u), av));
          c = mix3(c, pal.throat, nect);
        }
      } else {
        c = mix3(pal.backA, pal.backB, (1 - smooth(0.0, 0.35, av)) * 0.75);
        c = mix3(c, pal.edge, smooth(0.8, 1, av) * 0.7);
      }
      if (fade) c = mix3(c, [0.62, 0.5, 0.22], 0.42);
      if (pal.spots && mode !== "leaf" && (front || mode === "wilt")) {
        const w = S.width(u);
        for (let s = 0; s < spots.length; s++) {
          const sp = spots[s];
          const du = (u - sp[0]) * o.L;
          const dv = (v - sp[1]) * w;
          if (du * du * 0.5 + dv * dv < sp[2] * sp[2]) {
            c = mix3(c, C.deep, mode === "lily" ? 0.9 : 0.5);
            break;
          }
        }
      }
      const diff = Math.max(
        0,
        n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2],
      );
      let sh =
        (0.36 + 0.8 * diff) *
        (0.55 + 0.45 * smooth(0, 0.3, u)) *
        (0.84 + 0.3 * rand());
      if (rand() < 0.04) sh *= 1.5;
      c = [
        Math.min(1, c[0] * sh),
        Math.min(1, c[1] * sh),
        Math.min(1, c[2] * sh),
      ];
      put(PTS, W, c, [0, 0, 0], rand(), 0);
      if (i % 14 === 0) surfSamples.push(W);
    }
    for (let i = 0; i < nHair; i++) {
      const u = 0.06 + 0.94 * Math.pow(rand(), 0.8);
      const v = rand() < 0.5 ? -1 : 1;
      const P = S.pos(u, v);
      const Q = S.pos(Math.min(1.02, u + 0.03 * rnd(-1, 2)), v * 1.3);
      let d = norm([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]);
      d = norm([
        d[0] + rnd(-0.45, 0.45),
        d[1] + rnd(-0.45, 0.45),
        d[2] + rnd(-0.45, 0.45),
      ]);
      const hairScale = o.form === "round" ? 0.22 : 1;
      const len =
        o.L *
        (mode === "ray" ? rnd(0.06, 0.17) : rnd(0.025, 0.075)) *
        hairScale *
        (rand() < 0.08 ? 2.2 : 1) *
        (mode === "leaf" || mode === "bract" ? 0.6 : 1);
      const W = fr.pt(P);
      const V = fr.dir(d).map((x) => x * len);
      const base =
        mode === "leaf" || mode === "bract"
          ? [0.5, 0.68, 0.36]
          : mode === "ray"
            ? [1.0, 0.9, 0.58]
            : mode === "wilt"
              ? [0.95, 0.88, 0.6]
              : pal.hair;
      const tip =
        mode === "leaf" || mode === "bract"
          ? [0.86, 0.94, 0.72]
          : mode === "ray"
            ? [1.0, 0.99, 0.93]
            : mode === "wilt"
              ? [1, 0.95, 0.7]
              : pal.hairTip;
      const seed = rand();
      put(HAIR, W, base, V, seed, 0);
      put(HAIR, W, tip, V, seed, 1);
    }
  }

  function petalOpts(L, az, inner, droop) {
    return {
      L: L * rnd(0.9, 1.06),
      W: L * (inner ? rnd(0.2, 0.235) : rnd(0.15, 0.18)),
      az,
      phi0: droop ? rnd(0.05, 0.25) : rnd(0.7, 0.9),
      a1: droop ? rnd(0.3, 0.7) : rnd(0.9, 1.25),
      a2: droop ? rnd(0.2, 1.2) : rnd(1.2, 2.3),
      tw: rnd(-1.0, 1.0),
      bend: rnd(-0.18, 0.18),
      k: rnd(0.22, 0.4),
      ruf: rnd(0.16, 0.3),
      fr: rnd(16, 26),
      ph: rnd(0, TAU),
    };
  }

  function addStamens(fr, L) {
    const base = rnd(0, TAU);
    for (let i = 0; i < 7; i++) {
      const pist = i === 6;
      const a = pist ? rnd(0, TAU) : base + (i * TAU) / 6 + rnd(-0.25, 0.25);
      const len = L * (pist ? 0.78 : rnd(0.55, 0.68));
      const spread = pist ? 0.12 : rnd(0.28, 0.42);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const at = (t) => {
        const r = spread * len * t * t;
        const z = len * t * (1 - 0.15 * t);
        return [ca * r, sa * r, z];
      };
      for (let k = 0; k < 520; k++) {
        const t = rand();
        const p = at(t);
        const j = 0.007 * L;
        const c = pist
          ? [0.72, 0.8, 0.42]
          : mix3([0.8, 0.86, 0.36], [0.97, 0.8, 0.2], t);
        const sh = rnd(0.7, 1.15);
        put(
          PTS,
          fr.pt([p[0] + rnd(-j, j), p[1] + rnd(-j, j), p[2] + rnd(-j, j)]),
          c.map((x) => Math.min(1, x * sh)),
          [0, 0, 0],
          rand(),
          0,
        );
      }
      const tip = at(1);
      const t0 = at(0.96);
      const ax = norm([tip[0] - t0[0], tip[1] - t0[1], tip[2] - t0[2]]);
      const side = norm(cross(ax, [ca, sa, 0.3]));
      for (let k = 0; k < (pist ? 160 : 420); k++) {
        const s = rnd(-1, 1);
        const th = rnd(0, TAU);
        const rr = (pist ? 0.022 : 0.02) * L * Math.sqrt(1 - s * s);
        const along = pist ? ax : side;
        const o2 = cross(along, pist ? side : ax);
        const hl = (pist ? 0.02 : 0.075) * L;
        const p = [0, 1, 2].map(
          (q) =>
            tip[q] +
            along[q] * s * hl +
            (o2[q] * Math.cos(th) + (pist ? side[q] : ax[q]) * Math.sin(th)) *
              rr,
        );
        const c = pist
          ? [0.45, 0.5, 0.22]
          : mix3([0.55, 0.2, 0.05], [0.9, 0.5, 0.15], rand());
        put(PTS, fr.pt(p), c, [0, 0, 0], rand(), 0);
      }
    }
  }

  function addLily(center, axis, L, opts = {}) {
    const fr = frame(center, axis);
    const base = rnd(0, TAU);
    const droop = !!opts.wilt;
    const n = opts.n || 15000;
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 3; i++) {
        const az = base + (i * TAU) / 3 + (k ? TAU / 6 : 0) + rnd(-0.12, 0.12);
        addPetal(
          fr,
          petalOpts(L, az, k === 1, droop),
          droop ? "wilt" : "lily",
          k ? n : (n * 0.8) | 0,
          droop ? 400 : 700,
        );
      }
    }
    if (!droop) addStamens(fr, L);
  }

  function addRose(center, axis, L, wilt) {
    const fr = frame(center, axis);
    // Classic garden rose: tight spiral core → mid swirl → few open outer hearts.
    const layers = wilt
      ? [
          {
            n: 5,
            len: [0.32, 0.42],
            W: [0.38, 0.48],
            phi: [0.08, 0.22],
            a1: [0.1, 0.22],
            a2: [0.12, 0.35],
            k: [0.55, 0.7],
          },
          {
            n: 6,
            len: [0.5, 0.68],
            W: [0.34, 0.44],
            phi: [0.2, 0.45],
            a1: [0.18, 0.35],
            a2: [0.2, 0.5],
            k: [0.45, 0.6],
          },
        ]
      : [
          {
            n: 6,
            len: [0.28, 0.4],
            W: [0.42, 0.54],
            phi: [0.06, 0.16],
            a1: [0.01, 0.06],
            a2: [0.0, 0.04],
            k: [0.82, 0.95],
          },
          {
            n: 10,
            len: [0.44, 0.6],
            W: [0.38, 0.48],
            phi: [0.28, 0.48],
            a1: [0.06, 0.14],
            a2: [0.02, 0.08],
            k: [0.68, 0.82],
          },
          {
            n: 6,
            len: [0.66, 0.85],
            W: [0.34, 0.44],
            phi: [0.58, 0.82],
            a1: [0.14, 0.26],
            a2: [0.04, 0.14],
            k: [0.52, 0.68],
          },
        ];
    let az = rnd(0, TAU);
    let li = 0;
    for (const layer of layers) {
      for (let i = 0; i < layer.n; i++) {
        const t = i / Math.max(1, layer.n - 1);
        const len =
          L *
          (layer.len[0] + (layer.len[1] - layer.len[0]) * t) *
          rnd(0.96, 1.04);
        addPetal(
          fr,
          {
            form: "heart",
            L: len,
            W: len * rnd(layer.W[0], layer.W[1]),
            az: az + rnd(-0.05, 0.05),
            phi0: rnd(layer.phi[0], layer.phi[1]),
            a1: rnd(layer.a1[0], layer.a1[1]),
            a2: rnd(layer.a2[0], layer.a2[1]),
            tw: rnd(-0.2, 0.2) * (li === layers.length - 1 ? 1.2 : 0.6),
            bend: rnd(-0.04, 0.04),
            k: rnd(layer.k[0], layer.k[1]),
            ruf: li === layers.length - 1 ? rnd(0.03, 0.07) : rnd(0.01, 0.03),
            fr: rnd(3, 5.5),
            ph: rnd(0, TAU),
          },
          "rose",
          li === 0 ? 2200 : li === 1 ? 3200 : 4800,
          li === layers.length - 1 ? 28 : 8,
          wilt,
        );
        az += GOLDEN * 1.55;
      }
      li++;
    }
    // Velvet dark heart at the spiral center.
    if (!wilt) {
      for (let i = 0; i < 1100; i++) {
        const s = Math.pow(rand(), 0.55);
        const th = rnd(0, TAU);
        const r = L * 0.055 * s;
        const z = L * (0.06 + 0.2 * (1 - s));
        put(
          PTS,
          fr.pt([r * Math.cos(th), r * Math.sin(th), z]),
          shade(
            mix3([0.18, 0.015, 0.03], [0.42, 0.04, 0.08], rand()),
            rnd(0.7, 1.15),
          ),
          [0, 0, 0],
          rand(),
          0,
        );
      }
    }
  }

  function addTulip(center, axis, L, wilt) {
    const fr = frame(center, axis);
    const base = rnd(0, TAU);
    // Six elongated tepals forming a closed egg cup (not a lily star).
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 3; i++) {
        const outer = k === 0;
        const len = L * (outer ? rnd(1.0, 1.06) : rnd(0.92, 0.98));
        addPetal(
          fr,
          {
            form: "cup",
            L: len,
            // Half-width keeps an egg cup — wide enough to read as a bloom.
            W: len * (outer ? rnd(0.24, 0.28) : rnd(0.21, 0.25)),
            az: base + (i * TAU) / 3 + (k ? TAU / 6 : 0) + rnd(-0.02, 0.02),
            // Upright goblet with a soft tip flare (not a lily star).
            phi0: wilt ? rnd(0.06, 0.18) : rnd(0.08, 0.14),
            a1: wilt ? rnd(0.22, 0.4) : rnd(0.1, 0.18),
            a2: wilt ? rnd(0.15, 0.4) : rnd(-0.06, 0.02),
            tw: rnd(-0.04, 0.04),
            bend: rnd(-0.015, 0.015),
            k: wilt ? rnd(0.35, 0.5) : rnd(0.58, 0.72),
            ruf: rnd(0.002, 0.012),
            fr: rnd(2, 3),
            ph: rnd(0, TAU),
          },
          "tulip",
          outer ? 11000 : 9500,
          12,
          wilt,
        );
      }
    }
    if (!wilt) {
      // Yellow basal blotch / ovary floor.
      for (let i = 0; i < 800; i++) {
        const f = Math.sqrt(rand());
        const th = rnd(0, TAU);
        const r = L * 0.1 * f;
        put(
          PTS,
          fr.pt([r * Math.cos(th), r * Math.sin(th), L * 0.03 * (1 - f)]),
          shade(
            mix3([0.98, 0.9, 0.28], [0.94, 0.7, 0.12], f * rand()),
            rnd(0.85, 1.2),
          ),
          [0, 0, 0],
          rand(),
          0,
        );
      }
      addStamens(fr, L * 0.38);
    }
  }

  function rayOpts(L, Rd, az, inner) {
    const l = L * rnd(0.88, 1.08) * (inner ? 0.9 : 1);
    return {
      L: l,
      W: l * rnd(0.19, 0.24),
      az,
      phi0: inner ? rnd(1.05, 1.3) : rnd(1.3, 1.52),
      a1: rnd(0.0, 0.45),
      a2: rnd(-0.2, 0.55),
      tw: rnd(-0.6, 0.6),
      bend: rnd(-0.12, 0.12),
      k: rnd(0.25, 0.5),
      ruf: rnd(0.03, 0.09),
      fr: rnd(8, 14),
      ph: rnd(0, TAU),
      r0: Rd * (inner ? 0.88 : 0.96),
      z0: inner ? Rd * 0.05 : -Rd * 0.02,
      wp: 0.6,
      wq: 0.55,
      notch: rand() < 0.3 ? 0.25 : 0,
      nv: rnd(3.5, 5.5),
    };
  }

  function addDisk(fr, Rd, Nf) {
    const sp = (Rd * 1.75) / Math.sqrt(Nf);
    const domeH = Rd * 0.13;
    const zf = (r) => {
      const f = r / Rd;
      return domeH * (1 - f * f) - Rd * 0.025 * Math.exp(-f * f * 25);
    };
    const nrm = (x, y) =>
      norm([(2 * domeH * x) / (Rd * Rd), (2 * domeH * y) / (Rd * Rd), 1]);
    for (let i = 0; i < Nf; i++) {
      const f = (i + 0.5) / Nf;
      const r = Rd * Math.sqrt(f);
      const th = i * GOLDEN;
      const cx = r * Math.cos(th);
      const cy = r * Math.sin(th);
      const cz = zf(r);
      const n = fr.dir(nrm(cx, cy));
      const diff = Math.max(0, dot3(n, LIGHT));
      let c;
      if (f < 0.07) {
        c = mix3([0.36, 0.42, 0.12], [0.24, 0.17, 0.05], smooth(0.01, 0.07, f));
      } else if (f < 0.6) {
        c = mix3([0.2, 0.09, 0.025], [0.3, 0.12, 0.03], smooth(0.07, 0.6, f));
      } else {
        c = mix3([0.4, 0.13, 0.03], [0.58, 0.27, 0.04], smooth(0.6, 1, f));
      }
      const open = f > 0.55 && rand() < smooth(0.55, 0.95, f);
      const ring =
        0.8 +
        0.4 * (0.5 + 0.5 * Math.cos((i * TAU * 13) / 34)) * smooth(0.1, 0.3, f);
      for (let k = 0; k < 9; k++) {
        const a = rnd(0, TAU);
        const q = Math.sqrt(rand());
        const rr = sp * 0.48 * q;
        const bump = sp * 0.45 * (1 - q * q);
        let col = shade(c, (0.6 + 0.7 * (1 - q)) * ring);
        if (open && k < 3)
          col = mix3([1.0, 0.78, 0.15], [1.0, 0.6, 0.08], rand());
        if (f < 0.07 && k < 2) col = [0.55, 0.62, 0.22];
        let s = (0.42 + 0.85 * diff) * rnd(0.85, 1.15);
        if (rand() < 0.03) s *= 1.6;
        put(
          PTS,
          fr.pt([cx + rr * Math.cos(a), cy + rr * Math.sin(a), cz + bump]),
          shade(col, s),
          [0, 0, 0],
          rand(),
          0,
        );
      }
      if (i % 3 === 0) surfSamples.push(fr.pt([cx, cy, cz]));
      if (open && rand() < 0.55) {
        const d = fr
          .dir(
            norm([
              (cx / Rd) * 0.6 + rnd(-0.3, 0.3),
              (cy / Rd) * 0.6 + rnd(-0.3, 0.3),
              1,
            ]),
          )
          .map((x) => x * sp * rnd(1.4, 2.6));
        const seed = rand();
        const p = fr.pt([cx, cy, cz + sp * 0.3]);
        put(HAIR, p, [0.5, 0.2, 0.04], d, seed, 0);
        put(HAIR, p, [1.0, 0.85, 0.3], d, seed, 1);
      }
    }
    for (let i = 0; i < Nf * 3; i++) {
      const r = Rd * Math.sqrt(rand());
      const th = rnd(0, TAU);
      put(
        PTS,
        fr.pt([r * Math.cos(th), r * Math.sin(th), zf(r) - sp * 0.1]),
        shade([0.07, 0.035, 0.012], rnd(0.6, 1.3)),
        [0, 0, 0],
        rand(),
        0,
      );
    }
  }

  function addBack(fr, Rd, nBract) {
    for (let i = 0; i < 5000; i++) {
      const f = Math.sqrt(rand());
      const th = rnd(0, TAU);
      const r = Rd * 0.95 * f;
      const z = -Rd * 0.34 * Math.pow(Math.max(0, 1 - f * f), 0.6) - 0.01;
      const n = fr.dir(
        norm([Math.cos(th) * f, Math.sin(th) * f, -(1 - f) - 0.3]),
      );
      const c = mix3(
        [0.16, 0.32, 0.08],
        [0.36, 0.52, 0.16],
        0.3 + 0.5 * f * rand(),
      );
      const s =
        (0.3 + 0.8 * Math.max(0, Math.abs(dot3(n, LIGHT)))) * rnd(0.85, 1.15);
      const p = fr.pt([r * Math.cos(th), r * Math.sin(th), z]);
      put(PTS, p, shade(c, s), [0, 0, 0], rand(), 0);
      if (i % 20 === 0) surfSamples.push(p);
    }
    const base = rnd(0, TAU);
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < nBract; i++) {
        const L = Rd * rnd(0.55, 0.78) * (j ? 0.8 : 1);
        addPetal(
          fr,
          {
            L,
            W: L * rnd(0.3, 0.38),
            az: base + (i + j * 0.5) * (TAU / nBract) + rnd(-0.06, 0.06),
            phi0: j ? rnd(2.0, 2.4) : rnd(1.55, 1.85),
            a1: rnd(0.2, 0.6),
            a2: rnd(0, 0.4),
            tw: rnd(-0.4, 0.4),
            bend: rnd(-0.1, 0.1),
            k: 0.3,
            ruf: 0.04,
            fr: 8,
            ph: rnd(0, TAU),
            r0: Rd * (j ? 0.72 : 0.9),
            z0: -Rd * (j ? 0.18 : 0.06),
            wp: 0.45,
            wq: 0.8,
          },
          "bract",
          700,
          80,
        );
      }
    }
  }

  function addSunflower(center, axis, Rd, L, nRay, Nf) {
    const fr = frame(center, axis);
    const base = rnd(0, TAU);
    const scale = Math.pow(L / 0.55, 2);
    addBack(fr, Rd, Math.round(nRay * 0.42));
    const nIn = Math.round(nRay * 0.8);
    for (let i = 0; i < nRay; i++) {
      addPetal(
        fr,
        rayOpts(L, Rd, base + (i * TAU) / nRay + rnd(-0.04, 0.04), false),
        "ray",
        (2600 * scale) | 0,
        280,
      );
    }
    for (let i = 0; i < nIn; i++) {
      addPetal(
        fr,
        rayOpts(L, Rd, base + ((i + 0.5) * TAU) / nIn + rnd(-0.05, 0.05), true),
        "ray",
        (2400 * scale) | 0,
        220,
      );
    }
    addDisk(fr, Rd, Nf);
  }

  function addSunflowerBud(center, axis, L) {
    const fr = frame(center, axis);
    for (let i = 0; i < 6000; i++) {
      const s = rand();
      const th = rnd(0, TAU);
      const rad =
        0.26 * L * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.8)), 0.7);
      const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), s * 0.6 * L]);
      const n = fr.dir(norm([Math.cos(th), Math.sin(th), 0.4 - s]));
      const c = mix3([0.18, 0.34, 0.08], [0.42, 0.56, 0.16], rand() * 0.6);
      put(
        PTS,
        p,
        shade(c, (0.3 + 0.8 * Math.max(0, dot3(n, LIGHT))) * rnd(0.85, 1.15)),
        [0, 0, 0],
        rand(),
        0,
      );
      if (i % 14 === 0) surfSamples.push(p);
    }
    for (let i = 0; i < 8; i++) {
      const l = L * rnd(0.18, 0.26);
      addPetal(
        fr,
        {
          L: l,
          W: l * 0.28,
          az: (i * TAU) / 8 + rnd(-0.2, 0.2),
          phi0: rnd(0.05, 0.3),
          a1: rnd(0.2, 0.6),
          a2: 0.3,
          tw: rnd(-0.5, 0.5),
          bend: 0,
          k: 0.4,
          ruf: 0.05,
          fr: 8,
          ph: rnd(0, TAU),
          r0: L * 0.03,
          z0: L * 0.5,
          wp: 0.6,
          wq: 0.55,
          nv: 4,
        },
        "ray",
        500,
        60,
      );
    }
    const nb = 26;
    for (let i = 0; i < nb; i++) {
      const t = i / nb;
      const l = L * (0.38 + 0.32 * t);
      addPetal(
        fr,
        {
          L: l,
          W: l * 0.36,
          az: i * GOLDEN * 2.0,
          phi0: 0.15 + 0.5 * t,
          a1: -0.25 + 0.9 * t,
          a2: 0.4 * t,
          tw: rnd(-0.3, 0.3),
          bend: rnd(-0.08, 0.08),
          k: 0.4,
          ruf: 0.03,
          fr: 7,
          ph: rnd(0, TAU),
          r0: L * (0.16 + 0.08 * t),
          z0: L * (0.28 - 0.26 * t),
          wp: 0.45,
          wq: 0.8,
        },
        "bract",
        650,
        80,
      );
    }
  }

  function addSunflowerLeaf(origin, axis, az, L) {
    const fr = frame(origin, axis);
    addPetal(
      fr,
      {
        L,
        W: L * 0.42,
        az,
        phi0: rnd(1.0, 1.3),
        a1: rnd(0.3, 0.6),
        a2: rnd(0, 0.5),
        tw: rnd(-0.5, 0.5),
        bend: rnd(-0.1, 0.1),
        k: 0.35,
        ruf: 0.06,
        fr: 9,
        ph: rnd(0, TAU),
        wp: 0.5,
        wq: 0.7,
        serr: 0.08,
        sf: 70,
      },
      "leaf",
      8000,
      420,
    );
  }

  function addPeony(center, axis, L, wilt) {
    const fr = frame(center, axis);
    // Soft pom-pom: nested rings of rounded ruffled lobes (not a chaos cloud).
    const rings = wilt
      ? [
          { n: 8, len: 0.4, W: 0.48, phi: [0.15, 0.4], a1: [0.15, 0.35] },
          { n: 10, len: 0.58, W: 0.5, phi: [0.35, 0.7], a1: [0.2, 0.45] },
        ]
      : [
          { n: 8, len: 0.34, W: 0.46, phi: [0.2, 0.42], a1: [0.05, 0.14] },
          { n: 12, len: 0.5, W: 0.5, phi: [0.45, 0.72], a1: [0.1, 0.22] },
          { n: 14, len: 0.68, W: 0.52, phi: [0.78, 1.12], a1: [0.18, 0.32] },
        ];
    let az0 = rnd(0, TAU);
    for (let ri = 0; ri < rings.length; ri++) {
      const ring = rings[ri];
      for (let i = 0; i < ring.n; i++) {
        const len = L * ring.len * rnd(0.94, 1.06);
        addPetal(
          fr,
          {
            form: "ruffle",
            L: len,
            W: len * ring.W * rnd(0.92, 1.08),
            az: az0 + (i * TAU) / ring.n + rnd(-0.06, 0.06),
            phi0: rnd(ring.phi[0], ring.phi[1]),
            a1: rnd(ring.a1[0], ring.a1[1]),
            a2: wilt ? rnd(0.15, 0.45) : rnd(0.04, 0.16),
            tw: rnd(-0.55, 0.55),
            bend: rnd(-0.08, 0.08),
            k: rnd(0.4, 0.58),
            ruf: rnd(0.1, 0.2),
            fr: rnd(8, 14),
            ph: rnd(0, TAU),
          },
          "peony",
          ri === rings.length - 1 ? 3800 : 2600,
          ri === rings.length - 1 ? 18 : 6,
          wilt,
        );
      }
      az0 += TAU / (ring.n * 2);
    }
    // Blush core fills the ball so it reads as a solid peony head.
    if (!wilt) {
      for (let i = 0; i < 1600; i++) {
        const s = Math.pow(rand(), 0.5);
        const th = rnd(0, TAU);
        const ph = rnd(0, Math.PI);
        const r = L * 0.26 * s;
        put(
          PTS,
          fr.pt([
            r * Math.sin(ph) * Math.cos(th),
            r * Math.sin(ph) * Math.sin(th),
            L * 0.1 + r * Math.cos(ph) * 0.5,
          ]),
          shade(
            mix3([0.88, 0.4, 0.55], [1, 0.9, 0.93], rand()),
            rnd(0.75, 1.15),
          ),
          [0, 0, 0],
          rand(),
          0,
        );
      }
    }
  }

  function addBloom(center, axis, L, bloom, wilt) {
    if (bloom === "rose") return addRose(center, axis, L * 0.98, wilt);
    if (bloom === "tulip") return addTulip(center, axis, L * 1.02, wilt);
    if (bloom === "peony") return addPeony(center, axis, L * 1.05, wilt);
    addLily(center, axis, L, { wilt, n: wilt ? 9000 : 15000 });
  }

  function buildSunflowerScene() {
    const root = [0.1, -2.6, -0.4];
    const F = [
      {
        c: [-0.55, 0.78, 0.05],
        a: [-0.36, 0.22, 0.9],
        Rd: 0.3,
        L: 0.52,
        n: 34,
        nf: 1100,
      },
      {
        c: [0.74, 0.05, 0.25],
        a: [0.42, -0.06, 0.9],
        Rd: 0.25,
        L: 0.43,
        n: 28,
        nf: 800,
      },
      {
        c: [-0.66, -1.0, 0.15],
        a: [-0.48, -0.3, 0.82],
        Rd: 0.22,
        L: 0.38,
        n: 24,
        nf: 600,
      },
    ];
    const nod = {
      c: [0.82, -1.2, -0.15],
      a: [0.8, -0.45, -0.4],
      Rd: 0.21,
      L: 0.36,
      n: 21,
      nf: 450,
    };
    const bud = { c: [0.3, 1.25, -0.3], a: [0.2, 0.95, 0.2], L: 0.55 };
    for (const f of [...F, nod]) {
      const ax = norm(f.a);
      const att = [
        f.c[0] - ax[0] * f.Rd * 0.35,
        f.c[1] - ax[1] * f.Rd * 0.35,
        f.c[2] - ax[2] * f.Rd * 0.35,
      ];
      const ctrl =
        f === nod
          ? [att[0] - 0.05, att[1] + 0.55, att[2] + 0.1]
          : [
              att[0] - ax[0] * 0.7,
              att[1] - ax[1] * 0.7 - 0.3,
              att[2] - ax[2] * 0.7,
            ];
      addStem(att, ctrl, root, f === F[0] ? 0.042 : 0.034);
    }
    addStem(bud.c, [bud.c[0] - 0.1, bud.c[1] - 0.8, bud.c[2]], root, 0.028);
    addSunflowerLeaf([0.05, 0.6, -0.3], [0.2, 0.9, 0.3], 0.3, 0.85);
    addSunflowerLeaf([0.1, -0.25, -0.3], [-0.1, 0.9, 0.3], 2.6, 0.8);
    addSunflowerLeaf([0.2, -0.6, -0.35], [0.5, 0.7, 0.3], 0.0, 0.9);
    addSunflowerLeaf([0.1, -1.5, -0.3], [-0.5, 0.6, 0.4], 3.3, 0.78);
    addSunflowerLeaf([0.35, 0.85, -0.4], [0.6, 0.6, 0.2], 0.4, 0.62);
    addSunflowerLeaf([0.15, -1.95, -0.35], [0.6, 0.5, 0.3], 0.2, 0.7);
    addSunflowerBud(bud.c, bud.a, bud.L);
    addSunflower(nod.c, nod.a, nod.Rd, nod.L, nod.n, nod.nf);
    for (const f of F) addSunflower(f.c, f.a, f.Rd, f.L, f.n, f.nf);
  }

  function addLeaf(origin, axis, az, L) {
    const fr = frame(origin, axis);
    addPetal(
      fr,
      {
        L,
        W: L * 0.13,
        az,
        phi0: rnd(0.9, 1.3),
        a1: rnd(0.2, 0.6),
        a2: rnd(0, 0.5),
        tw: rnd(-0.5, 0.5),
        bend: rnd(-0.1, 0.1),
        k: 0.5,
        ruf: 0.05,
        fr: 9,
        ph: rnd(0, TAU),
      },
      "leaf",
      6500,
      160,
    );
  }

  function addBud(center, axis, L, tint) {
    const fr = frame(center, axis);
    for (let i = 0; i < 9000; i++) {
      const s = rand();
      const th = rnd(0, TAU);
      const rib = Math.cos(3 * th);
      const rad =
        0.17 *
        L *
        Math.pow(Math.sin(Math.PI * Math.pow(s, 0.72)), 0.8) *
        (1 + 0.1 * rib);
      const p = fr.pt([rad * Math.cos(th), rad * Math.sin(th), s * L]);
      let n = fr.dir(norm([Math.cos(th), Math.sin(th), 0.25 - s * 0.5]));
      if (n[2] < 0) n = n.map((x) => -x);
      let c = mix3(
        [0.28, 0.46, 0.14],
        tint || [0.88, 0.84, 0.3],
        smooth(0.05, 0.55, s),
      );
      if (rib < -0.75) c = mix3(c, [0.3, 0.4, 0.1], 0.6);
      const sh =
        (0.3 +
          0.8 *
            Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])) *
        rnd(0.85, 1.15);
      put(
        PTS,
        p,
        c.map((x) => Math.min(1, x * sh)),
        [0, 0, 0],
        rand(),
        0,
      );
      if (i % 14 === 0) surfSamples.push(p);
      if (i % 22 === 0) {
        const d = fr
          .dir(
            norm([
              Math.cos(th) + rnd(-0.4, 0.4),
              Math.sin(th) + rnd(-0.4, 0.4),
              rnd(-0.3, 0.5),
            ]),
          )
          .map((x) => x * L * rnd(0.02, 0.05));
        const seed = rand();
        put(HAIR, p, [0.9, 0.88, 0.5], d, seed, 0);
        put(HAIR, p, [1, 1, 0.85], d, seed, 1);
      }
    }
  }

  function addStem(a, ctrl, b, rad) {
    for (let i = 0; i < 4200; i++) {
      const t = rand();
      const m = 1 - t;
      const th = rnd(0, TAU);
      const c = [0, 1, 2].map(
        (q) => m * m * a[q] + 2 * m * t * ctrl[q] + t * t * b[q],
      );
      const n = [Math.cos(th), 0, Math.sin(th)];
      const p = [c[0] + n[0] * rad, c[1], c[2] + n[2] * rad];
      const sh =
        (0.25 +
          0.75 * Math.max(0, n[0] * LIGHT[0] + Math.abs(n[2]) * LIGHT[2])) *
        rnd(0.8, 1.15);
      put(PTS, p, [0.22 * sh, 0.42 * sh, 0.13 * sh], [0, 0, 0], rand(), 0);
      if (i % 40 === 0) surfSamples.push(p);
    }
  }

  function buildConnections() {
    const bins = new Map();
    const bh = 0.022;
    surfSamples.forEach((p, i) => {
      const k = Math.floor(p[1] / bh);
      if (!bins.has(k)) bins.set(k, []);
      bins.get(k).push(i);
    });
    let made = 0;
    let guard = 0;
    while (made < 6000 && guard++ < 200000) {
      const a = surfSamples[(rand() * surfSamples.length) | 0];
      const row = bins.get(Math.floor(a[1] / bh) + ((rand() * 3) | 0) - 1);
      if (!row) continue;
      const b = surfSamples[row[(rand() * row.length) | 0]];
      const dx = Math.abs(a[0] - b[0]);
      if (dx < 0.25 || dx > 1.3) continue;
      const z = Math.min(a[2], b[2]) - rnd(0.2, 0.5);
      const g = rnd(0.3, 0.9);
      const col =
        kind === "sunflower" && rand() < 0.25
          ? [g, g * 0.78, g * 0.3]
          : [g, g * 0.95, g * 0.93];
      put(CONN, [a[0], a[1], z], col, [0, 0, 0], rand(), 0);
      put(CONN, [b[0], b[1], z], col, [0, 0, 0], rand(), 0);
      made++;
    }
  }

  function buildScene(bloom) {
    if (bloom === "sunflower") {
      buildSunflowerScene();
      buildConnections();
      return;
    }
    const root = [0.12, -2.5, -0.35];
    const F = [
      { c: [-0.52, 0.8, 0.0], a: [-0.72, 0.28, 0.63], L: 1.15 },
      { c: [0.52, 0.18, 0.28], a: [0.3, 0.02, 0.95], L: 1.2 },
      { c: [-0.6, -0.85, 0.12], a: [-0.42, -0.5, 0.75], L: 1.18 },
    ];
    const wilt = { c: [0.78, -0.8, -0.1], a: [0.22, -0.95, 0.2], L: 0.95 };
    const bud = { c: [0.34, 1.2, -0.3], a: [0.25, 0.95, 0.15], L: 0.72 };
    for (const f of [...F, wilt, bud]) {
      const ax = norm(f.a);
      const back = [
        f.c[0] - ax[0] * 0.7,
        f.c[1] - ax[1] * 0.7 - 0.3,
        f.c[2] - ax[2] * 0.7,
      ];
      addStem(f.c, back, root, 0.032);
    }
    addLeaf([0.05, 0.75, -0.3], [0.2, 0.9, 0.3], 0.3, 0.9);
    addLeaf([0.1, -0.2, -0.3], [-0.1, 0.9, 0.3], 2.6, 0.85);
    addLeaf([0.2, -0.5, -0.35], [0.5, 0.7, 0.3], 0.0, 0.95);
    addLeaf([0.1, -1.4, -0.3], [-0.5, 0.6, 0.4], 3.3, 0.8);
    addLeaf([0.55, 0.9, -0.4], [0.6, 0.6, 0.2], 0.4, 0.7);
    addBud(bud.c, bud.a, bud.L, (PALETTES[bloom] || PALETTES.lily).bud);
    addBloom(wilt.c, wilt.a, wilt.L, bloom, true);
    for (const f of F) addBloom(f.c, f.a, f.L, bloom, false);
    buildConnections();
  }

  buildScene(kind);

  const VS = `
attribute vec3 aPos, aCol, aVec; attribute vec2 aSF;
uniform mat3 uR; uniform float uT, uF, uAsp, uPs, uAlpha, uBias, uHair;
varying vec4 vC;
vec3 flow(vec3 p, float t){
  return vec3(
    sin(p.y*1.9 + t*0.55) + 0.6*sin(p.z*3.1 + p.x*1.3 + t*0.37),
    sin(p.x*2.2 + t*0.47 + 1.7) + 0.6*sin(p.z*2.7 - t*0.41 + p.y*0.9),
    sin(p.x*2.9 + p.y*1.1 + t*0.43) + 0.6*sin(p.y*2.5 - t*0.52));
}
void main(){
  float s = aSF.x, tip = aSF.y;
  vec3 p = aPos;
  p += 0.045 * flow(p, uT);
  p += 0.012 * flow(p*3.7 + 4.0, uT*1.9);
  p += 0.0035 * vec3(sin(uT*2.3 + s*90.0), cos(uT*2.9 + s*70.0), sin(uT*1.7 + s*50.0));
  vec3 hv = aVec * uHair * (0.7 + 0.5*sin(uT*1.4 + s*40.0));
  hv += length(aVec) * 0.4 * vec3(sin(uT*2.1 + s*61.0), cos(uT*1.7 + s*47.0), sin(uT*1.3 + s*29.0));
  p += tip * hv;
  vec3 q = uR * p;
  float w = 6.0 - q.z;
  gl_Position = vec4(q.x*uF/uAsp, (q.y + 0.06)*uF, (-q.z*0.15 - uBias)*w, w);
  gl_PointSize = uPs * 6.0 / w;
  vC = vec4(aCol, uAlpha * (1.0 - 0.45*tip));
}`;
  const FS = `precision mediump float; varying vec4 vC; uniform float uRound;
void main(){
  float a = vC.a;
  if (uRound > 0.5) {
    vec2 p = gl_PointCoord - vec2(0.5);
    float d = dot(p, p);
    if (d > 0.25) discard;
    a *= smoothstep(0.25, 0.05, d);
  }
  gl_FragColor = vec4(vC.rgb, a);
}`;

  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s) || "shader compile failed");
    }
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const loc = {
    aPos: gl.getAttribLocation(prog, "aPos"),
    aCol: gl.getAttribLocation(prog, "aCol"),
    aVec: gl.getAttribLocation(prog, "aVec"),
    aSF: gl.getAttribLocation(prog, "aSF"),
  };
  const U = {
    uR: gl.getUniformLocation(prog, "uR"),
    uT: gl.getUniformLocation(prog, "uT"),
    uF: gl.getUniformLocation(prog, "uF"),
    uAsp: gl.getUniformLocation(prog, "uAsp"),
    uPs: gl.getUniformLocation(prog, "uPs"),
    uAlpha: gl.getUniformLocation(prog, "uAlpha"),
    uBias: gl.getUniformLocation(prog, "uBias"),
    uHair: gl.getUniformLocation(prog, "uHair"),
    uRound: gl.getUniformLocation(prog, "uRound"),
  };

  function buf(arr) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    return { b, n: arr.length / 11 };
  }
  const B = { pts: buf(PTS), hair: buf(HAIR), conn: buf(CONN) };

  function bind(o) {
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    const S = 44;
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(loc.aCol);
    gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, S, 12);
    gl.enableVertexAttribArray(loc.aVec);
    gl.vertexAttribPointer(loc.aVec, 3, gl.FLOAT, false, S, 24);
    gl.enableVertexAttribArray(loc.aSF);
    gl.vertexAttribPointer(loc.aSF, 2, gl.FLOAT, false, S, 36);
  }

  let W = 1;
  let H = 1;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let paused = false;
  let t = 0;
  let last = performance.now();
  let raf = 0;
  let disposed = false;

  function resize() {
    const parent = canvas.parentElement;
    const rect = parent?.getBoundingClientRect();
    W = Math.max(1, rect?.width || canvas.clientWidth || 1);
    H = Math.max(1, rect?.height || canvas.clientHeight || 1);
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  const onPointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    mouse.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.ty = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };
  const onResize = () => resize();
  window.addEventListener("pointermove", onPointer);
  window.addEventListener("resize", onResize);
  const ro = new ResizeObserver(onResize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);
  resize();

  function frameLoop(now) {
    if (disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!paused) t += dt;
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    const ay = Math.sin(t * 0.23) * 0.1 + mouse.x * 0.28;
    const ax = Math.sin(t * 0.17 + 1) * 0.04 + mouse.y * 0.16;
    const cy = Math.cos(ay);
    const sy = Math.sin(ay);
    const cx = Math.cos(ax);
    const sx = Math.sin(ax);
    const R = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
    const asp = canvas.width / canvas.height;
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniformMatrix3fv(U.uR, false, R);
    gl.uniform1f(U.uT, t);
    gl.uniform1f(U.uAsp, asp);
    gl.uniform1f(U.uF, Math.min(6 / 2.0, (6 * asp) / 1.8));
    gl.uniform1f(
      U.uPs,
      Math.max(1.6, (Math.min(canvas.height, canvas.width * 1.2) / 900) * 2.5),
    );
    gl.uniform1f(U.uHair, 1.0 + 0.45 * Math.sin(t * 0.55));

    gl.depthMask(true);
    gl.uniform1f(U.uAlpha, 1);
    gl.uniform1f(U.uBias, 0);
    gl.uniform1f(U.uRound, 1);
    bind(B.pts);
    gl.drawArrays(gl.POINTS, 0, B.pts.n);

    gl.depthMask(false);
    gl.uniform1f(U.uRound, 0);
    gl.uniform1f(U.uAlpha, 0.1);
    bind(B.conn);
    gl.drawArrays(gl.LINES, 0, B.conn.n);
    gl.uniform1f(U.uAlpha, 0.7);
    gl.uniform1f(U.uBias, 0.004);
    bind(B.hair);
    gl.drawArrays(gl.LINES, 0, B.hair.n);
    raf = requestAnimationFrame(frameLoop);
  }
  raf = requestAnimationFrame(frameLoop);

  return {
    setPaused(next) {
      paused = next;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      gl.deleteBuffer(B.pts.b);
      gl.deleteBuffer(B.hair.b);
      gl.deleteBuffer(B.conn.b);
      gl.deleteProgram(prog);
    },
  };
}
