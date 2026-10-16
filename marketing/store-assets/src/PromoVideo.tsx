import React from 'react';
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Backdrop, colors, fontFamily, Logo, Phone, ScreenId, screens } from './brand';

const ease = Easing.bezier(0.23, 1, 0.32, 1);
export const INTRO = 75;
export const SCENE = 120;
export const OUTRO = 165;
const FEATURES: ScreenId[] = ['upnext', 'episode', 'upcoming', 'stats'];
export const PROMO_FRAMES = INTRO + SCENE * FEATURES.length + OUTRO;

/** Fades a scene in and out over `edge` frames at each end. */
const useFade = (duration: number, edge = 12) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [0, edge, duration - edge, duration], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const text = interpolate(frame, [12, 32], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  return (
    <AbsoluteFill style={{ opacity: useFade(INTRO), alignItems: 'center', justifyContent: 'center', fontFamily }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop }}>
        <Logo size={220} />
      </div>
      <div style={{ marginTop: 40, fontSize: 120, fontWeight: 800, color: colors.text, letterSpacing: -4, opacity: text, transform: `translateY(${(1 - text) * 30}px)` }}>
        Zenith
      </div>
      <div style={{ fontSize: 44, fontWeight: 500, color: colors.teal, opacity: text }}>Your shows, one tap at a time.</div>
    </AbsoluteFill>
  );
};

const Feature: React.FC<{ screen: ScreenId; index: number }> = ({ screen, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame: frame - 4, fps, config: { damping: 18, stiffness: 90 } });
  const text = interpolate(frame, [10, 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const drift = interpolate(frame, [0, SCENE], [0, -40]);
  const { title, subtitle } = screens[screen];
  const flip = index % 2 === 1; // alternate sides for rhythm
  return (
    <AbsoluteFill style={{ opacity: useFade(SCENE) }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 820,
          left: flip ? 1000 : 150,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          fontFamily,
          opacity: text,
          transform: `translateX(${(1 - text) * (flip ? 40 : -40)}px)`,
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 4, color: colors.teal, marginBottom: 20 }}>
          0{index + 1}
        </div>
        <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1.04, letterSpacing: -3, color: colors.text, whiteSpace: 'pre-line' }}>
          {title}
        </div>
        <div style={{ marginTop: 32, fontSize: 40, fontWeight: 500, lineHeight: 1.35, color: colors.textMuted, maxWidth: 720 }}>
          {subtitle}
        </div>
      </div>
      <Phone
        screen={screen}
        width={500}
        style={{
          position: 'absolute',
          left: flip ? 330 : 1170,
          top: 110 + (1 - rise) * 700 + drift,
          transform: `rotate(${(flip ? -1 : 1) * (1 - rise) * 6}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fan = spring({ frame, fps, config: { damping: 16, stiffness: 80 } });
  const text = interpolate(frame, [18, 42], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const out = interpolate(frame, [OUTRO - 15, OUTRO], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const phones: { s: ScreenId; x: number; r: number; y: number }[] = [
    { s: 'library', x: -420, r: -12, y: 120 },
    { s: 'detail', x: 420, r: 12, y: 120 },
    { s: 'upnext', x: 0, r: 0, y: 40 },
  ];
  return (
    <AbsoluteFill style={{ opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' }) * out }}>
      {phones.map(({ s, x, r, y }) => (
        <Phone
          key={s}
          screen={s}
          width={400}
          style={{
            position: 'absolute',
            left: 760 + x * fan,
            top: 420 + y + (1 - fan) * 300,
            transform: `rotate(${r * fan}deg)`,
          }}
        />
      ))}
      <div style={{ position: 'absolute', top: 70, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily, opacity: text }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Logo size={120} />
          <div style={{ fontSize: 112, fontWeight: 800, color: colors.text, letterSpacing: -4 }}>Zenith</div>
        </div>
        <div style={{ marginTop: 20, fontSize: 44, fontWeight: 700, color: colors.teal }}>Free on Google Play</div>
      </div>
    </AbsoluteFill>
  );
};

export const PromoVideo: React.FC = () => (
  <AbsoluteFill>
    <Backdrop glowX="50%" glowY="50%" ring={1} />
    <Sequence durationInFrames={INTRO}>
      <Intro />
    </Sequence>
    {FEATURES.map((s, i) => (
      <Sequence key={s} from={INTRO + i * SCENE} durationInFrames={SCENE}>
        <Feature screen={s} index={i} />
      </Sequence>
    ))}
    <Sequence from={INTRO + FEATURES.length * SCENE} durationInFrames={OUTRO}>
      <Outro />
    </Sequence>
  </AbsoluteFill>
);
