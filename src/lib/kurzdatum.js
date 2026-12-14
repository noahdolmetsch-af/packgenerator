// Ein Datum aus «2026-12-16» als «16. Dez.» (mit Jahr, wenn es nicht dieses Jahr ist). Für Auswahllisten und Zeilen, in denen
// sonst das rohe Datum der Tour stünde. Die Zeit wird auf Mittag in UTC gesetzt, damit kein Tag verrutscht.
import { locale } from './i18n.svelte.js';
import { localDay } from './localday.js';

/** «2026-12-16» → «16. Dez.»; ein anderes Jahr als das laufende → «14. Feb. 2027»; ohne Datum → ''. */
export function kurzdatum(day, today = localDay()) {
  const s = String(day ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
  const x = new Date(`${s}T12:00:00Z`);
  if (Number.isNaN(x.getTime())) return '';
  const other = s.slice(0, 4) !== String(today).slice(0, 4);
  return x.toLocaleDateString(locale(), { day: 'numeric', month: 'short', ...(other ? { year: 'numeric' } : {}), timeZone: 'UTC' });
}
