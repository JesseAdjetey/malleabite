import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import type { TransitionPresentation } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { COLORS, FONT } from "../launch/theme";
import { LogoMark } from "../launch/components";
import {
  SceneIntro,
  SceneHome,
  SceneHook,
  SceneSchedule,
  SceneModules,
  SceneCalendar,
  ScenePlatforms,
  ScenePricing,
  SceneCTA,
} from "../launch/scenes";

/**
 * MalleabiteLaunch — the full launch film (≈ 47s @ 30fps, 1920×1080).
 *
 * Real assets only: the actual quadrant logo, the real homepage (/auth), and
 * real app screenshots (public/real-*.png). No fabricated UI. Pricing, feature
 * names, platforms and copy come straight from the codebase.
 *
 * Motion language (from launch-video best practice):
 *   • EXPONENTIAL PACING — long holds early, cuts compress toward the CTA.
 *   • MACRO-ZOOM + DEPTH — each product shot pushes into one feature, blurred
 *     surroundings (see launch/motion.tsx → MacroShot).
 *   • MAGNETIC CURSOR — oversized cursor snaps onto real UI and clicks.
 *   • SEAMLESS TRANSITIONS — varied wipe/slide/fade, shortening over time.
 *
 * Per-scene transition OUT is defined alongside the scene; transitions overlap
 * their neighbours, so total = Σdur − Σtransition.
 */

// Each scene: component, hold duration, and the transition that follows it.
// `tdur` shrinks toward the end → the film accelerates into the CTA.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const F = () => fade() as TransitionPresentation<any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SR = () => slide({ direction: "from-right" }) as TransitionPresentation<any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SL = () => slide({ direction: "from-left" }) as TransitionPresentation<any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const WL = () => wipe({ direction: "from-left" }) as TransitionPresentation<any>;

type SceneDef = {
  Comp: React.FC;
  dur: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  trans: (() => TransitionPresentation<any>) | null;
  tdur: number;
};

export const LAUNCH_SCENES: SceneDef[] = [
  { Comp: SceneIntro, dur: 96, trans: F, tdur: 20 },
  { Comp: SceneHome, dur: 150, trans: WL, tdur: 18 }, // long hold — establish the real product
  { Comp: SceneHook, dur: 120, trans: SR, tdur: 16 },
  { Comp: SceneSchedule, dur: 168, trans: WL, tdur: 16 },
  { Comp: SceneModules, dur: 252, trans: SL, tdur: 14 },
  { Comp: SceneCalendar, dur: 168, trans: SR, tdur: 12 },
  { Comp: ScenePlatforms, dur: 138, trans: F, tdur: 12 },
  { Comp: ScenePricing, dur: 168, trans: F, tdur: 10 }, // cuts tighten as we approach CTA
  { Comp: SceneCTA, dur: 130, trans: null, tdur: 0 },
];

export const LAUNCH_DURATION =
  LAUNCH_SCENES.reduce((a, s) => a + s.dur, 0) -
  LAUNCH_SCENES.reduce((a, s) => a + (s.trans ? s.tdur : 0), 0);

export const MalleabiteLaunch: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <TransitionSeries>
        {LAUNCH_SCENES.map(({ Comp, dur, trans, tdur }, i) => (
          <React.Fragment key={i}>
            <TransitionSeries.Sequence durationInFrames={dur}>
              <Comp />
            </TransitionSeries.Sequence>
            {trans && (
              <TransitionSeries.Transition
                timing={linearTiming({ durationInFrames: tdur })}
                presentation={trans()}
              />
            )}
          </React.Fragment>
        ))}
      </TransitionSeries>

      {/* Persistent thin progress bar + corner wordmark for a polished launch feel */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <ProgressBar total={durationInFrames} />
        <CornerWordmark total={durationInFrames} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ProgressBar: React.FC<{ total: number }> = ({ total }) => {
  const { width } = useVideoConfig();
  const frame = useCurrentFrame();
  const pct = Math.min(frame / total, 1);
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        height: 4,
        width: width * pct,
        background: `linear-gradient(90deg, ${COLORS.p500}, ${COLORS.accent})`,
        opacity: 0.9,
      }}
    />
  );
};

const CornerWordmark: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  // hide during the intro logo build and the outro CTA so it doesn't compete
  const visible = frame > 250 && frame < total - 150;
  if (!visible) return null;
  return (
    <div
      style={{
        position: "absolute",
        bottom: 30,
        right: 44,
        display: "flex",
        alignItems: "center",
        gap: 12,
        opacity: 0.82,
      }}
    >
      {/* real quadrant mark, small */}
      <LogoMark size={30} glow={false} />
      <span style={{ fontFamily: FONT, fontSize: 19, color: COLORS.text, fontWeight: 600 }}>Malleabite</span>
    </div>
  );
};
