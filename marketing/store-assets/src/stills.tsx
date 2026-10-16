import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Backdrop, colors, fontFamily, Logo, Phone, ScreenId, screens } from './brand';

const Caption: React.FC<{ screen: ScreenId; size: number; align?: 'center' | 'left' }> = ({
  screen,
  size,
  align = 'center',
}) => {
  const { title, subtitle } = screens[screen];
  return (
    <div style={{ fontFamily, textAlign: align, color: colors.text }}>
      <div
        style={{
          fontSize: size,
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: -size * 0.03,
          whiteSpace: 'pre-line',
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: size * 0.35,
          fontSize: size * 0.4,
          fontWeight: 500,
          lineHeight: 1.35,
          color: colors.textMuted,
          maxWidth: size * 11,
          marginLeft: align === 'center' ? 'auto' : 0,
          marginRight: align === 'center' ? 'auto' : 0,
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};

/** 1024×500 Play feature graphic. */
export const FeatureGraphic: React.FC = () => (
  <AbsoluteFill>
    <Backdrop glowX="78%" glowY="45%" ring={0.55} />
    <div style={{ position: 'absolute', left: 64, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <Logo size={76} />
        <div style={{ fontSize: 64, fontWeight: 800, color: colors.text, letterSpacing: -2 }}>Zenith</div>
      </div>
      <div style={{ marginTop: 22, fontSize: 34, fontWeight: 800, lineHeight: 1.12, color: colors.text, letterSpacing: -0.8 }}>
        Your shows,
        <br />
        <span style={{ color: colors.teal }}>one tap at a time.</span>
      </div>
      <div style={{ marginTop: 16, fontSize: 18, fontWeight: 500, color: colors.textMuted }}>
        TV, anime and movies · Up Next · Trakt sync
      </div>
    </div>
    <Phone screen="upcoming" width={230} style={{ position: 'absolute', left: 600, top: 95, transform: 'rotate(-8deg)' }} />
    <Phone screen="upnext" width={250} style={{ position: 'absolute', left: 760, top: 40, transform: 'rotate(6deg)' }} />
  </AbsoluteFill>
);

/** 1080×1920 phone screenshot: caption on top, device bleeding off the bottom. */
export const PhoneShot: React.FC<{ screen: ScreenId }> = ({ screen }) => (
  <AbsoluteFill>
    <Backdrop glowX="50%" glowY="62%" ring={0.85} />
    <div style={{ position: 'absolute', top: 130, left: 70, right: 70 }}>
      <Caption screen={screen} size={96} />
    </div>
    <Phone screen={screen} width={780} style={{ position: 'absolute', left: 150, top: 560 }} />
  </AbsoluteFill>
);

/** 2560×1440 tablet screenshot: caption left, two devices right. */
export const TabletShot: React.FC<{ screens: [ScreenId, ScreenId] }> = ({ screens: [a, b] }) => (
  <AbsoluteFill>
    <Backdrop glowX="72%" glowY="50%" ring={1.1} />
    <div style={{ position: 'absolute', left: 160, top: 0, bottom: 0, width: 920, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 56, fontFamily }}>
        <Logo size={96} />
        <div style={{ fontSize: 64, fontWeight: 800, color: colors.text, letterSpacing: -2 }}>Zenith</div>
      </div>
      <Caption screen={a} size={112} align="left" />
    </div>
    <Phone screen={a} width={640} style={{ position: 'absolute', left: 1170, top: 130 }} />
    <Phone screen={b} width={640} style={{ position: 'absolute', left: 1860, top: 300 }} />
  </AbsoluteFill>
);
