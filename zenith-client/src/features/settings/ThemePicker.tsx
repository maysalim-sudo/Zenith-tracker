import { View } from 'react-native';
import { setSettings, useSettings } from '@/store/settings';
import { Press, Txt } from '@/ui/kit';
import { THEMES, THEME_LABELS, THEME_NAMES, useTheme } from '@/ui/theme';
import { ZenithMark } from '@/ui/ZenithMark';

/** The six themes as their app icons, three to a row; the chosen one wears an accent ring. */
export function ThemePicker() {
  const t = useTheme();
  const { theme } = useSettings();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Theme" style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: t.space.sm }}>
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
            hitStyle={{ width: '33.33%' }}
            style={{ alignItems: 'center', gap: t.space.sm, paddingVertical: t.space.md, borderRadius: t.radius.tile, backgroundColor: selected ? t.c.fillControl : 'transparent' }}
          >
            <View style={{ padding: 3, borderRadius: t.radius.tile + 3, borderWidth: 2, borderColor: selected ? THEMES[name].accent : 'transparent' }}>
              <ZenithMark theme={name} size={52} />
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
