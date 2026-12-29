import {Redirect} from 'expo-router';

/** `/escrutes` lives inside the diary, as its second tab. */
export default function Escrutes() {
  return <Redirect href="/diary?section=escrutes"/>;
}
