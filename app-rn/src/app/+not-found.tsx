import {Redirect} from 'expo-router';

/** Unknown paths go home, as the catch-all route of the Vue app did. */
export default function NotFound() {
  return <Redirect href="/home"/>;
}
