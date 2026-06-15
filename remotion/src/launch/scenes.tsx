import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  Sequence,
} from "remotion";
import { COLORS, FONT } from "./theme";
import {
  AuroraBackground,
  Particles,
  LogoMark,
  GradientText,
  Pill,
  RiseInWords,
  PhoneFrame,
  CheckIcon,
  SparkleIcon,
} from "./components";
import { MacroShot, MagneticCursor } from "./motion";

/**
 * Every scene that depicts the product uses a REAL screenshot of Malleabite
 * (captured from the running app — see remotion/public/real-*.png and the
 * existing mally-base / sidebar-after). No app UI is fabricated. Text/brand
 * scenes use only verified facts: feature names, pricing, platforms, tagline.
 */

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Real screenshot rendered to fill the 1920×1080 frame (objectFit: cover). */
const Shot: React.FC<{
  name: string;
  opacity?: number;
  scale?: number;
  objectPosition?: string;
}> = ({ name, opacity = 1, scale = 1, objectPosition = "center" }) => (
  <Img
    src={staticFile(name)}
    style={{
      width: 1920,
      height: 1080,
      objectFit: "cover",
      objectPosition,
      opacity,
      transform: `scale(${scale})`,
      transformOrigin: "center",
    }}
  />
);

// ════════════════════════════════════════════════════════════════════════════
// SCENE 1 — INTRO  (logo build + wordmark)
// ════════════════════════════════════════════════════════════════════════════
export const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Assemble the REAL quadrant logo: the three solid triangles pop in, then the
  // dashed "open" quadrant draws in — visualising the brand's malleable motif.
  const solidIn = spring({ frame: frame - 8, fps, config: { damping: 13, stiffness: 150 } });
  const drawIn = spring({ frame: frame - 30, fps, config: { damping: 16, stiffness: 120 } });
  const logoScale = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 130 } });

  const ringScale = interpolate(frame, [6, 52], [0.5, 2.6], clamp);
  const ringOpacity = interpolate(frame, [6, 20, 52], [0, 0.45, 0], clamp);

  const wordmarkOpacity = interpolate(frame, [46, 64], [0, 1], clamp);
  const wordmarkY = interpolate(frame, [46, 66], [22, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const taglineOpacity = interpolate(frame, [66, 82], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <AuroraBackground deep />
      <Particles count={30} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                position: "absolute",
                width: 150,
                height: 150,
                borderRadius: "50%",
                border: `2px solid ${COLORS.p400}`,
                transform: `scale(${ringScale})`,
                opacity: ringOpacity,
              }}
            />
            <div style={{ transform: `scale(${logoScale})` }}>
              <LogoMark size={150} solidIn={solidIn} draw={drawIn} />
            </div>
          </div>

          <div
            style={{
              opacity: wordmarkOpacity,
              transform: `translateY(${wordmarkY}px)`,
              fontFamily: FONT,
              fontSize: 92,
              fontWeight: 700,
              letterSpacing: "-2px",
              color: COLORS.text,
            }}
          >
            Malleabite
          </div>

          <div
            style={{
              opacity: taglineOpacity,
              fontFamily: FONT,
              fontSize: 26,
              letterSpacing: "0.30em",
              textTransform: "uppercase",
              color: COLORS.muted,
            }}
          >
            Intelligent&nbsp;Productivity&nbsp;Platform
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// SCENE 1.5 — REAL HOMEPAGE (the actual landing page, macro-zoom from the logo)
// ════════════════════════════════════════════════════════════════════════════
export const SceneHome: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const captionOp = interpolate(frame, [14, 30], [0, 1], clamp);
  const outOp = interpolate(frame, [durationInFrames - 14, durationInFrames], [1, 0.6], clamp);

  return (
    <AbsoluteFill style={{ background: COLORS.bgDeep }}>
      {/* Real landing page; gentle pull-back so the whole page reads, then settles */}
      <div style={{ opacity: outOp }}>
        <MacroShot
          name="real-home.png"
          focus={{ x: 0.5, y: 0.18 }}
          from={1.5}
          to={1.04}
          spotlight={false}
        />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, transparent 60%, rgba(15,13,22,0.85) 100%)" }} />
      <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, textAlign: "center", opacity: captionOp }}>
        <span style={{ fontFamily: FONT, fontSize: 34, fontWeight: 600, color: COLORS.text }}>
          A unified smart planner — <GradientText>your whole day, one place.</GradientText>
        </span>
      </div>
    </AbsoluteFill>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// SCENE 2 — HOOK  (big statement — verbatim app meta description)
