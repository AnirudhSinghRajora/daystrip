import BedIcon from 'lucide-react-native/icons/bed';
import BookOpen from 'lucide-react-native/icons/book-open';
import Bus from 'lucide-react-native/icons/bus';
import CircleDashed from 'lucide-react-native/icons/circle-dashed';
import Coffee from 'lucide-react-native/icons/coffee';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import Footprints from 'lucide-react-native/icons/footprints';
import House from 'lucide-react-native/icons/house';
import Laptop from 'lucide-react-native/icons/laptop';
import Music from 'lucide-react-native/icons/music';
import Phone from 'lucide-react-native/icons/phone';
import ShoppingBag from 'lucide-react-native/icons/shopping-bag';
import Sun from 'lucide-react-native/icons/sun';
import Utensils from 'lucide-react-native/icons/utensils';
import type { TaskIcon } from '../domain/task';

export const taskIcons: Record<TaskIcon, typeof Sun> = {
  circle: CircleDashed,
  sun: Sun,
  coffee: Coffee,
  meal: Utensils,
  work: Laptop,
  call: Phone,
  study: BookOpen,
  exercise: Dumbbell,
  walk: Footprints,
  shopping: ShoppingBag,
  home: House,
  travel: Bus,
  music: Music,
  sleep: BedIcon,
};
