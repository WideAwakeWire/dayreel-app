import { MODES, type ModeId } from '@/lib/dayreel';

// Options kept for later. Remove a name from this list to show it again.
export const HIDDEN: ModeId[] = ['sports', 'events', 'health', 'travel'];

for (let i = MODES.length - 1; i >= 0; i--) {
  if (HIDDEN.includes(MODES[i].id)) MODES.splice(i, 1);
}
