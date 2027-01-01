/**
 * «Was kommt als Nächstes und was kostet es» (Noah «1 a b c» 01.01.2027, Idee b): what will fall due soon on each bike, with what the
 * shop charged last time (from the own receipts), so the cost of the next visit is no surprise. ONE place that calculates it.
 * «Soon» is the word the care pages already use (care/last.js partStatus: 80 % of a km interval, 30 days of a time interval, wear near the
 * limit). What is due already is in the order for the bike shop (workshopOrder), so it is not listed twice; what the owner does at home
 * (shopSkip) and the waxing of the chain stay out, like in the order.
 */
import { ensureParts } from '../care.js';
import { partInfo, serviceName } from '../care.js';
import { withVisits, tyreSetup, timeDue, priceFor, orderSum } from '../workshop.js';
import { partStatus, shopSkip, kmPerDay } from '../care/last.js';
import { isRetired } from '../bikeretire.js';
import { localDay } from '../localday.js';

/** The action a receipt line would name for this part: replaced when wear decides, else serviced. */
const actionOf = (p) => (p.limit != null ? 'replace' : 'service');

/**
 * One bike: { bike, rows, total, unknown } or null without rows.
 * rows: [{ key, name, next, fill, chf, from }], the fullest interval first.
 */
export function nextUpOf(view, visits = [], entries = [], today = localDay()) {
  const skip = shopSkip(view);
  const time = timeDue(view, tyreSetup(view, visits), today);
  const pace = kmPerDay(entries, view.id, today);
  const rows = [];
  for (const part of view.parts ?? []) {
    if (part.key === 'chain' || skip(part.key)) continue;
    const st = partStatus(view, part, time, today, pace);
    if (st.state !== 'soon') continue;
    const p = partInfo(part);
    const price = priceFor(visits, view.id, part.key, actionOf(p));
    rows.push({ key: part.key, name: serviceName(p), next: st.next, fill: st.fill ?? 0, chf: price?.chf ?? null, from: price });
  }
  if (!rows.length) return null;
  rows.sort((a, b) => b.fill - a.fill);
  return { bike: view, rows, ...orderSum(rows) };
}

/**
 * All bikes that are in use: [{ bike, rows, total, unknown }] plus { total, unknown } over every bike.
 */
export function nextUp(bikes = [], visits = [], entries = [], today = localDay()) {
  const list = bikes
    .filter((b) => !isRetired(b))
    .map((b) => withVisits({ ...b, parts: ensureParts(b) }, visits))
    .map((v) => nextUpOf(v, visits, entries, today))
    .filter(Boolean);
  return { list, ...orderSum(list.flatMap((x) => x.rows)) };
}
