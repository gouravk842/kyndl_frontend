"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

import { cn } from "@/lib/utils";

export type MeadowTone = "day" | "twilight" | "night";

const SKY: Record<MeadowTone, string> = {
  day: "linear-gradient(180deg, #7eb7e4 0%, #d7ecf8 28%, #f6e2bf 58%, #e7d7a4 74%, #8fb56a 100%)",
  twilight:
    "linear-gradient(180deg, #24365c 0%, #6a4a62 36%, #d4896a 62%, #e7b48a 78%, #3d5a40 100%)",
  night:
    "linear-gradient(180deg, #070b16 0%, #10182c 34%, #1a2033 58%, #121c18 78%, #0a140e 100%)",
};

const GROUND: Record<MeadowTone, string> = {
  day: "#3f7a34",
  twilight: "#1d3a28",
  night: "#0c1a12",
};

const HILL_FAR: Record<MeadowTone, string> = {
  day: "#9bc56f",
  twilight: "#3e6a4c",
  night: "#1a3324",
};

const HILL_NEAR: Record<MeadowTone, string> = {
  day: "#5f9a46",
  twilight: "#234833",
  night: "#102418",
};

const GRASS: Record<MeadowTone, string[]> = {
  day: ["#1b5226", "#2c7434", "#4c9844", "#163f1c", "#87b85a", "#245e30"],
  twilight: ["#163828", "#1e4634", "#10281c", "#2a5640", "#0e2218"],
  night: ["#0c2016", "#143024", "#08140e", "#1a3828", "#06110c"],
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Blade = {
  id: number;
  d: string;
  colorIndex: number;
  delay: number;
  dur: number;
};

function buildBlades(count: number, seed: number): Blade[] {
  const rand = mulberry32(seed);
  const blades: Blade[] = [];
  for (let i = 0; i < count; i++) {
    const x = (i / count) * 1000 + rand() * (1000 / count);
    const h = 46 + rand() * 150;
    const lean = (rand() - 0.45) * 42;
    const tipX = x + lean;
    const tipY = 220 - h;
    const w = 2.4 + rand() * 3.4;
    const d = [
      `M ${x.toFixed(1)} 220`,
      `C ${(x + lean * 0.25).toFixed(1)} ${(220 - h * 0.42).toFixed(1)},`,
      `${(x + lean * 0.8).toFixed(1)} ${(tipY + 18).toFixed(1)},`,
      `${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
      `C ${(tipX + w * 0.7).toFixed(1)} ${(tipY + 22).toFixed(1)},`,
      `${(x + w).toFixed(1)} ${(220 - h * 0.28).toFixed(1)},`,
      `${(x + w * 0.45).toFixed(1)} 220 Z`,
    ].join(" ");
    blades.push({
      id: i,
      d,
      colorIndex: (rand() * 6) | 0,
      delay: rand() * -4,
      dur: 2.6 + rand() * 2.4,
    });
  }
  return blades;
}

const BLADE_CSS = `
.gl-blade {
  transform-box: fill-box;
  transform-origin: bottom center;
  animation: gl-blade var(--dur, 3.2s) ease-in-out infinite;
  animation-delay: var(--delay, 0s);
}
@keyframes gl-blade {
  0%, 100% { transform: rotate(-2.5deg); }
  50% { transform: rotate(3.5deg); }
}
.gl-mote {
  animation: gl-mote var(--dur, 9s) linear infinite;
  animation-delay: var(--delay, 0s);
}
@keyframes gl-mote {
  0% { transform: translate3d(0, 12px, 0); opacity: 0; }
  15% { opacity: 0.75; }
  100% { transform: translate3d(var(--dx, 10px), -90px, 0); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .gl-blade, .gl-mote { animation: none; }
}
`;

/** Sky, light, and hills. Grass is a separate layer so it can sit over the lily. */
export function MeadowScene({
  tone,
  className,
}: {
  tone: MeadowTone;
  className?: string;
}) {
  const motes = useMemo(() => {
    const rand = mulberry32(3);
    return Array.from({ length: 16 }, (_, i) => ({
      id: i,
      left: rand() * 100,
      top: 18 + rand() * 48,
      delay: rand() * -8,
      dur: 7 + rand() * 6,
      dx: `${(rand() - 0.5) * 28}px`,
      size: 2 + rand() * 2.5,
    }));
  }, []);

  const stars = useMemo(() => {
    const rand = mulberry32(9);
    return Array.from({ length: 36 }, (_, i) => ({
      id: i,
      left: rand() * 100,
      top: rand() * 52,
      size: rand() > 0.85 ? 2.2 : 1.3,
      opacity: 0.35 + rand() * 0.6,
    }));
  }, []);

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
      aria-hidden
    >
      <style>{BLADE_CSS}</style>
      {(Object.keys(SKY) as MeadowTone[]).map((key) => (
        <motion.div
          key={key}
          className="absolute inset-0"
          initial={false}
          animate={{ opacity: tone === key ? 1 : 0 }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
          style={{ background: SKY[key] }}
        />
      ))}

      <div className="kyndl-grain pointer-events-none absolute inset-0 opacity-40 mix-blend-soft-light" />

      {/* Sun, low enough to feel like late light rather than a sticker. */}
      <motion.div
        className="absolute left-[8%] size-28 rounded-full blur-[1px] sm:size-36"
        initial={false}
        animate={{
          opacity: tone === "night" ? 0 : tone === "twilight" ? 0.9 : 1,
          top: tone === "day" ? "54%" : "58%",
        }}
        transition={{ duration: 1.1 }}
        style={{
          background:
            "radial-gradient(circle, #fff8e8 0%, #ffd39a 32%, #f0a36a 58%, transparent 72%)",
          boxShadow: "0 0 80px 30px rgba(255, 196, 120, 0.35)",
        }}
      />

      <motion.div
        className="absolute top-[11%] right-[14%] size-14 rounded-full sm:size-16"
        initial={false}
        animate={{ opacity: tone === "day" ? 0 : 1 }}
        transition={{ duration: 1.1 }}
        style={{
          background:
            "radial-gradient(circle at 38% 38%, #fffdf8 0%, #efe6d4 46%, #d9d0c0 100%)",
          boxShadow: "0 0 36px 10px rgba(255, 244, 220, 0.28)",
        }}
      />

      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{
          opacity: tone === "night" ? 1 : tone === "twilight" ? 0.35 : 0,
        }}
        transition={{ duration: 1.1 }}
      >
        {stars.map((s) => (
          <span
            key={s.id}
            className="absolute rounded-full bg-white"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              opacity: s.opacity,
            }}
          />
        ))}
      </motion.div>

      <motion.div
        className="absolute top-[8%] -left-[10%] h-24 w-[55%] rounded-full bg-white/50 blur-3xl"
        animate={{ x: ["0%", "12%", "0%"] }}
        transition={{ duration: 36, repeat: Infinity, ease: "easeInOut" }}
        style={{ opacity: tone === "night" ? 0.05 : 0.55 }}
      />
      <motion.div
        className="absolute top-[16%] left-[40%] h-20 w-[42%] rounded-full bg-white/40 blur-3xl"
        animate={{ x: ["0%", "-10%", "0%"] }}
        transition={{ duration: 42, repeat: Infinity, ease: "easeInOut" }}
        style={{ opacity: tone === "night" ? 0.04 : 0.4 }}
      />

      <div
        className="absolute inset-x-0 bottom-0 h-[34%]"
        style={{ background: GROUND[tone] }}
      />

      <svg
        className="absolute inset-x-0 bottom-[8%] h-[42%] w-full"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
      >
        <path
          fill={HILL_FAR[tone]}
          d="M0 230 C 180 150, 360 190, 560 140 C 820 80, 1040 170, 1440 120 L1440 360 L0 360 Z"
        />
        <path
          fill={HILL_NEAR[tone]}
          d="M0 270 C 220 210, 420 250, 700 200 C 980 150, 1200 230, 1440 190 L1440 360 L0 360 Z"
        />
      </svg>

      {motes.map((m) => (
        <span
          key={m.id}
          className="gl-mote absolute rounded-full bg-white"
          style={{
            left: `${m.left}%`,
            top: `${m.top}%`,
            width: m.size,
            height: m.size,
            ["--dur" as string]: `${m.dur}s`,
            ["--delay" as string]: `${m.delay}s`,
            ["--dx" as string]: m.dx,
            opacity: tone === "night" ? 0.85 : 0.7,
          }}
        />
      ))}
    </div>
  );
}

/** Blades and a few wildflowers along the bottom of the field. */
export function MeadowForeground({
  tone,
  className,
}: {
  tone: MeadowTone;
  className?: string;
}) {
  const blades = useMemo(() => buildBlades(78, 11), []);
  const palette = GRASS[tone];

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 h-[30%] overflow-visible",
        className,
      )}
      aria-hidden
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1000 220"
        preserveAspectRatio="xMidYMax slice"
      >
        {blades.map((b) => (
          <path
            key={b.id}
            d={b.d}
            fill={palette[b.colorIndex % palette.length]!}
            className="gl-blade"
            style={{
              ["--dur" as string]: `${b.dur}s`,
              ["--delay" as string]: `${b.delay}s`,
            }}
          />
        ))}
      </svg>
    </div>
  );
}
