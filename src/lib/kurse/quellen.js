/**
 * «Kursblick» names of the price sources, as the Sources page and the notes under a figure show them.
 * The server says which source answered (`source` in the answer of api/lake.js ?action=kurse).
 */
import { t } from '../i18n.svelte.js';

/** @param {string} source id from the server: stooq, yahoo, ecb, coingecko, bfs, worldbank */
export function quellName(source) {
  switch (source) {
    case 'stooq':
      return 'Stooq';
    case 'ecb':
      return t('European Central Bank');
    case 'coingecko':
      return 'CoinGecko';
    case 'bfs':
      return t('Federal Statistical Office');
    case 'worldbank':
      return t('World Bank');
    default:
      return 'Yahoo';
  }
}
