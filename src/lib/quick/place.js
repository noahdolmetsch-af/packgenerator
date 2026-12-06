/**
 * «Favoriten verlässlich» (Noah «5a» 06.12.2026): the quiet second line of a favourite is its PLACE in the app («Training › Ziele»), read from the
 * same map as the path above a page (nav/seiten.js), not the area of the catalogue («Heute abhaken» under «Ziele im Blick»).
 * An action without a page keeps the name of its area.
 */
import { FEATURE, FEATURE_GROUPS, featureHref } from '../features.js';
import { wegText } from '../nav/seiten.js';

/** The place line of a pin; tr: t(). */
export function pinPlace(p, tr = (x) => x) {
  const f = p.feature ? FEATURE[p.feature] : null;
  const href = f ? featureHref(f) : p.href;
  const area = f ? tr(FEATURE_GROUPS.find((x) => x.key === f.group)?.label ?? '') : '';
  return (href ? wegText(href, tr, area) : area) || area;
}
