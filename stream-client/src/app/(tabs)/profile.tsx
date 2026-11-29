import { Text, View } from 'react-native';
import { colors } from '@/theme';

// Placeholder until its task builds it.
export default function Screen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>Profile</Text>
    </View>
  );
}
