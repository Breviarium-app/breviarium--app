// Google sign-in. `EXPO_PUBLIC_GOOGLE_CLIENT_ID` must be the WEB OAuth client id (the backend checks the
// token audience against it). The native flow is wired up in a later step: until then the button is hidden.
export const googleSignInEnabled = false;

export type GoogleSignInResult = {idToken: string; pictureUrl: string | null};

export async function completeRedirectSignIn(): Promise<GoogleSignInResult | null> {
  return null;
}

export async function signInWithGoogle(): Promise<GoogleSignInResult | null> {
  return null;
}
