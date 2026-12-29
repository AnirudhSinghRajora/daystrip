import { memo } from 'react';
import Svg, { Path } from 'react-native-svg';
import type { TaskIcon as Name } from '../../domain/icons';
import { drawings } from './drawings';

interface Props {
  icon: Name;
  size: number;
  color: string;
  strokeWidth?: number;
}

/** The icon of a task. Buttons use Lucide's own components, which look the same. */
export const TaskIcon = memo(({ icon, size, color, strokeWidth = 2.2 }: Props) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d={drawings[icon]}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
));
TaskIcon.displayName = 'TaskIcon';
