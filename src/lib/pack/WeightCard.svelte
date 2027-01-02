<script>
  /**
   * v0.102.0 Design-Refresh P4 «Touren» (T3 «Gewicht», approved 12.10.2026 «Touren T1–T6 freigegeben»):
   * the weight of a trip as a light card: the gear without food and water in big, one bar split by place
   * (each bag, the bike, on me), the places with their weight, and the heaviest single item. Food and
   * water and the items without a weight stay honest in one quiet line below. Read-only.
   * v0.137.0 (Durchklick DK3, Noah 2a): the big number is the one weight of the trip, the same as in the
   * trip head and on Today: everything together, food and water as their own row.
   */
  import { weightByPlace } from '../touren.js';
  import { isConsumable } from '../gear.js';
  import { packSteps } from '../trips.js';
  import { t, tn, num, locale, nameOf } from '../i18n.svelte.js';
  import GesamtGewicht from './GesamtGewicht.svelte'; // Gesamtgewicht: only the items, with bags, with bike, with you
  import GewichtsZiel from './GewichtsZiel.svelte'; // «Gewichtsziel» (Noah 06.12.2026 «1.1»): the tour's target, how far over, the heaviest things
  import PasstHier from '../ui/PasstHier.svelte'; // Wegweiser 5: «Fits here» → how sure the weight is
  import { tripFill } from '../einzeln/material.js'; // Einzelidee 24: the content of bottles, gas and boxes apart
  import { fillByBag } from './auslastung.js'; // «Wie voll?» (Noah 06.12.2026 «1-4a»): the litres of a bag against its size

  // v0.106.0 Design-Refresh P5 (T6 «Gewicht nach Taschen»): the same card on Packen, with its own title.
  let { trip, stats, itemsById, title = '', sub = '', onweigh = null, ongoal = null, onlighter = null } = $props();

  const COLORS = ['var(--hi)', 'var(--hi-bright)', 'var(--bar)', 'var(--l2)', 'var(--line)', 'var(--l3)', 'var(--l1)'];
  const kgN = (g) => (g / 1000).toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const eats = (i) => isConsumable(i) || i.waterL > 0;
  const w = $derived(weightByPlace(stats, itemsById, eats));
  const fill = $derived(tripFill(trip?.entries ?? [], itemsById, eats));
  // Impeccable 18.10.2026 (Packen 3): the same bag name as in «Taschen» (trips.js packSteps), the model small
  // after it: «Lenkerrolle · Front roll 14 L»
  const bags = $derived(stats?.zones ? Object.fromEntries(packSteps(stats, trip.purpose ?? {}).map((s) => [s.key, s])) : {});
  const name = (key) => (key === 'food' ? t('Food and water') : key === 'body' ? t('On me') : (bags[key]?.title ?? key));
  // UI-Test T7 (G2-08): a place with food or water also says its weight with them, the number of the drawing
  // the fill of each bag from the litres you typed: «11 of 14 L · 79 %», «at least» when some things have none
  const fills = $derived(fillByBag(stats, itemsById));
  const fillText = (key) => {
    const f = fills[key];
    if (!f) return '';
    const base = t('{used} of {cap} L', { used: num(f.need), cap: num(f.cap) });
    return `${f.exact ? '' : `${t('at least')} `}${base} · ${f.pct} %`;
  };
  const withFood = (r) => (r.key !== 'food' && w.foodByPlace?.[r.key] ? t('with food and water: {kg}', { kg: `${kgN(r.g + w.foodByPlace[r.key])} kg` }) : '');
  // Impeccable Packen (Noah 02.01.2027 «alles a», 2a): «On me» adds the worn bags (hip pack, back) to the things of «Wear and carry» (packing day);
  // the row says so, so that 4.5 kg here and 4.0 kg there no longer look like two answers
  const wornNote = (r) => (r.key === 'body' && stats?.wornBagsG ? t('{things} kg things and {bags} kg bags', { things: kgN(r.g - stats.wornBagsG), bags: kgN(stats.wornBagsG) }) : '');
  const rows = $derived(w.rows.filter((r) => r.g > 0 || r.missing).map((r, n) => ({ ...r, c: COLORS[n % COLORS.length], name: name(r.key), sub: [r.key === 'food' || r.key === 'body' ? '' : (bags[r.key]?.sub ?? ''), wornNote(r), withFood(r)].filter(Boolean).join(' · '), level: fills[r.key]?.level ?? 'ok', fill: r.key === 'food' || r.key === 'body' ? '' : fillText(r.key) })));
</script>

<section class="wc" aria-labelledby="wc-h">
  <h2 id="wc-h">{title || t('Weight')}</h2>
  <p class="sub">{sub || t('all together, with food and water')}</p>
  <div class="card body">
    <p class="big num"><b>{w.missing ? '~' : ''}{kgN(w.total)}</b> kg</p>
    {#if w.total > 0}
      <div class="bar" aria-hidden="true">{#each rows as r (r.key)}{#if r.g}<i style:flex={r.g} style:background={r.c}></i>{/if}{/each}</div>
      <ul class="rows">
        {#each rows as r (r.key)}<li><span class="dot" style:background={r.c} aria-hidden="true"></span><span class="nm">{r.name}{#if r.sub}<small>{` · ${r.sub}`}</small>{/if}{#if r.fill}<small class="fill" data-weight-fill-text={r.key}>{r.fill}{#if r.level !== 'ok'}<i class="tp-badge" data-weight-fill-level={r.key}>{r.level === 'over' ? t('too full') : t('nearly full')}</i>{/if}</small>{/if}</span><span class="g num">{r.missing && !r.g ? t('not weighed') : `${r.missing ? '~' : ''}${kgN(r.g)} kg`}</span></li>{/each}
      </ul>
    {/if}
    <p class="foot">
      {#if w.heaviest}<span>{t('Heaviest item: {name} {kg} kg', { name: nameOf(w.heaviest.item), kg: kgN(w.heaviest.g) })}</span>{/if}
      {#if w.missing}<span>{tn(w.missing, '{n} item not weighed', '{n} items not weighed')}</span>{/if}
      {#if fill.g}<span data-weight-fill>{t('Full: + {kg} kg content (bottles, gas, boxes), not in the total', { kg: kgN(fill.g) })}</span>{/if}
    </p>
    {#if stats}<GesamtGewicht {stats} bike={!Array.isArray(trip?.packs)} {onweigh} />{/if}
    {#if stats}<GewichtsZiel {trip} {stats} {itemsById} {ongoal} {onlighter} />{/if}
    {#if w.total > 0}<PasstHier place="weight" />{/if}
  </div>
</section>

<style>
  .wc {
    min-width: 0;
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  .sub {
    margin: 2px 0 8px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .body {
    display: grid;
    gap: 12px;
  }
  .big {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .big b {
    font: 700 var(--fs-title) / 1.1 var(--font-body);
  }
  .bar {
    display: flex;
    gap: 2px;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;
  }
  .rows {
    display: grid;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rows li {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 26px;
    font-size: var(--fs-small);
  }
  .dot {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 3px;
  }
  .nm {
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .nm small {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .nm small.fill {
    display: block;
  }
  .nm small.fill .tp-badge {
    margin-left: 6px;
  }
  .g {
    flex: none;
    color: var(--ink-2);
  }
  .foot {
    display: grid;
    gap: 2px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .foot:empty {
    display: none;
  }
</style>
