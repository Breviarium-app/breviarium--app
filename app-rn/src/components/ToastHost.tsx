import {StyleSheet, Text, View} from 'react-native';
import Animated, {FadeIn, FadeOut} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useToastStore} from '@/lib/toast';
import {fonts} from '@/theme/themes';

export function ToastHost() {
  const message = useToastStore(state => state.message);
  const {bottom} = useSafeAreaInsets();
  if (!message) return null;
  return (
    <View pointerEvents="none" style={[styles.host, {bottom: bottom + 96}]}>
      <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)} style={styles.toast}>
        <Text style={styles.text}>{message}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 24},
  toast: {backgroundColor: 'rgba(30,30,30,0.94)', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 11, maxWidth: 520},
  text: {color: '#fff', fontFamily: fonts.regular, fontSize: 14, textAlign: 'center'},
});