// ════════════════════════════════════════════════════════════════════════════
export const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const pillOpacity = interpolate(frame, [0, 16], [0, 1], clamp);
  const subOpacity = interpolate(frame, [40, 58], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <AuroraBackground />
      <Particles count={26} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 140px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34, textAlign: "center" }}>
          <div style={{ opacity: pillOpacity }}>
            <Pill>
              <SparkleIcon size={20} color={COLORS.p400} />
              Malleable Integrated Time-management Environment
            </Pill>
          </div>

          <div style={{ fontFamily: FONT, fontSize: 84, fontWeight: 700, color: COLORS.text, letterSpacing: "-2px", lineHeight: 1.08 }}>
            <RiseInWords text="One workspace" startFrame={14} />
            <GradientText style={{ display: "block", marginTop: 6 }}>
              <RiseInWords text="for your whole day." startFrame={26} />
            </GradientText>
          </div>

          <div
            style={{
              opacity: subOpacity,
              fontFamily: FONT,
              fontSize: 27,
              color: COLORS.muted,
              maxWidth: 1000,
              lineHeight: 1.5,
            }}
          >
            A unified smart planner that combines your daily to-do lists, routines
            and external schedules into a single customizable workspace.
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// SCENE 3 — SCHEDULE (REAL "Schedule Todo" dialog screenshot)
//   Replaces the old fabricated AI chat panel. Shows the genuine flow:
//   a to-do becomes a calendar event via the real Schedule-Todo dialog.
// ════════════════════════════════════════════════════════════════════════════
export const SceneSchedule: React.FC = () => {
  const frame = useCurrentFrame();
  const labelOpacity = interpolate(frame, [10, 24], [0, 1], clamp);

  // The "Schedule Todo" dialog sits centre-ish; the "Add to Calendar" button is
  // toward its lower-middle. Zoom into the dialog, cursor snaps to the button.
  const dialog = { x: 0.5, y: 0.5 };

  return (
    <AbsoluteFill style={{ background: COLORS.bgDeep }}>
      <MacroShot name="real-schedule-dialog.png" focus={dialog} from={1.06} to={1.5} spotR={620} />

      {/* cursor travels to the purple "Add to Calendar" button and clicks */}
      <MagneticCursor
        from={{ x: 0.8, y: 0.86 }}
        to={{ x: 0.52, y: 0.8 }}
        startFrame={44}
        travel={28}
        clickAt={6}
      />

      <div style={{ position: "absolute", top: 64, left: 90, opacity: labelOpacity }}>
        <Pill>
          <SparkleIcon size={18} color={COLORS.p400} />
          Turn any to-do into a scheduled event
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// SCENE 4 — MODULES (REAL Pomodoro / Countdown / To-Do screenshots, cross-faded)
//   Every depiction is a real module screenshot, not invented UI.
// ════════════════════════════════════════════════════════════════════════════
export const SceneModules: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Each real screenshot gets a macro-zoom into its hero module, isolated with
  // depth blur. The modules live in the LEFT panel of each capture.
  const shots = [
    { name: "real-pomodoro.png", focus: { x: 0.135, y: 0.34 }, label: "Pomodoro focus timer" },
    { name: "real-week-todos.png", focus: { x: 0.14, y: 0.26 }, label: "To-do lists, beside your day" },
    { name: "real-countdown.png", focus: { x: 0.135, y: 0.16 }, label: "Countdown to what matters" },
  ];
  const seg = durationInFrames / shots.length;
  const fadeLen = 12;
  const activeIdx = Math.min(Math.floor(frame / seg), shots.length - 1);
  const captionOp = interpolate(frame % seg, [4, 16, seg - 12, seg - 2], [0, 1, 1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: COLORS.bgDeep }}>
      {shots.map((s, i) => {
        const start = i * seg;
        const op = interpolate(
          frame,
          [start - fadeLen, start, start + seg - fadeLen, start + seg],
          [0, 1, 1, 0],
          clamp
        );
        if (op <= 0.001) return null;
        return (
          <AbsoluteFill key={s.name} style={{ opacity: op }}>
            {/* local-time the zoom so each module pushes in within its own segment */}
            <ModuleZoom name={s.name} focus={s.focus} startFrame={start} dur={seg} />
          </AbsoluteFill>
        );
      })}

      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(15,13,22,0.82) 0%, transparent 32%)" }} />
      <div style={{ position: "absolute", bottom: 70, left: 90, opacity: captionOp }}>
        <Pill style={{ fontSize: 26, padding: "12px 24px" }}>{shots[activeIdx].label}</Pill>
      </div>
    </AbsoluteFill>
  );
};

