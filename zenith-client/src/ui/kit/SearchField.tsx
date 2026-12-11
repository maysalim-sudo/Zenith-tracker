import type React from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useTheme } from '../theme';
import { Icon } from './Icon';

/** A 40 pill with a clear button that fades in over 150 ms. */
export function SearchField({ value, onChangeText, style, ref, ...rest }: TextInputProps & { value: string; onChangeText: (v: string) => void } & { ref?: React.Ref<React.ComponentRef<typeof TextInput>> }) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        height: t.size.search,
        borderRadius: t.radius.pill,
        backgroundColor: t.c.fillControl,
        paddingHorizontal: t.space.md,
        gap: t.space.sm,
      }}
    >
      <Icon name="search" size={t.size.icon.sm + 2} color={t.c.textSecondary} />
      <TextInput
        ref={ref}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={t.c.textSecondary}
        selectionColor={t.c.accent}
        cursorColor={t.c.accent}
        returnKeyType="search"
        autoCorrect={false}
        {...rest}
        style={[t.text.body, { flex: 1, color: t.c.text, paddingVertical: 0 }, style]}
      />
      {value ? (
        <Animated.View entering={t.reduceMotion ? undefined : FadeIn.duration(t.motion.fast)} exiting={t.reduceMotion ? undefined : FadeOut.duration(t.motion.fast)}>
          <Pressable onPress={() => onChangeText('')} hitSlop={14} accessibilityRole="button" accessibilityLabel="Clear search">
            <Icon name="close-circle" size={t.size.icon.md} color={t.c.textSecondary} />
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}
