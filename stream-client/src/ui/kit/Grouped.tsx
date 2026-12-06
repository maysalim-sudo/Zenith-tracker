import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Children, Fragment, type ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';
import { Press } from './Press';
import { Txt } from './Text';

/** A titled group of flat rows on surface-2, radius 18, hairlines at the text edge. */
export function Group({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  const t = useTheme();
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <View style={{ gap: t.space.sm }}>
      {title ? (
        <Txt variant="meta" tone="secondary" style={{ marginHorizontal: t.space.lg }} accessibilityRole="header">
          {title}
        </Txt>
      ) : null}
      <View style={{ backgroundColor: t.c.surface2, borderRadius: t.radius.group, overflow: 'hidden' }}>
        {rows.map((row, i) => (
          <Fragment key={i}>
            {i > 0 ? <View style={{ height: t.size.hairline, backgroundColor: t.c.outline, marginLeft: t.space.lg }} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {footer ? (
        <Txt variant="caption" tone="secondary" style={{ marginHorizontal: t.space.lg }}>
          {footer}
        </Txt>
      ) : null}
    </View>
  );
}

/** A settings or list row: at least 56 tall inside groups; trailing control, value or chevron. */
export function Row({
  title,
  subtitle,
  icon: Icon,
  right,
  value,
  onPress,
  destructive,
  chevron,
  accessibilityLabel,
}: {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  right?: ReactNode;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  chevron?: boolean;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: t.space.lg, paddingVertical: t.space.md, gap: t.space.md }}>
      {Icon ? <Icon size={t.size.icon.md} color={destructive ? t.c.destructive : t.c.textSecondary} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="label" tone={destructive ? 'destructive' : 'primary'}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt variant="bodySmall" tone="secondary">
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {value ? (
        <Txt variant="bodySmall" tone="secondary">
          {value}
        </Txt>
      ) : null}
      {right}
      {chevron ? <ChevronRight size={t.size.icon.md} color={t.c.textTertiary} /> : null}
    </View>
  );
  if (!onPress) return <View accessible={!right} accessibilityLabel={accessibilityLabel}>{body}</View>;
  return (
    <Press onPress={onPress} scaleTo={0.99} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title}>
      {body}
    </Press>
  );
}

/** A row whose control sits under the text (segmented controls, swatches). */
export function StackRow({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ paddingHorizontal: t.space.lg, paddingVertical: t.space.md, gap: t.space.md }}>
      <View style={{ gap: 2 }}>
        <Txt variant="label">{title}</Txt>
        {subtitle ? (
          <Txt variant="bodySmall" tone="secondary">
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {children}
    </View>
  );
}
