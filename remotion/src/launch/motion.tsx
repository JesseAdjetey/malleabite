import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  random,
} from "remotion";
import { COLORS } from "./theme";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/**
 * MacroShot — cinematic Z-axis push into ONE region of a real screenshot.
 *
 * focus = {x, y} are normalised (0..1) coordinates of the feature to isolate,
 * relative to the 1920×1080 *displayed* frame (objectFit: cover). The shot
 * starts pulled back, then pushes in toward `focus` with an ease-out curve,
 * while everything outside a soft spotlight is dimmed + blurred for depth.
 *
 * This is the technique behind "extreme Z-axis macro-zooms and background blur
 * to isolate single features" — turns a static PNG into a moving hero shot.
 */
export const MacroShot: React.FC<{
  name: string;
  focus: { x: number; y: number };
  from?: number; // start scale
  to?: number; // end scale
  spotlight?: boolean; // dim+blur outside the focal area
  spotR?: number; // spotlight radius in px (at end)
  durationOverride?: number;
}> = ({ name, focus, from = 1.04, to = 1.8, spotlight = true, spotR = 520, durationOverride }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const dur = durationOverride ?? durationInFrames;

  const p = interpolate(frame, [0, dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const scale = from + (to - from) * p;

  // Translate so the focal point drifts toward centre as we push in.
  const fx = (focus.x - 0.5) * width;
  const fy = (focus.y - 0.5) * height;
  const tx = -fx * (scale - 1);
  const ty = -fy * (scale - 1);

  // Spotlight grows/tightens slightly over the push.
  const r = interpolate(p, [0, 1], [spotR * 1.5, spotR]);
  const cx = focus.x * 100;
  const cy = focus.y * 100;

  return (
    <AbsoluteFill style={{ background: COLORS.bgDeep, overflow: "hidden" }}>
      <div
        style={{
          width,
          height,
          transform: `scale(${scale}) translate(${tx / scale}px, ${ty / scale}px)`,
          transformOrigin: "center",
        }}
      >
        <Img src={staticFile(name)} style={{ width, height, objectFit: "cover" }} />
      </div>

      {spotlight && (
        <>
          {/* darken + slight blur outside the focal spotlight */}
          <AbsoluteFill
            style={{
              backdropFilter: "blur(3px)",
              WebkitMaskImage: `radial-gradient(circle ${r}px at ${cx}% ${cy}%, transparent 0%, transparent 60%, black 100%)`,
              maskImage: `radial-gradient(circle ${r}px at ${cx}% ${cy}%, transparent 0%, transparent 60%, black 100%)`,
              background: "rgba(15,13,22,0.55)",
            }}
          />
          {/* subtle purple rim glow around the focal area */}
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle ${r * 1.05}px at ${cx}% ${cy}%, transparent 58%, rgba(139,92,246,0.16) 70%, transparent 78%)`,
              mixBlendMode: "screen",
            }}
          />
        </>
      )}
    </AbsoluteFill>
  );
};

/**
 * MagneticCursor — oversized cursor that travels a bezier path between two
 * normalised points and "snaps" (with a click pulse) onto a UI target.
 *
 * Drives the "magnetically snapping, oversized cursor" slickness cue. Points
 * are normalised to the 1920×1080 frame. The cursor eases in along a curved
 * path, then a click ring pulses at the destination.
 */
export const MagneticCursor: React.FC<{
  from: { x: number; y: number };
  to: { x: number; y: number };
  startFrame: number;
  travel?: number; // frames to travel
  clickAt?: number; // frames after arrival to pulse the click
}> = ({ from, to, startFrame, travel = 26, clickAt = 4 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const local = frame - startFrame;
  if (local < -4) return null;

  const t = interpolate(local, [0, travel], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  // Quadratic bezier with a control point bowed perpendicular to the path → curved approach.
  const ax = from.x * width;
  const ay = from.y * height;
  const bx = to.x * width;
  const by = to.y * height;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const bow = 90; // px of curvature
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const cxp = mx + (-dy / len) * bow;
  const cyp = my + (dx / len) * bow;

  const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cxp + t * t * bx;
  const y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cyp + t * t * by;

  const appear = interpolate(local, [-4, 4], [0, 1], clamp);
  const arrived = local >= travel;
  const clickLocal = local - travel - clickAt;
  const pressScale = arrived
    ? interpolate(clickLocal, [-2, 0, 4, 10], [1, 0.82, 1.05, 1], clamp)
    : 1;
  const ringScale = interpolate(clickLocal, [0, 16], [0.2, 2.2], clamp);
  const ringOpacity = interpolate(clickLocal, [0, 2, 16], [0, 0.6, 0], clamp);

  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-4px,-2px)", zIndex: 40, opacity: appear, pointerEvents: "none" }}>
      {/* click ripple ring */}
      {arrived && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 70,
            height: 70,
            marginLeft: -33,
            marginTop: -33,
            borderRadius: "50%",
            border: `3px solid ${COLORS.p400}`,
            transform: `scale(${ringScale})`,
            opacity: ringOpacity,
          }}
        />
      )}
      <div style={{ transform: `scale(${pressScale})`, transformOrigin: "top left" }}>
        <svg width="40" height="40" viewBox="0 0 20 20" fill="white" style={{ filter: "drop-shadow(0 3px 7px rgba(0,0,0,0.8))" }}>
          <path d="M3 0 L3 15 L6 12 L8.5 17.5 L10.5 16.5 L8 11 L12 11 Z" />
        </svg>
      </div>
    </div>
  );
};

/**
 * ShakeFreeKenBurns — gentle continuous push for brand/text scenes so nothing
 * sits perfectly still (static = "dead"). Returns a scale value.
 */
export const useKenBurns = (from = 1, to = 1.05) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return interpolate(frame, [0, durationInFrames], [from, to], clamp);
};
