import {Stack} from 'expo-router';
import {Stack as JsStack, TransitionPresets} from 'expo-router/js-stack';

/**
 * On the web the native stack has no transitions, so pushing a page just swaps it in. The JS stack slides the new
 * page in from the right and the old one out, like the Vue app did, and the swipe/back button reverses it.
 */
const WebStack = ((props: Record<string, unknown>) => {
  const screenOptions = props.screenOptions as Record<string, unknown> | undefined;
  return <JsStack {...props} screenOptions={{...TransitionPresets.SlideFromRightIOS, ...screenOptions, cardStyle: screenOptions?.contentStyle as object}}/>;
}) as unknown as typeof Stack;
WebStack.Screen = JsStack.Screen as unknown as typeof Stack.Screen;
WebStack.Header = Stack.Header;
WebStack.Title = Stack.Title;
WebStack.Toolbar = Stack.Toolbar;

export const AppStack = WebStack;
