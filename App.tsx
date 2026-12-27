import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { openTaskStore } from './src/data';
import { DayScreen } from './src/ui/DayScreen';
import { holdOpening } from './src/ui/opening';
import { StorageProblem } from './src/ui/StorageProblem';

holdOpening();

function tryOpening() {
  try {
    return openTaskStore();
  } catch (error) {
    console.error(error);
    return null;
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
