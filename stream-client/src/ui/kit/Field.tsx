import type React from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from '../theme';
import { Txt } from './Text';

/** A 46-tall text field (radius 12) with its caption label above. */
export function Field({ label, style, ref, ...rest }: TextInputProps & { label: string } & { ref?: React.Ref<React.ComponentRef<typeof TextInput>> }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.space.xs }}>
      <Txt variant="caption" tone="secondary">
        {label}
      </Txt>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={t.c.textTertiary}
        selectionColor={t.c.accent}
        cursorColor={t.c.accent}
        {...rest}
        style={[
          t.text.body,
          { height: t.size.field, borderRadius: t.radius.card, backgroundColor: t.c.surface2, color: t.c.text, paddingHorizontal: t.space.md },
          style,
        ]}
      />
    </View>
  );
}
