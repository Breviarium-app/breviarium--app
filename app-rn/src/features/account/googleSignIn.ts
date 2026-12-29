// Google sign-in. `EXPO_PUBLIC_GOOGLE_CLIENT_ID` must be the WEB OAuth client id even on iOS and Android:
// the backend checks the ID token's audience against it (its GOOGLE_CLIENT_IDS).
//  - Native: @react-native-google-signin (needs a development build, not Expo Go). iOS additionally takes its
//    own client id in `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` and the build-time `GOOGLE_IOS_URL_SCHEME`
//    (see app.config.ts); Android needs an Android OAuth client for the package name and signing SHA-1.
//  - Web: a popup with the implicit ID-token flow through expo-auth-session. Add the site origin to the client's
//    Authorized JavaScript origins and `<origin>/profile` to its Authorized redirect URIs.
import {Platform} from 'react-native';

const WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '';
const IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

/** The button is hidden without a client id. */
export const googleSignInEnabled = WEB_CLIENT_ID.length > 0;

export type GoogleSignInResult = {idToken: string; pictureUrl: string | null};

/** The web flow uses a popup, so there is no redirect to finish. Kept for the shape of the account store. */
export async function completeRedirectSignIn(): Promise<GoogleSignInResult | null> {
  return null;
}

const decodePicture = (idToken: string): string | null => {
  try {
    const payload = JSON.parse(globalThis.atob(idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.picture === 'string' ? payload.picture : null;
  } catch {
    return null;
  }
};

async function signInOnWeb(): Promise<GoogleSignInResult | null> {
  const [AuthSession, Crypto, WebBrowser] = await Promise.all([import('expo-auth-session'), import('expo-crypto'), import('expo-web-browser')]);
  WebBrowser.maybeCompleteAuthSession();
  const request = new AuthSession.AuthRequest({
    clientId: WEB_CLIENT_ID,
    responseType: AuthSession.ResponseType.IdToken,
    scopes: ['openid', 'profile', 'email'],
    redirectUri: AuthSession.makeRedirectUri({path: 'profile'}),
    extraParams: {nonce: Crypto.randomUUID()},
  });
  const result = await request.promptAsync({authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth'});
  if (result.type !== 'success') return null;
  const idToken = result.params.id_token;
  if (!idToken) throw new Error('Google did not return an ID token');
  return {idToken, pictureUrl: decodePicture(idToken)};
}

async function signInOnDevice(): Promise<GoogleSignInResult | null> {
  const {GoogleSignin, isSuccessResponse} = await import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({webClientId: WEB_CLIENT_ID, iosClientId: Platform.OS === 'ios' ? IOS_CLIENT_ID : undefined});
  if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
  const response = await GoogleSignin.signIn();
  // Dismissing the Google sheet is not an error
  if (!isSuccessResponse(response) || !response.data.idToken) return null;
  return {idToken: response.data.idToken, pictureUrl: response.data.user.photo ?? null};
}

/** Resolves null when the person closes the Google sheet or popup without choosing an account. */
export function signInWithGoogle(): Promise<GoogleSignInResult | null> {
  return Platform.OS === 'web' ? signInOnWeb() : signInOnDevice();
}
