# Zenith — Play Store assets

Remotion project that renders the Google Play listing visuals from real app captures.

| Output (`out/`) | Size | Play Console field |
| --- | --- | --- |
| `feature-graphic.png` | 1024×500 | Feature graphic |
| `app-icon-512.png` | 512×512 | App icon (resized with PhotoCraft) |
| `phone/phone-1…6.png` | 1080×1920 | Phone screenshots |
| `tablet/tablet-1…4.png` | 2560×1440 | 7-inch and 10-inch tablet screenshots |
| `promo-video.mp4` | 1920×1080, 24 s | Upload to YouTube, paste the link as Video |

```bash
npm install
npm run studio   # preview and tweak
npm run render   # write everything to out/  (or: npm run render -- --only=Phone1,FeatureGraphic)
```

- Captions live in `src/brand.tsx` (`screens`); colors mirror `zenith-client/src/theme.ts`.
- Captures are in `public/screens/` (1080×2280, status bar cropped; a clean one is drawn on top).
  Recapture with `adb exec-out screencap -p > shot.png`, then crop the top 120 px.
- Icon: `photocraft-cli run ../../zenith-client/assets/images/icon.png --cmd image.imageSize --params '{"width":512,"height":512,"resample":"lanczos"}' --out out/app-icon-512.png`