// helper: a MacroShot whose internal frame is offset to its segment start
const ModuleZoom: React.FC<{ name: string; focus: { x: number; y: number }; startFrame: number; dur: number }> = ({
  name,
  focus,
  startFrame,
  dur,
}) => {
  // Re-base the push so it runs across this module's own segment, not the whole
  // scene: a Sequence makes the child's useCurrentFrame() start at 0 here.
  return (
    <Sequence from={startFrame} durationInFrames={Math.ceil(dur) + 1} layout="none">
      <MacroShot name={name} focus={focus} from={1.18} to={1.75} spotR={500} durationOverride={dur} />
    </Sequence>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// SCENE 5 — CALENDAR POWER (REAL week + 3-day screenshots + verified callouts)
// ════════════════════════════════════════════════════════════════════════════
export const SceneCalendar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerOpacity = interpolate(frame, [8, 24], [0, 1], clamp);

  // cross-fade week-view → 3-day view, both real, with a slow rightward push so
  // the calendar (right side, uncovered by text) drifts under the eye.
  const half = durationInFrames / 2;
  const op2 = interpolate(frame, [half - 14, half], [0, 1], clamp);
  const sc1 = interpolate(frame, [0, durationInFrames], [1.08, 1.16], clamp);
  const panX = interpolate(frame, [0, durationInFrames], [-30, -90], clamp);

  // Only claims backed by real features in the codebase.
  const callouts = [
    { label: "Day, week, 3-day & month views", t: 26 },
    { label: "Drag, drop & resize events", t: 40 },
    { label: "Recurring events & rules", t: 54 },
    { label: "Syncs with Google Calendar", t: 68 },
  ];

  return (
    <AbsoluteFill style={{ background: COLORS.bgDeep }}>
      <AbsoluteFill style={{ transform: `translateX(${panX}px)` }}>
        <Shot name="real-week-todos.png" scale={sc1} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: op2, transform: `translateX(${panX}px)` }}>
        <Shot name="real-3day.png" scale={sc1} />
      </AbsoluteFill>

      <AbsoluteFill style={{ background: "linear-gradient(to right, rgba(15,13,22,0.95) 0%, rgba(15,13,22,0.3) 44%, transparent 66%)" }} />

      <div style={{ position: "absolute", top: 150, left: 100, width: 660 }}>
        <div style={{ opacity: headerOpacity }}>
          <Pill style={{ marginBottom: 26 }}>A calendar built for real life</Pill>
          <div style={{ fontFamily: FONT, fontSize: 58, fontWeight: 700, color: COLORS.text, letterSpacing: "-1.5px", lineHeight: 1.08, marginBottom: 40 }}>
            Plan it your way.
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {callouts.map((c, i) => {
            const s = spring({ frame: frame - c.t, fps, config: { damping: 16, stiffness: 140 } });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, opacity: s, transform: `translateX(${(1 - s) * -30}px)` }}>
                <div style={{ width: 38, height: 38, borderRadius: 11, background: "rgba(139,92,246,0.16)", border: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <CheckIcon size={20} color={COLORS.p400} />
                </div>
                <span style={{ fontFamily: FONT, fontSize: 27, color: COLORS.text, fontWeight: 500 }}>{c.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// SCENE 6 — CROSS-PLATFORM (REAL screenshot inside a phone frame)
// ════════════════════════════════════════════════════════════════════════════
export const ScenePlatforms: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 18], [0, 1], clamp);
  const phoneS = spring({ frame: frame - 16, fps, config: { damping: 14, stiffness: 120 } });
  const float = Math.sin(frame / 22) * 10;

  const platforms = ["iOS", "Android", "Web · PWA"];

  return (
    <AbsoluteFill>
      <AuroraBackground deep />
      <Particles count={24} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 90 }}>
          <div style={{ transform: `scale(${phoneS}) translateY(${float}px)`, opacity: phoneS }}>
            <PhoneFrame width={360}>
              {/* real screenshot, cropped to the calendar column for a phone aspect */}
              <Img
                src={staticFile("real-week-todos.png")}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "72% center" }}
              />
            </PhoneFrame>
          </div>

          <div style={{ maxWidth: 720 }}>
            <div style={{ opacity: headerOpacity }}>
              <Pill style={{ marginBottom: 26 }}>Everywhere you work</Pill>
              <div style={{ fontFamily: FONT, fontSize: 70, fontWeight: 700, color: COLORS.text, letterSpacing: "-2px", lineHeight: 1.06, marginBottom: 18 }}>
                One app, <GradientText>every device.</GradientText>
              </div>
              <div style={{ fontFamily: FONT, fontSize: 26, color: COLORS.muted, lineHeight: 1.5, marginBottom: 40 }}>
                Native on iOS and Android, instant on the web. Your schedule stays
                in sync — wherever you open it.
              </div>
            </div>

            <div style={{ display: "flex", gap: 16 }}>
              {platforms.map((p, i) => {
                const s = spring({ frame: frame - (30 + i * 8), fps, config: { damping: 15, stiffness: 150 } });
                return (
                  <div
                    key={p}
                    style={{
                      opacity: s,
                      transform: `translateY(${(1 - s) * 26}px)`,
                      padding: "16px 28px",
                      borderRadius: 14,
                      border: `1px solid ${COLORS.border}`,
                      background: "rgba(139,92,246,0.10)",
                      fontFamily: FONT,
                      fontSize: 26,
                      fontWeight: 600,
                      color: COLORS.text,
                    }}
                  >
                    {p}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// SCENE 7 — PRICING (real plans & numbers, verbatim from Pricing.tsx)
// ════════════════════════════════════════════════════════════════════════════
type Plan = {
  name: string;
  price: string;
  unit: string;
  blurb: string;
  feats: string[];
  featured?: boolean;
};

const PLANS: Plan[] = [
  {
    name: "Free",
    price: "$0",
    unit: "/month",
    blurb: "Perfect for getting started",
    feats: ["50 events / month", "3 productivity modules", "10 AI requests / month", "Basic analytics"],
  },
  {
    name: "Pro",
    price: "$9.99",
    unit: "/month",
    blurb: "For power users",
    feats: ["Unlimited events", "All productivity modules", "Unlimited AI requests", "Advanced analytics", "Priority support"],
    featured: true,
  },
  {
    name: "Teams",
    price: "$7",
    unit: "/user/mo",
    blurb: "For teams & organizations",
    feats: ["Everything in Pro", "Shared team workspaces", "Team calendar views", "Admin controls"],
  },
];

export const ScenePricing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 18], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <AuroraBackground />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ opacity: headerOpacity, textAlign: "center", marginBottom: 54 }}>
          <Pill style={{ marginBottom: 20 }}>Start free — upgrade when you need more</Pill>
          <div style={{ fontFamily: FONT, fontSize: 60, fontWeight: 700, color: COLORS.text, letterSpacing: "-1.5px" }}>
            Pricing that <GradientText>scales with you.</GradientText>
          </div>
        </div>

        <div style={{ display: "flex", gap: 28, alignItems: "stretch" }}>
          {PLANS.map((p, i) => {
            const s = spring({ frame: frame - (20 + i * 10), fps, config: { damping: 15, stiffness: 130 } });
            return (
              <div
                key={p.name}
                style={{
                  width: 360,
                  opacity: s,
                  transform: `translateY(${(1 - s) * 50}px) scale(${p.featured ? 1.05 : 1})`,
                  background: p.featured ? "rgba(124,58,237,0.14)" : "rgba(29,29,41,0.72)",
                  border: p.featured ? `1.5px solid ${COLORS.p500}` : `1px solid ${COLORS.borderSoft}`,
                  borderRadius: 24,
                  padding: "36px 34px",
                  boxShadow: p.featured ? "0 0 50px rgba(139,92,246,0.35)" : "none",
                  backdropFilter: "blur(8px)",
                  position: "relative",
                }}
              >
                {p.featured && (
                  <div style={{ position: "absolute", top: -16, left: "50%", transform: "translateX(-50%)", background: COLORS.p500, color: "#fff", fontFamily: FONT, fontSize: 15, fontWeight: 600, padding: "6px 18px", borderRadius: 999 }}>
                    Most Popular
                  </div>
                )}
                <div style={{ fontFamily: FONT, fontSize: 26, fontWeight: 700, color: COLORS.text, marginBottom: 12 }}>{p.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 6 }}>
                  <span style={{ fontFamily: FONT, fontSize: 50, fontWeight: 700, color: p.featured ? COLORS.p400 : COLORS.text }}>{p.price}</span>
                  <span style={{ fontFamily: FONT, fontSize: 20, color: COLORS.muted }}>{p.unit}</span>
                </div>
                <div style={{ fontFamily: FONT, fontSize: 18, color: COLORS.muted, marginBottom: 26 }}>{p.blurb}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {p.feats.map((f) => (
                    <div key={f} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <CheckIcon size={20} color={p.featured ? COLORS.p400 : COLORS.eventGreen} />
                      <span style={{ fontFamily: FONT, fontSize: 19, color: COLORS.text }}>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ opacity: headerOpacity, fontFamily: FONT, fontSize: 20, color: COLORS.mutedDim, marginTop: 40 }}>
          No credit card required. Cancel anytime.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// SCENE 8 — CTA OUTRO
// ════════════════════════════════════════════════════════════════════════════
export const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoS = spring({ frame: frame - 4, fps, config: { damping: 13, stiffness: 150 } });
  const lineOpacity = interpolate(frame, [22, 40], [0, 1], clamp);
  const subOpacity = interpolate(frame, [40, 56], [0, 1], clamp);
  const urlOpacity = interpolate(frame, [56, 72], [0, 1], clamp);
  const float = Math.sin(frame / 24) * 8;

  return (
    <AbsoluteFill>
      <AuroraBackground deep />
      <Particles count={34} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34, textAlign: "center" }}>
          <div style={{ transform: `scale(${logoS}) translateY(${float}px)`, opacity: logoS }}>
            <LogoMark size={120} />
          </div>

          <div style={{ opacity: lineOpacity, fontFamily: FONT, fontSize: 78, fontWeight: 700, color: COLORS.text, letterSpacing: "-2px", lineHeight: 1.08 }}>
            Your time, <GradientText>intelligently&nbsp;yours.</GradientText>
          </div>

          <div style={{ opacity: subOpacity, fontFamily: FONT, fontSize: 30, color: COLORS.muted }}>
            Malleabite is here. Start free today.
          </div>

          <div
            style={{
              opacity: urlOpacity,
              marginTop: 14,
              padding: "18px 44px",
              borderRadius: 999,
              background: `linear-gradient(135deg, ${COLORS.p500}, ${COLORS.p700})`,
              boxShadow: "0 0 50px rgba(139,92,246,0.5)",
              fontFamily: FONT,
              fontSize: 30,
              fontWeight: 600,
              color: "#fff",
              letterSpacing: "0.02em",
            }}
          >
            malleabite.app
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
