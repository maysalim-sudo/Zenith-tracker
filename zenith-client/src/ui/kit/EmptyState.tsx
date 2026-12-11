import { View } from 'react-native';
import { useTheme } from '../theme';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Txt } from './Text';

/** A 48 icon, a title, a message up to 320 wide, and at most one action. */
export function EmptyState({ icon, title, message, action }: { icon: IconName; title: string; message?: string; action?: { label: string; onPress: () => void } }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: t.space.xxl, paddingVertical: t.space.huge, gap: t.space.md }}>
      <Icon name={icon} size={48} color={t.c.textSecondary} />
      <Txt variant="cardTitle" center>
        {title}
      </Txt>
      {message ? (
        <Txt variant="body" tone="secondary" center style={{ maxWidth: 320 }}>
          {message}
        </Txt>
      ) : null}
      {action ? <Button label={action.label} onPress={action.onPress} style={{ marginTop: t.space.sm }} /> : null}
    </View>
  );
}
