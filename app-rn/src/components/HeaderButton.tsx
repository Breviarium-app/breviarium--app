import {Ionicons} from '@expo/vector-icons';
import {Pressable} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {hapticLight} from '@/lib/haptics';

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}

/** Icon button for stack headers. */
export function HeaderButton({icon, label, onPress}: Props) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        hapticLight();
        onPress();
      }}
      style={{padding: 6}}>
      <Ionicons name={icon} size={22} color={theme.primary}/>
    </Pressable>
  );
}
