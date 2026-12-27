import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { strings } from '../strings';
import { showApp } from './opening';
import { space, type, useTheme } from './theme';

/** Shown instead of an empty day, which would look as if every task was gone. */
export function StorageProblem() {
  const theme = useTheme();
  useEffect(showApp, []);
  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <Text accessibilityRole="header" style={[type.title, { color: theme.ink }]}>
        {strings.cannotOpen.title}
      </Text>
      <Text style={[type.body, { color: theme.muted }]}>{strings.cannotOpen.body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: space.m * 2, gap: space.m },
});
