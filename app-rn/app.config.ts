import type {ExpoConfig} from 'expo/config';
import appJson from './app.json';

/**
 * Static config lives in app.json. This file adds what depends on the build environment:
 * the iOS URL scheme of Google Sign-In (the reversed iOS OAuth client id, e.g.
 * `com.googleusercontent.apps.123-abc`). Without it the native Google button stays hidden on iOS builds.
 */
export default (): ExpoConfig => {
  const config = appJson.expo as unknown as ExpoConfig;
  const iosUrlScheme = process.env.GOOGLE_IOS_URL_SCHEME;
  return {
    ...config,
    plugins: [...(config.plugins ?? []), ...(iosUrlScheme ? [['@react-native-google-signin/google-signin', {iosUrlScheme}] as [string, object]] : [])],
  };
};
