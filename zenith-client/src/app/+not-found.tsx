import { router } from 'expo-router';
import { View } from 'react-native';
import { EmptyState } from '@/components/States';
import { makeStyles, useTheme } from '@/ui/theme';

export default function NotFound() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.c.page, justifyContent: 'center' }}>
      <EmptyState icon="help-circle-outline" title="This page doesn't exist" action={{ label: 'Go to Up Next', onPress: () => router.replace('/') }} />
    </View>
  );
}
