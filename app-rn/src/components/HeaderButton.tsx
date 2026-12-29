import {Children, type ComponentProps, isValidElement, type ReactElement, type ReactNode} from 'react';
import {Platform, Pressable, StyleSheet, View} from 'react-native';
import {Stack} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '@/theme/ThemeProvider';
import {hapticLight} from '@/lib/haptics';

type SFSymbol = Extract<ComponentProps<typeof Stack.Toolbar.Button>['icon'], string>;

export interface HeaderButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  /** SF Symbol used by the native iOS header, where the system draws the button (Liquid Glass on iOS 26) */
  sf: SFSymbol;
  label: string;
  onPress: () => void;
}

/** Description of one header button; <HeaderActions> turns it into a native toolbar button on iOS and an icon elsewhere. */
export function HeaderButton(props: HeaderButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      hitSlop={8}
      onPress={() => {
        hapticLight();
        props.onPress();
      }}
      style={{padding: 6}}>
      <Ionicons name={props.icon} size={22} color={theme.primary}/>
    </Pressable>
  );
}

/** The buttons on the right of the header. Pass <HeaderButton> elements; falsy children are skipped. */
export function HeaderActions({title, children}: {title?: string; children: ReactNode}) {
  const theme = useTheme();
  const buttons = Children.toArray(children).filter((child): child is ReactElement<HeaderButtonProps> => isValidElement(child));

  if (Platform.OS === 'ios') {
    return (
      <>
        {title !== undefined ? <Stack.Screen options={{title}}/> : null}
        <Stack.Toolbar placement="right">
          {buttons.map(button => (
            <Stack.Toolbar.Button
              key={button.props.label}
              icon={button.props.sf}
              accessibilityLabel={button.props.label}
              tintColor={theme.primary}
              onPress={() => {
                hapticLight();
                button.props.onPress();
              }}
            />
          ))}
        </Stack.Toolbar>
      </>
    );
  }
  return <Stack.Screen options={{...(title !== undefined ? {title} : {}), headerRight: buttons.length ? () => <View style={styles.row}>{buttons}</View> : undefined}}/>;
}

const styles = StyleSheet.create({row: {flexDirection: 'row', alignItems: 'center', gap: 4}});
