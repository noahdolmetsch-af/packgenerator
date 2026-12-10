/**
 * «Neu für dich» (Noah «5a» 07.12.2026, «1-7 alle umsetzen» 10.12.2026, Thread «App reagiert auf jeden Haken», Schritt 4): when an evaluation has enough
 * data behind it for the first time, the line after an activity says so once and leads there («Ansehen»). Which evaluation was announced is kept ON THIS
 * DEVICE only (meta, not in the backup, like «Was die App über dich weiss»); the line stays for the activity it was first shown with and never comes back
 * for a later one. Today there is one kind: the usual range of a sport (flow/sportverlauf.js `normalRange`, from 9 activities of the last 12 months).
 * Pure: no database; the texts go through t(). Tested in tests/rueckmeldung-neu.test.js. The database side is neudb.js.
 */
import { t } from '../i18n.svelte.js';
import { normalRange } from '../flow/sportverlauf.js';
import { sportKey, sportWord } from './saetze.js';

/** meta key (this device only): { <id>: <id of the row it was first shown with> }. */
export const NEU_KEY = 'neu.gezeigt';

/** The sports that have such an evaluation, by the key of `sportKey`; the page of the sport is `#/auswerten/sportjahr/<act id>`. */
export const NEU_SPORTS = ['bike', 'run'];

/** The announcement ids of this row, e.g. 'normal:bike'. */
export const idOf = (kind) => `normal:${kind}`;

/**
 * The candidates { kind: 'neu', text, href, label, neuId } for the newest row of a sport: the usual range exists now, and it was not announced for
 * an earlier row (seen[id] is empty or this very row). rows: the list of activities (flow/abgeschlossen.js); today: the day (no clock inside).
 */
export function kandidatenNeu({ row, rows = [], today = '', seen = {} } = {}) {
  const key = sportKey(row);
  if (!row || !NEU_SPORTS.includes(key) || !today) return [];
  const mine = rows.filter((r) => sportKey(r) === key);
  if (mine.some((r) => r.day > row.day || (r.day === row.day && (r.time ?? '') > (row.time ?? '')))) return []; // only the newest row of the sport says it
  const id = idOf(key);
  if (seen[id] != null && seen[id] !== row.id) return [];
  if (!normalRange(mine, today)) return [];
  return [{ kind: 'neu', neuId: id, rowId: row.id, text: t('New for you: for {sport} the app now knows what is usual for you.', { sport: sportWord(row) }), href: `#/auswerten/sportjahr/${key}`, label: t('Look|neu') }];
}
