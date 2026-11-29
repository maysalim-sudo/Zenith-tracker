import React from 'react';
import { Composition, Still } from 'remotion';
import { ScreenId } from './brand';
import { PROMO_FRAMES, PromoVideo } from './PromoVideo';
import { FeatureGraphic, PhoneShot, TabletShot } from './stills';

export const PHONE_SCREENS: ScreenId[] = ['upnext', 'episode', 'upcoming', 'stats', 'library', 'detail'];
export const TABLET_PAIRS: [ScreenId, ScreenId][] = [
  ['upnext', 'upcoming'],
  ['episode', 'stats'],
  ['library', 'detail'],
  ['stats', 'library'],
];

export const Root: React.FC = () => (
  <>
    <Still id="FeatureGraphic" component={FeatureGraphic} width={1024} height={500} />
    {PHONE_SCREENS.map((screen, i) => (
      <Still key={screen} id={`Phone${i + 1}`} component={PhoneShot} width={1080} height={1920} defaultProps={{ screen }} />
    ))}
    {TABLET_PAIRS.map((pair, i) => (
      <Still key={i} id={`Tablet${i + 1}`} component={TabletShot} width={2560} height={1440} defaultProps={{ screens: pair }} />
    ))}
    <Composition id="PromoVideo" component={PromoVideo} durationInFrames={PROMO_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
