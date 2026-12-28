import { StatusBar } from 'expo-status-bar';
import { useDeferredValue, useEffect, useState } from 'react';
import { Appearance, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { setNightMode } from './modules/nightmode';
import { openTaskStore, type TaskStore } from './src/data';
import { DayScreen } from './src/ui/DayScreen';
import { holdOpening } from './src/ui/opening';
import { StorageProblem } from './src/ui/StorageProblem';
import { useSetting } from './src/ui/settings/useSettings';
import { useTheme } from './src/ui/theme';
import { saveWidgetActions } from './src/ui/widget/useWidget';

holdOpening();

function tryOpening() {
  try {
    const store = openTaskStore();
    catchUp(store);
    return store;
  } catch (error) {
    console.error(error);
    return null;
  }
}

/** Before the first screen, so it opens with what was done on the widgets. */
function catchUp(store: TaskStore) {
  try {
    saveWidgetActions(store);
  } catch (error) {
    // No reason to keep someone from their day. The day screen tries again.
    console.error(error);
  }
}

export default function App() {
  const [store] = useState(tryOpening);
  const theme = useTheme();
  // The settings show a new theme at once. The day behind them follows when there is time.
  const dayTheme = useDeferredValue(theme);
  const mode = useSetting('mode');
  // For what the phone draws inside the app, such as menus on selected text.
  useEffect(() => {
    Appearance.setColorScheme(mode === 'phone' ? 'auto' : mode);
    setNightMode(mode);
  }, [mode]);
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <KeyboardProvider>
          {store ? <DayScreen store={store} theme={dayTheme} /> : <StorageProblem />}
        </KeyboardProvider>
        <StatusBar style={theme.dark ? 'light' : 'dark'} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
