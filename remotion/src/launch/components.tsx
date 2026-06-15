import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  random,
} from "remotion";
import { COLORS, FONT } from "./theme";

// ── Logo mark ──────────────────────────────────────────────────────────────
// The REAL Malleabite brand mark: a quadrant "diamond" — three solid purple
// triangles plus one dashed-outline triangle (the "malleable / fill-in" motif).
// Vector-faithful to public/logo-quadrant.svg (viewBox 0 0 256 256, #8B5CF6).
//
// `draw` (0..1) optionally animates the dashed quadrant drawing itself in; the
// solid quadrants can pop via `solidIn` (0..1) for an assembling-logo reveal.
export const LogoMark: React.FC<{
  size?: number;
  glow?: boolean;
  draw?: number; // 0..1 progress of the dashed top-right outline
  solidIn?: number; // 0..1 reveal of the three solid quadrants
}> = ({ size = 96, glow = true, draw = 1, solidIn = 1 }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        filter: glow ? "drop-shadow(0 0 36px rgba(139,92,246,0.55))" : "none",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 256 256" fill="none">
        <g style={{ opacity: solidIn, transform: `scale(${0.9 + solidIn * 0.1})`, transformOrigin: "center" }}>
          {/* Top Left */}
          <path d="M124 56L56 124H124V56Z" fill={COLORS.p500} />
          {/* Bottom Left */}
          <path d="M124 200L56 132H124V200Z" fill={COLORS.p500} />
          {/* Bottom Right */}
          <path d="M132 200L200 132H132V200Z" fill={COLORS.p500} />
        </g>
        {/* Top Right — dashed outline (the "malleable" open quadrant).
            `draw` fades + scales it in without fighting the 8/8 dash pattern. */}
        <path
          d="M132 124H200L132 56V124Z"
          stroke={COLORS.p500}
          strokeWidth={6}
          strokeDasharray="8 8"
          fill="transparent"
          style={{
            opacity: draw,
            transform: `scale(${0.85 + draw * 0.15})`,
            transformOrigin: "144px 90px",
          }}
        />
      </svg>
    </div>
  );
};

// ── Gradient wordmark text ───────────────────────────────────────────────────
export const GradientText: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <span
    style={{
      background: `linear-gradient(120deg, ${COLORS.p400}, ${COLORS.accent}, ${COLORS.p600})`,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      WebkitTextFillColor: "transparent",
      ...style,
    }}
  >
    {children}
  </span>
);

// ── Pill / chip ──────────────────────────────────────────────────────────────
export const Pill: React.FC<{
  children: React.ReactNode;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, color = COLORS.p400, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      padding: "10px 20px",
      borderRadius: 999,
      border: `1px solid ${COLORS.border}`,
      background: "rgba(139,92,246,0.10)",
      color,
      fontFamily: FONT,
      fontSize: 22,
      fontWeight: 500,
      letterSpacing: "0.02em",
      ...style,
    }}
  >
    {children}
  </div>
);

// ── Animated ambient background: drifting purple aurora + subtle grid ─────────
export const AuroraBackground: React.FC<{ deep?: boolean }> = ({ deep }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const t = frame / Math.max(durationInFrames, 1);

  const blobs = [
    { c: COLORS.p600, r: 760, bx: 0.22, by: 0.28, sx: 0.10, sy: 0.06 },
    { c: COLORS.secondary, r: 680, bx: 0.80, by: 0.30, sx: -0.09, sy: 0.08 },
    { c: COLORS.p800, r: 820, bx: 0.55, by: 0.86, sx: 0.06, sy: -0.07 },
  ];

  return (
    <AbsoluteFill style={{ background: deep ? COLORS.bgDeep : COLORS.bg, overflow: "hidden" }}>
      {blobs.map((b, i) => {
        const drift = Math.sin((frame + i * 90) / 70);
        const x = (b.bx + b.sx * t) * width + drift * 40;
        const y = (b.by + b.sy * t) * height + Math.cos((frame + i * 60) / 80) * 36;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - b.r / 2,
              top: y - b.r / 2,
              width: b.r,
              height: b.r,
              borderRadius: "50%",
              background: b.c,
              filter: "blur(150px)",
              opacity: 0.34,
            }}
          />
        );
      })}

      {/* faint vignette to keep text legible */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 45%, rgba(10,8,16,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ── Floating particle field (depth) ──────────────────────────────────────────
export const Particles: React.FC<{ count?: number }> = ({ count = 36 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const seedX = random(`px-${i}`);
        const seedY = random(`py-${i}`);
        const seedS = random(`ps-${i}`);
        const speed = 0.2 + seedS * 0.6;
        const y = (seedY * height - frame * speed * 1.4) % height;
        const yy = y < 0 ? y + height : y;
        const size = 1.5 + seedS * 3;
        const tw = interpolate(
          Math.sin((frame + i * 24) / 26),
          [-1, 1],
          [0.12, 0.6]
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: seedX * width,
              top: yy,
              width: size,
              height: size,
              borderRadius: "50%",
              background: COLORS.p400,
              opacity: tw,
              boxShadow: `0 0 ${size * 3}px ${COLORS.p500}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ── Word-by-word rise-in headline ─────────────────────────────────────────────
export const RiseInWords: React.FC<{
  text: string;
  startFrame?: number;
  stagger?: number;
  style?: React.CSSProperties;
}> = ({ text, startFrame = 0, stagger = 4, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", ...style }}>
      {text.split(" ").map((word, i) => {
        const local = frame - startFrame - i * stagger;
        const s = spring({ frame: local, fps, config: { damping: 16, stiffness: 120 } });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.3em",
              opacity: s,
              transform: `translateY(${(1 - s) * 40}px)`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

// ── Phone mock frame wrapping a screenshot/child ──────────────────────────────
export const PhoneFrame: React.FC<{
  children: React.ReactNode;
  width?: number;
}> = ({ children, width = 360 }) => {
  const height = width * 2.16;
  return (
    <div
      style={{
        width,
        height,
        borderRadius: width * 0.13,
        background: "#0b0b12",
        border: "10px solid #2a2738",
        boxShadow: `0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(139,92,246,0.30)`,
        padding: 8,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* notch */}
      <div
        style={{
          position: "absolute",
          top: 14,
          left: "50%",
          transform: "translateX(-50%)",
          width: width * 0.32,
          height: 22,
          borderRadius: 14,
          background: "#0b0b12",
          zIndex: 5,
        }}
      />
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: width * 0.1,
          overflow: "hidden",
          background: COLORS.bg,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ── Simple check / sparkle icons (inline svg) ────────────────────────────────
export const CheckIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = COLORS.eventGreen,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M5 13l4 4L19 7"
      stroke={color}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SparkleIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 24,
  color = "#fff",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z"
      fill={color}
    />
  </svg>
);
