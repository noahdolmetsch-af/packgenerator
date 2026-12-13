/**
 * «Detailgrad» des Wochenblicks (Noah «1a» 13.12.2026): Ruhig (wie bisher), Mehr (Zahlen je Tag und Vorwoche in den Karten),
 * Alles (dazu «Tag für Tag»). One choice for the whole page, remembered on this device (localStorage `pg.weekDetail`, like the period).
 * Browser storage can be missing (private window): then it simply starts calm.
 */
export const LEVELS = ['ruhig', 'mehr', 'alles'];
const KEY = 'pg.weekDetail';
const RANK = { ruhig: 0, mehr: 1, alles: 2 };

/* Without a choice the page starts calm. The browser tests open every card (`__pgCardsOpen`) and look at the whole page, so there it starts with everything. */
function load() {
  const start = globalThis.__pgCardsOpen ? 'alles' : 'ruhig';
  try {
    const v = localStorage.getItem(KEY);
    return LEVELS.includes(v) ? v : start;
  } catch {
    return start;
  }
}

export const detail = $state({ level: load() });

/** Is the page at this level of detail or higher? («Ruhig» shows only the essentials; the rest stays one switch away.) */
export const atLeast = (min) => RANK[detail.level] >= RANK[min];

export function setDetail(level) {
  if (!LEVELS.includes(level)) return;
  detail.level = level;
  try {
    localStorage.setItem(KEY, level);
  } catch {
    /* not saved: the choice still counts until the page is left */
  }
}
