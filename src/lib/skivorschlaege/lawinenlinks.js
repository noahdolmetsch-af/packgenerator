/**
 * The four White Risk pages Noah asked for (17.12.2026): conditions, bulletin, new snow map and the tour map. White Risk is the SLF service for
 * the avalanche situation. Links only: the app copies nothing from there and never rates the situation (the decision stays with the person).
 */
const BASE = 'https://whiterisk.ch';

export const LAWINEN_LINKS = [
  { key: 'bulletin', name: 'White Risk: bulletin', path: 'conditions/bulletin' },
  { key: 'conditions', name: 'White Risk: conditions', path: 'conditions' },
  { key: 'snow', name: 'White Risk: new snow', path: 'conditions/snow-maps/new_snow' },
  { key: 'tours', name: 'White Risk: tours', path: 'tour/tours' },
];

/** The links with their address in the language of the app ('de' or 'en'). */
export const lawinenLinks = (lang = 'de') => LAWINEN_LINKS.map((l) => ({ ...l, url: `${BASE}/${String(lang).startsWith('en') ? 'en' : 'de'}/${l.path}` }));
