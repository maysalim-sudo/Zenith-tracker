import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';

// Same tokens as zenith-client/src/theme.ts so the listing matches the app.
export const colors = {
  background: '#0E1111',
  surface: '#161B1B',
  surfaceRaised: '#1E2525',
  text: '#F2F5F4',
  textMuted: '#A3AEAC',
  teal: '#80CBC4',
  tealStrong: '#26A69A',
  tealDeep: '#1C3B38',
  amber: '#F2B45C',
};

export const { fontFamily } = loadFont('normal', {
  weights: ['500', '700', '800'],
  subsets: ['latin'],
});

export type ScreenId = 'upnext' | 'episode' | 'upcoming' | 'stats' | 'library' | 'detail';

export const screens: Record<ScreenId, { title: string; subtitle: string }> = {
  upnext: {
    title: 'Always know\nwhat’s next',
    subtitle: 'The exact next episode of every show, with progress at a glance.',
  },
  episode: {
    title: 'Check it off\nin one tap',
    subtitle: 'Swipe or tap to mark watched. Undo is always one tap away.',
  },
  upcoming: {
    title: 'Never miss\na premiere',
    subtitle: 'A countdown to new episodes, finales and returning seasons.',
  },
  stats: {
    title: 'Stats that\nmean something',
    subtitle: 'Your watch time, episode counts and top genres at a glance.',
  },
  library: {
    title: 'Your whole\nlibrary, sorted',
    subtitle: 'TV, anime and movies, filtered by what you’re watching.',
  },
  detail: {
    title: 'Every detail,\none tap away',
    subtitle: 'Seasons, cast, trailers and ratings for every title.',
  },
};

/** Dark teal backdrop: soft glows plus the logo's orbit ring. */
export const Backdrop: React.FC<{ glowX?: string; glowY?: string; ring?: number }> = ({
  glowX = '70%',
  glowY = '30%',
  ring = 1,
}) => (
  <AbsoluteFill style={{ backgroundColor: colors.background, overflow: 'hidden' }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(60% 50% at ${glowX} ${glowY}, rgba(38,166,154,0.32), rgba(38,166,154,0) 70%),
          radial-gradient(40% 35% at 10% 95%, rgba(242,180,92,0.10), rgba(242,180,92,0) 70%)`,
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: glowX,
        top: glowY,
        width: 1400 * ring,
        height: 1400 * ring,
        transform: 'translate(-50%, -50%)',
        borderRadius: '50%',
        border: `3px solid ${colors.tealDeep}`,
        opacity: 0.8,
      }}
    />
  </AbsoluteFill>
);

export const Logo: React.FC<{ size: number }> = ({ size }) => (
  <Img src={staticFile('logo.svg')} style={{ width: size, height: size, borderRadius: size * 0.23 }} />
);

const SCREEN_W = 1080;
const STATUS_H = 120; // status bar height in device pixels; cropped off the captures
const SHOT_H = 2280;

/** Clean, generic status bar so no personal notifications show. */
const StatusBar: React.FC<{ src: string }> = ({ src }) => (
  <div style={{ position: 'relative', height: STATUS_H, overflow: 'hidden' }}>
    {/* Stretch the screenshot's top rows upward so gradients continue under the bar. */}
    <Img
      src={src}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: SCREEN_W,
        height: SHOT_H,
        transform: 'scaleY(40)',
        transformOrigin: 'top',
        filter: 'blur(4px)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 64px 0',
        fontFamily,
        fontWeight: 700,
        fontSize: 40,
        color: colors.text,
      }}
    >
      <span>9:41</span>
      <svg width="170" height="40" viewBox="0 0 170 40" fill={colors.text}>
        {/* wifi */}
        <path d="M22 34l-8-9a12 12 0 0116 0z" />
        <path d="M6 16a23 23 0 0132 0l-4 4a17 17 0 00-24 0z" opacity="0.9" />
        {/* signal */}
        <rect x="58" y="26" width="7" height="10" rx="2" />
        <rect x="69" y="19" width="7" height="17" rx="2" />
        <rect x="80" y="12" width="7" height="24" rx="2" />
        <rect x="91" y="5" width="7" height="31" rx="2" />
        {/* battery */}
        <rect x="116" y="8" width="44" height="24" rx="6" fill="none" stroke={colors.text} strokeWidth="3" />
        <rect x="121" y="13" width="30" height="14" rx="3" />
        <rect x="162" y="15" width="4" height="10" rx="2" />
      </svg>
    </div>
  </div>
);

/**
 * A phone with a real capture inside. `width` is the outer width in px;
 * `scroll` shifts the screen content up (device px) for gentle motion.
 */
export const Phone: React.FC<{ screen: ScreenId; width: number; scroll?: number; style?: React.CSSProperties }> = ({
  screen,
  width,
  scroll = 0,
  style,
}) => {
  const bezel = 34;
  const inner = SCREEN_W;
  const outerW = inner + bezel * 2;
  const scale = width / outerW;
  const src = staticFile(`screens/${screen}.png`);
  return (
    <div style={{ width, height: (STATUS_H + SHOT_H + bezel * 2) * scale, ...style }}>
      <div
        style={{
          width: outerW,
          padding: bezel,
          borderRadius: 150,
          background: 'linear-gradient(160deg, #2C3433, #0B0D0D 45%, #1A2020)',
          boxShadow: `0 0 0 4px #374140, 0 80px 160px rgba(0,0,0,0.65), 0 0 120px rgba(38,166,154,0.18)`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <div style={{ borderRadius: 118, overflow: 'hidden', background: colors.background, position: 'relative' }}>
          <StatusBar src={src} />
          <div style={{ height: SHOT_H, overflow: 'hidden' }}>
            <Img src={src} style={{ width: SCREEN_W, display: 'block', transform: `translateY(${-scroll}px)` }} />
          </div>
          {/* camera punch-hole */}
          <div
            style={{
              position: 'absolute',
              top: 38,
              left: '50%',
              width: 44,
              height: 44,
              marginLeft: -22,
              borderRadius: 22,
              background: '#050606',
            }}
          />
        </div>
      </div>
    </div>
  );
};
