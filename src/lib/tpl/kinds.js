/**
 * Sportart einer Vorlage (Noah 19.12.2026 «Ja, Sportart mitspeichern»): «Neue Vorlage» wählt dieselbe
 * Sportart wie «Neue Tour» (Fahrrad, Gravel, Cross Country, Downhill, Bikepacking, Skitour, Wandern und deine
 * eigenen Bereiche). Die Vorlage packt weiter aus ihrem Bereich (`domain`); `sport` ist ein freiwilliges
 * Feld, das die Sportart dazu merkt. Eine ältere Vorlage hat keins und zeigt ihren Bereich.
 * Pure functions, no page.
 */
import { SPORT, orderSports, sportLabel } from '../sports.js';
import { TRIP_DOMAINS, DOMAIN, BIKEPACKING } from '../domains.js';

/** The sports of a bike area or an own area first (most used first), then the areas that have no sport of their own. */
export function kindChoices(trips = [], keep = null) {
  const areaOk = (key) => !!DOMAIN[key] && DOMAIN[key].trip !== false && !DOMAIN[key].hidden;
  const sports = orderSports(trips, keep)
    .filter((s) => areaOk(s.area))
    .map((s) => ({ key: s.key, area: s.area, sport: s.key, s }));
  const rest = TRIP_DOMAINS.filter((d) => !SPORT[d.key]).map((d) => ({ key: d.key, area: d.key, sport: null, d }));
  return [...sports, ...rest];
}

/** The name of a choice for the page (an own name as typed, the app's own through tr). */
export const kindLabel = (c, tr = (x) => x) => (c.s ? sportLabel(c.s, tr) : c.d.raw ? c.d.name : tr(c.d.name));

/** The sport a template remembers, or null (an older template, or an area without a sport of its own). */
export const tplSport = (tpl) => (tpl?.sport && SPORT[tpl.sport] && SPORT[tpl.sport].area === (tpl.domain && DOMAIN[tpl.domain] ? tpl.domain : BIKEPACKING) ? tpl.sport : null);

/** The key of the choice that shows a template: its sport, else its area. */
export const kindKey = (tpl) => tplSport(tpl) ?? (tpl?.domain && DOMAIN[tpl.domain] ? tpl.domain : BIKEPACKING);

/** What a template gets when its kind changes: the area, the sport, and no bike when the new area has none. */
export function withKind(tpl, choice) {
  const next = { ...tpl, domain: choice.area, sport: choice.sport };
  if (!DOMAIN[choice.area]?.bike) return { ...next, bikeId: null, setup: {} };
  return next;
}
