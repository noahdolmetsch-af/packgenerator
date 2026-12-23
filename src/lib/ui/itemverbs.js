/**
 * «Jedes Ding hat ein ⋯» (Noah 06.12.2026 «1b 2a 3a 4b», thread «Alles mit einem Klick anpassen»): every thing a person
 * made or chose (a chip, a row, a card) has one menu with always the same verbs in always the same order, and only the
 * ones that make sense for that thing. This file is the one place for their words and their order.
 *
 *   itemActions({ rename: fn, replace: fn, remove: fn }, 'Sauna') → entries for ui/MoreActions.svelte
 *
 * A verb is a function, or { run, explain?, disabled? } when the place has a better one-line explanation than the
 * standard. A verb that is not given does not show. Delete is always last, red, after a line, and the place does the
 * delete itself with askDelete / offerDone / deleteWithUndo (rule «Löschen mit Rückgängig», 24.11.2026), never confirm().
 * Tested in tests/itemverbs.test.js; the places that use it are listed in src/lib/itemplaces.js.
 */
import { Pencil, ArrowLeftRight, Copy, FolderInput, ChevronUp, ChevronDown, ArrowUpToLine, EyeOff, CircleOff, Trash2 } from '@lucide/svelte';
import { t } from '../i18n.svelte.js';

/** The verbs in the order they show. */
export const VERBS = ['rename', 'replace', 'copy', 'move', 'up', 'down', 'top', 'hide', 'notdone', 'remove'];

const STD = {
  rename: { name: 'Change|item', explain: 'Change the name or the details, your history stays', icon: Pencil },
  replace: { name: 'Replace with …|item', explain: 'Put something else in its place, your history moves along', icon: ArrowLeftRight },
  copy: { name: 'Copy|item', explain: 'Make a second one to change', icon: Copy },
  move: { name: 'Move …|item', explain: 'To another group, day or place', icon: FolderInput },
  up: { name: 'Move up|item', explain: 'One place up in the list', icon: ChevronUp },
  down: { name: 'Move down|item', explain: 'One place down in the list', icon: ChevronDown },
  top: { name: 'To the very top|item', explain: 'First place in the list', icon: ArrowUpToLine },
  hide: { name: 'Hide|item', explain: 'Away from the view, it comes back under «Hidden»', icon: EyeOff },
  notdone: { name: 'Not done|item', explain: 'It did not happen: it counts nowhere, Undo brings it back', icon: CircleOff },
  remove: { name: 'Delete|item', explain: 'Gone at once, with Undo', icon: Trash2 },
};

/** The entries of the menu for the given verbs, in the fixed order. */
export function itemActions(verbs = {}) {
  const out = [];
  for (const key of VERBS) {
    const v = verbs[key];
    if (!v) continue;
    const run = typeof v === 'function' ? v : v.run;
    if (typeof run !== 'function' || v.disabled) continue;
    const std = STD[key];
    out.push({
      key,
      name: t(std.name),
      explain: t(typeof v === 'object' && v.explain ? v.explain : std.explain),
      icon: std.icon,
      run,
      ...(key === 'remove' ? { danger: true, sep: true } : {}),
    });
  }
  return out;
}
