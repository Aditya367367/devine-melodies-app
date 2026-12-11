import { registerRootComponent } from 'expo';

import App from './App';

// Release builds: drop debug logging (it costs time on the JS thread and can leak
// details into device logs). console.error stays for genuine failures.
if (!__DEV__) {
  const noop = () => {};
  console.log = noop;
  console.info = noop;
  console.debug = noop;
  console.warn = noop;
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
