import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {ScrollView, StyleSheet, Text} from 'react-native';
import {Stack} from 'expo-router';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {PRIVACY_TEXT} from './privacyText';

/** `/privacy` */
export function PrivacyScreen() {
  const theme = useTheme();
  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
      <Stack.Screen options={{title: 'Política de privacidad'}}/>
      {PRIVACY_TEXT.map(({heading, text}, index) => (
        <Text
          key={index}
          accessibilityRole={heading ? 'header' : undefined}
          style={[styles.text, {color: theme.text}, heading && styles.heading, index === 0 && styles.first]}>
          {text}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 20, paddingBottom: TAB_PADDING, maxWidth: 720, width: '100%', alignSelf: 'center', gap: 12},
  text: {fontFamily: fonts.regular, fontSize: 15, lineHeight: 23},
  heading: {fontFamily: fonts.bold, marginTop: 8},
  first: {fontFamily: fonts.bold, fontSize: 22, lineHeight: 30},
});
