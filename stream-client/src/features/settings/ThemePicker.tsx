import { Image } from 'expo-image';
import { View } from 'react-native';
import { setSettings, useSettings } from '@/store/settings';
import { Press, Txt } from '@/ui/kit';
import { THEMES, THEME_LABELS, THEME_NAMES, useTheme, type ThemeName } from '@/ui/theme';

const ICONS: Record<ThemeName, number> = {
  zenith: require('../../../assets/icons/icon-zenith.png'),
  velvet: require('../../../assets/icons/icon-velvet.png'),
  noir: require('../../../assets/icons/icon-noir.png'),
};

/** The three themes as their app icons; the chosen one wears an accent ring. */
export function ThemePicker() {
  const t = useTheme();
  const { theme } = useSettings();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Theme" style={{ flexDirection: 'row', gap: t.space.md }}>
      {THEME_NAMES.map((name) => {
        const selected = name === theme;
        return (
          <Press
            key={name}
            onPress={() => setSettings({ theme: name })}
            pressedFill={null}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={THEME_LABELS[name]}
            hitStyle={{ flex: 1 }}
            style={{ alignItems: 'center', gap: t.space.sm, paddingVertical: t.space.md, borderRadius: t.radius.tile, backgroundColor: selected ? t.c.fillControl : 'transparent' }}
          >
            <View style={{ padding: 3, borderRadius: t.radius.tile + 3, borderWidth: 2, borderColor: selected ? THEMES[name].accent : 'transparent' }}>
              <Image source={ICONS[name]} style={{ width: 56, height: 56, borderRadius: t.radius.tile }} />
            </View>
            <Txt variant="meta" tone={selected ? 'primary' : 'secondary'}>
              {THEME_LABELS[name]}
            </Txt>
          </Press>
        );
      })}
    </View>
  );
}
