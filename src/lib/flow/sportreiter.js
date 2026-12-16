/**
 * «Eine Seite pro Sportart» (Noah «2b» 13.12.2026, kompletter Navigationstest, Vorschlag 2): the pages of one activity
 * (log with the timer, the page with its blocks and history, the look back by week/month/year, the year in Auswerten)
 * stand together as one row of tabs on top of each of them. Nothing moves: every old address stays and opens its tab.
 * Pure: the tabs of an activity (act id), [{ key, label (English key for t), href }]; [] without an id.
 * Meditation has no page with blocks of its own (its main page is the timer, sportHref), so it gets three tabs.
 */
const enc = encodeURIComponent;

export const SPORT_TABS = ['erfassen', 'verlauf', 'jahr', 'rueckblick'];

export function sportTabs(actId, { med = false } = {}) {
  if (!actId) return [];
  const id = enc(actId);
  const tabs = [
    { key: 'erfassen', label: 'Record|sportreiter', href: `#/flow/act/${id}` },
    { key: 'verlauf', label: 'History|sportreiter', href: `#/flow/sport/${enc(`act:${actId}`)}` },
    { key: 'jahr', label: 'Year|sportreiter', href: `#/auswerten/sportjahr/${id}` },
    { key: 'rueckblick', label: 'Look back|page', href: `#/flow/act/${id}/rueckblick` },
  ];
  return med ? tabs.filter((x) => x.key !== 'verlauf') : tabs;
}
