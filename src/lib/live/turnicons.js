// The arrow of each turn direction (turns.js `dir`): shared by the turn card over the map (TurnHint.svelte) and the
// quiet screen of the ride (SparAnzeige.svelte).
import { ArrowUpLeft, ArrowUpRight, ArrowDownLeft, ArrowDownRight, CornerUpLeft, CornerUpRight, Undo2, Spline, RotateCw } from '@lucide/svelte';

export const TURN_ICON = {
  'slight-left': ArrowUpLeft,
  'slight-right': ArrowUpRight,
  left: CornerUpLeft,
  right: CornerUpRight,
  'sharp-left': ArrowDownLeft,
  'sharp-right': ArrowDownRight,
  'u-turn': Undo2,
  bends: Spline,
  roundabout: RotateCw,
};
