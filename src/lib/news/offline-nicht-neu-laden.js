// «Ohne Netz nicht neu laden» (Reparatur 31.12.2026, Thread «Hören-Bereich mit impeccable testen»): the fresh load after a missing part waits for the net
export default {
  title: 'No fresh load without a net',
  lead: 'Without internet the app no longer loads itself fresh when a part is missing; it stays as it is.',
  points: [
    { text: 'Without internet the app stays on its page when a small part is missing, instead of loading fresh and showing the browser\'s «no internet» page', go: { href: '#/me', where: 'Me › Help › Version, the row «Version … on this device».' } },
  ],
  test: [
    'Switch the internet off and open a window that needs a part not used yet (for example the search).',
    'The app stays as it is; it does not turn into the browser\'s «no internet» page.',
  ],
  since: [],
  de: {
    'No fresh load without a net': 'Ohne Netz nicht neu laden',
    'Without internet the app no longer loads itself fresh when a part is missing; it stays as it is.': 'Ohne Internet lädt sich die App nicht mehr frisch, wenn ein Teil fehlt; sie bleibt, wie sie ist.',
    'Without internet the app stays on its page when a small part is missing, instead of loading fresh and showing the browser\'s «no internet» page': 'Ohne Internet bleibt die App auf ihrer Seite, wenn ein kleiner Teil fehlt, statt sich frisch zu laden und die «Kein Internet»-Seite des Browsers zu zeigen',
    'Switch the internet off and open a window that needs a part not used yet (for example the search).': 'Schalte das Internet aus und öffne ein Fenster, das einen noch nicht benutzten Teil braucht (zum Beispiel die Suche).',
    'The app stays as it is; it does not turn into the browser\'s «no internet» page.': 'Die App bleibt, wie sie ist; sie wird nicht zur «Kein Internet»-Seite des Browsers.',
  },
};
