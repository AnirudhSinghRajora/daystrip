import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

interface Props {
  done: boolean;
  ink: string;
  /** Shows through the check mark. */
  behind: string;
}

/** Smaller than the ring that completes a whole task, so the two don't look alike. */
export function StepCircle({ done, ink, behind }: Props) {
  return (
    <View style={[styles.circle, { borderColor: ink, backgroundColor: done ? ink : undefined }]}>
      {done && <Check size={14} color={behind} strokeWidth={3.6} />}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 22,
    height: 22,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
