import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { TodayHeader } from './src/ui/TodayHeader';
import { useTheme } from './src/ui/theme';
import { useToday } from './src/ui/useToday';

export default function App() {
  const theme = useTheme();
  const today = useToday();
  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]}>
        <TodayHeader date={today} theme={theme} />
      </SafeAreaView>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 } });
