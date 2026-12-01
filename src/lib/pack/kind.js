/**
 * «The same kind of trip» for «Packen lernt» (Noah 30.11.2026 «2a»): the same trip type (domain) and a similar
 * length: 1 day, 2 to 3 days, 4 days and more. Pure, tested in tests/packlernt.test.js.
 */
import { domainOf } from '../domains.js';

export const lengthOf = (trip) => {
  const d = Math.max(1, Number(trip?.days) || 1);
  return d === 1 ? 'day' : d <= 3 ? 'short' : 'long';
};

export const kindOf = (trip) => `${domainOf(trip)}|${lengthOf(trip)}`;
export const sameKind = (a, b) => kindOf(a) === kindOf(b);
