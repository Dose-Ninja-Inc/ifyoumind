// What the next request carries back, at most four earlier turns (the server's limit). The first turn holds the decision
// and what the person has; turns where they answered a question hold facts they shouldn't be asked for again; the
// latest holds what is being replied to. The rest of the room goes to the most recent.
import type { Turn } from './assist.service';

export function historyToSend(turns: Turn[], limit = 4): Turn[] {
  if (turns.length <= limit) return turns;
  const latest = turns.length - 1, keep = new Set([0, latest]);
  const add = (i: number) => { if (keep.size < limit) keep.add(i); };
  for (let i = latest - 1; i > 0; i--) if (turns[i].answered || (turns[i].localContext && /\b(actually|correction|instead|now)\b/i.test(turns[i].question))) add(i);
  for (let i = latest - 1; i > 0; i--) add(i);
  return [...keep].sort((a, b) => a - b).map(i => turns[i]);
}
