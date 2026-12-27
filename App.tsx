import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { openTaskStore, type TaskStore } from './src/data';
import { DayScreen } from './src/ui/DayScreen';
import { holdOpening } from './src/ui/opening';
import { StorageProblem } from './src/ui/StorageProblem';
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
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <KeyboardProvider>
          {store ? <DayScreen store={store} /> : <StorageProblem />}
        </KeyboardProvider>
        <StatusBar style="auto" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
