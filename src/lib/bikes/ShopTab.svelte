<script>
  /**
   * v0.48.0 «Werkstatt & Belege» (Noah 9a: no own filing page; everything for the workshop lives
   * under Bikes, and per bike in Care): the order for the bike shop (the same as in Care, care/orders.js),
   * the visits by month with their receipt photo, the cost per year. A receipt filed in the Eingang
   * lands here as a visit; &visit=<id> opens it. Manuals are not built yet (docs/roadmap.md).
   */
  import HintCard from '../pageinfo/HintCard.svelte';
  import PageMore from '../pageinfo/PageMore.svelte';
  import TipLine from '../pageinfo/TipLine.svelte';
  import { liveQuery } from 'dexie';
  import Empty from '../ui/Empty.svelte';
  import { db } from '../db.js';
  import { sortBikes, bikesHash } from '../bikes.js';
  import { isRetired, activeBikes } from '../bikeretire.js';
  import { twinOf } from '../werkstatt/doppelt.js';
  import { yearCosts, openRefunds, withoutReceipt } from '../werkstatt/kosten.js';
  import LinkRow from '../ui/LinkRow.svelte';
  import { visitTotal } from '../workshop.js';
  import VisitDialog from '../care/VisitDialog.svelte';
  import BikeQuickDialog from '../hubs/BikeQuickDialog.svelte';
  import { t, tn, locale } from '../i18n.svelte.js';
  import { ReceiptText, Wrench, ChevronRight, Plus, Lightbulb } from '@lucide/svelte';
  import VeloHead from './VeloHead.svelte';
  import Vorschau from '../werkstatt/Vorschau.svelte'; // «Was kommt als Nächstes» (Noah «1 a b c» 01.01.2027)
  import Shops from '../werkstatt/Shops.svelte'; // «Meine Werkstatt» (Noah «1a» 01.01.2027)
  import GearWork from '../gear/GearWork.svelte'; // Material einfacher (Noah «1-5a» 20.12.2026, Schritt 3): work on shoes and cleats, from Material
  import VeloReiter from './VeloReiter.svelte'; // «Eine Velo-Seite pro Velo»
  import OrderDialog from '../care/OrderDialog.svelte';
  import BikeChips from './BikeChips.svelte';
  // Impeccable Runde 2 (18.10.2026, Werkstatt 1-3): the same «Auftrag für den Velomech» as in Care,
  // amounts written one way, the year's sum of the chosen bike in the head line.
  import { shopOrders } from '../care/orders.js';
  import { chfText } from '../money.js';
  import { localDay } from '../localday.js';
  import { phone } from '../media.svelte.js';
  import { PHONE_ROWS } from '../touren/kurz.js';
  import { ChevronDown } from '@lucide/svelte';
  import '../ui/daumen.css'; // FE1

  let { bikeId = null, visitId = null, onbike } = $props();

  const bikesQ = liveQuery(() => db.bikes.toArray());
  const visitsQ = liveQuery(() => db.visits.toArray());
  const tasksQ = liveQuery(() => db.maintenance.toArray());
  const tripsQ = liveQuery(() => db.trips.toArray());

  const bikes = $derived(sortBikes($bikesQ ?? []));
  const names = $derived(Object.fromEntries(bikes.map((b) => [b.id, b.name])));
  const pick = $derived(bikeId && names[bikeId] ? bikeId : null);
  // «Werkstatt-Seite» (Noah «1a» 01.01.2027): a retired bike keeps its visits and receipts, but makes no order and is not offered for a
  // new visit; it stays among the chips only while it has visits
  const retiredPick = $derived(!!pick && isRetired(bikes.find((b) => b.id === pick)));
  const chipBikes = $derived(bikes.filter((b) => !isRetired(b) || ($visitsQ ?? []).some((v) => v.bikeId === b.id)));
  const visits = $derived(($visitsQ ?? []).filter((v) => !pick || v.bikeId === pick).sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')));
  const today = localDay();
  const allOrders = $derived(shopOrders(bikes, $tripsQ ?? [], $tasksQ ?? [], $visitsQ ?? [], today));
  const orders = $derived(allOrders.filter((c) => !pick || c.bike.id === pick));
  let orderOpen = $state(null); // bike id
  const shownOrder = $derived(allOrders.find((c) => c.bike.id === orderOpen) ?? null);
  // «Handy kürzer» (Noah 20.10.2026 «4b»): on a phone the newest PHONE_ROWS visits, then «Show n more»
  let visitsAll = $state(false);
  const visitsShown = $derived(phone.matches && !visitsAll ? visits.slice(0, PHONE_ROWS) : visits);
  const months = $derived.by(() => {
    const by = new Map();
    for (const v of visitsShown) {
      const k = (v.date ?? '').slice(0, 7);
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(v);
    }
    return [...by].map(([key, rows]) => ({ key, rows }));
  });
  // the head line adds up the year of the chosen bike (or of all); the card «Costs by bike» reads the same sums (werkstatt/kosten.js)
  const costs = $derived(yearCosts($visitsQ ?? [], today));
  const costYear = $derived(costs.year);
  const shownCost = $derived(pick ? (costs.byBike.find((x) => x.bikeId === pick)?.chf ?? 0) : costs.total);
  // refunds that have not come yet, and visits without a photo of the receipt (one line above the list instead of a word on every row)
  const refunds = $derived(openRefunds($visitsQ ?? []).filter((r) => !pick || r.visit.bikeId === pick));
  const refundOpenIds = $derived(new Set(refunds.map((r) => r.visit.id)));
  const noReceipt = $derived(withoutReceipt(visits));
  // a visit that looks like the double of another one («sieht aus wie doppelt»)
  const twins = $derived(new Map(($visitsQ ?? []).map((v) => [v.id, twinOf($visitsQ ?? [], v)]).filter(([, o]) => o)));

  // svelte-ignore state_referenced_locally
  let open = $state(visitId);
  let adding = $state(false);
  const shown = $derived(($visitsQ ?? []).find((v) => v.id === open) ?? null);

  const monthName = (k) => (k ? new Date(`${k}-15T12:00:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' }) : t('No date'));
  const dayName = (d) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' }) : '');
  const choose = (id) => {
    onbike?.(id);
    history.replaceState(null, '', bikesHash({ tab: 'shop', bike: id }));
  };
</script>

<!-- Design-Refresh P7 (V13, Noah 12.10.2026 «v11-v14 freigegeben»): «‹ Velo › Pflege › Werkstatt & Belege»,
     the bikes as chips; left what waits for the bike shop and the visits with their receipts, right
     «+ Log a workshop visit» and the receipts. -->
<section class="shop">
  <VeloHead
    title={t('Workshop|tab')}
    bike={pick ? (bikes.find((b) => b.id === pick) ?? null) : null}
    sub={`${tn(visits.length, '{n} visit', '{n} visits')}${shownCost ? ` · ${pick ? t('{year}: {chf} for {bike}', { year: costYear, chf: chfText(shownCost), bike: names[pick] }) : t('{year}: {chf}|cost', { year: costYear, chf: chfText(shownCost) })}` : ''}`}
  />
  <VeloReiter view="shop" bikeId={pick ?? null} />
  <!-- «Mehr Inhalt» (Noah 15.10.2026, 1a–5a): the card, at the end the fold; the Einstieg carries the tip of
    the day (as on Aktiv), the tip line only when the Einstieg is taken away -->
  <!-- Noah 19.10 «2a»: one card per page; the Einstieg lives in the card «Was hier steht» (its own card only while the page is empty) -->
  <HintCard page="workshop" intro="workshop" />

  <!-- Impeccable Runde 2 (Ausstattung 2): the same bike choice as on every Velo page, one row to swipe on a phone -->
  {#if chipBikes.length > 1}<BikeChips bikes={chipBikes} current={pick} all={t('All bikes')} onpick={choose} />{/if}

  <div class="scols">
    <div class="smain">
      <section class="ssec" aria-labelledby="forshop-h">
        <div class="shead">
          <h2 id="forshop-h" class="sh">{t('Order for the bike shop')}</h2>
          {#if orders.length}<button type="button" class="sh-a" onclick={() => (orderOpen = orders[0].bike.id)}>{t('Share the order')}<ChevronRight size={16} aria-hidden="true" /></button>{/if}
        </div>
        {#if orders.length}
          <ul class="card srows">
            {#each orders as c (c.bike.id)}
              <li>
                <button type="button" class="lrow" onclick={() => (orderOpen = c.bike.id)}>
                  <span class="ic"><Wrench size={20} aria-hidden="true" /></span>
                  <span class="m"><span class="t">{t('Order for {bike}', { bike: c.bike.name })}</span><span class="s">{c.order.rows.slice(0, 3).map((r) => r.name).join(', ')}{c.order.rows.length > 3 ? ` + ${c.order.rows.length - 3}` : ''}</span></span>
                  <ChevronRight class="chev" size={20} aria-hidden="true" />
                </button>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="quiet">{t('No order for the bike shop right now. Due work and problems marked «bike shop» come here by themselves.')}</p>
        {/if}
        {#if pick && !retiredPick}
          <!-- «Werkstatt-Seite» (Noah «2a» 01.01.2027): one order, the sheet and the pick-up check as small links under it, not as two more cards -->
          <LinkRow class="sheets" pills>
            <a class="btn btn-link" href={bikesHash({ tab: 'setup', bike: pick, sheet: 'order', from: 'shop' })}>{t('Order as a sheet')}</a>
            <a class="btn btn-link" href={bikesHash({ tab: 'setup', bike: pick, sheet: 'pickup', from: 'shop' })}>{t('Pick-up check')}</a>
            <a class="btn btn-link" href={bikesHash({ tab: 'setup', bike: pick, sheet: 'warranty', from: 'shop' })} data-service-book-link>{t('Service book')}</a>
          </LinkRow>
        {/if}
      </section>
      <Vorschau bikes={bikes} visits={$visitsQ ?? []} {pick} />
      <!-- Gesamttest 20.10.2026 Design 2: the tip of the day under the first part of the page, not above it -->
      <TipLine page="workshop" name={t('Workshop & receipts')} />

      <section class="ssec" aria-labelledby="visits-h">
        <h2 id="visits-h" class="sh">{t('Visits and receipts')}</h2>
        {#if !visits.length}
          <Empty icon={ReceiptText} text={t('No visit yet. A photo of a receipt in the Inbox becomes one with «File as … Receipt».')} action={{ label: t('To the Inbox'), href: '#/inbox' }} />
        {:else}
          {#if noReceipt.length}
            <p class="rcsum" data-receipts-missing>{t('No receipt photo for {n} of {all} visits.', { n: noReceipt.length, all: visits.length })}<button type="button" class="btn btn-link" onclick={() => (open = noReceipt[0].id)}>{t('Add one')}</button></p>
          {/if}
          <ul class="card srows">
            {#each months as m (m.key)}
              <li class="mon">{monthName(m.key)}</li>
              {#each m.rows as v (v.id)}
                <li>
                  <button type="button" class="lrow" data-visit-id={v.id} onclick={() => (open = v.id)}>
                    {#if v.photos?.[0]}<img class="rc" src={v.photos[0]} alt="" loading="lazy" />{:else}<span class="ic" title={t('no receipt')}><ReceiptText size={20} aria-hidden="true" /></span>{/if}
                    <span class="m"><span class="t">{v.shop || t('Workshop')}</span><span class="s">{dayName(v.date)}{pick ? '' : ` · ${names[v.bikeId] ?? ''}`}{v.km != null ? ` · ${v.km.toLocaleString('de-CH')} km` : ''}{(v.parts ?? []).length ? ` · ${tn(v.parts.length, '{n} job', '{n} jobs')}` : ''}{refundOpenIds.has(v.id) ? ` · ${t('refund open')}` : ''}{twins.has(v.id) ? ` · ${t('looks like a double')}` : ''}</span></span>
                    {#if visitTotal(v) == null}<span class="v miss">{t('amount missing')}</span>{:else}<span class="v num">{chfText(visitTotal(v))}</span>{/if}
                    <ChevronRight class="chev" size={20} aria-hidden="true" />
                  </button>
                </li>
              {/each}
            {/each}
          </ul>
          {#if visitsShown.length < visits.length}
            <button type="button" class="phone-more" onclick={() => (visitsAll = true)} data-visits-more><ChevronDown size={16} aria-hidden="true" />{tn(visits.length - visitsShown.length, 'Show {n} more visit', 'Show {n} more visits')}</button>
          {/if}
        {/if}
      </section>
      <!-- «Werkstatt-Seite» (Noah «3a» 01.01.2027): work on shoes and cleats is no work of the shop, so it stands under the visits, one closed line -->
      <GearWork fold />
      <Shops visits={$visitsQ ?? []} />
    </div>

    <aside class="sside">
      <!-- FE1: on a phone «Log a workshop visit» sits at the bottom, in reach of the thumb -->
      <span class="daumen"><button type="button" class="btn hi addv" onclick={() => (adding = true)}><Plus size={16} aria-hidden="true" />{t('Log a workshop visit')}</button></span>
      <p class="tip"><Lightbulb size={16} aria-hidden="true" />{t('A photo of a receipt in the Inbox becomes a visit with «File as … Receipt».')}</p>
      <!-- «Werkstatt-Seite» (Noah «4c» 01.01.2027): the right column on a computer holds what the visits add up to and the refunds still to come -->
      {#if costs.byBike.length > 0}
        <section class="ssec wide" aria-labelledby="cost-h" data-shop-costs>
          <h2 id="cost-h" class="sh">{t('Costs {year} by bike', { year: costYear })}</h2>
          <ul class="card srows">
            {#each costs.byBike as x (x.bikeId)}
              <li class="crow"><span class="t">{names[x.bikeId] ?? ''}</span><span class="num">{chfText(x.chf)}</span></li>
            {/each}
            {#if costs.byBike.length > 1}<li class="crow tot"><span class="t">{t('Together')}</span><span class="num">{chfText(costs.total)}</span></li>{/if}
          </ul>
        </section>
      {/if}
      {#if refunds.length}
        <section class="ssec wide" aria-labelledby="ref-h" data-shop-refunds>
          <h2 id="ref-h" class="sh">{t('Refunds still to come')}</h2>
          <ul class="card srows">
            {#each refunds as r (r.visit.id)}
              <li>
                <button type="button" class="lrow" onclick={() => (open = r.visit.id)}>
                  <span class="m"><span class="t">{chfText(r.chf)}{r.from ? ` · ${r.from}` : ''}</span><span class="s">{r.visit.shop || t('Workshop')} · {dayName(r.visit.date)}{pick ? '' : ` · ${names[r.visit.bikeId] ?? ''}`}</span></span>
                  <ChevronRight class="chev" size={20} aria-hidden="true" />
                </button>
              </li>
            {/each}
          </ul>
        </section>
      {/if}
    </aside>
  </div>
  <PageMore page="workshop" name={t('Workshop & receipts')} />
</section>
{#if shown}
  <VisitDialog visit={shown} bike={bikes.find((b) => b.id === shown.bikeId)} onclose={() => (open = null)} />
{/if}
{#if shownOrder}
  <OrderDialog order={shownOrder.order} bike={shownOrder.bike} trip={shownOrder.orderTrip} bikeNames={names} onclose={() => (orderOpen = null)} />
{/if}
{#if adding}
  <BikeQuickDialog kind="visit" bikes={activeBikes(bikes)} bikeId={pick && !retiredPick ? pick : null} onclose={() => (adding = false)} />
{/if}

<style>
  .shop {
    min-width: 0;
  }
  .scols,
  .smain,
  .sside {
    min-width: 0;
  }
  @media (min-width: 1000px) {
    .scols {
      display: grid;
      grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
      gap: 24px;
      align-items: start;
    }
  }
  .ssec {
    margin: 0 0 24px;
  }
  .sh {
    margin: 0 2px 10px;
    font: 600 var(--fs-sub) / 1.25 var(--font-body);
  }
  .shead {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 4px 12px;
    margin: 0 2px 10px;
  }
  .shead .sh {
    min-width: 0;
    margin: 0;
  }
  .sh-a {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
    cursor: pointer;
  }
  .sh-a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  :global(.linkrow.sheets) {
    margin-top: 10px;
  }
  .rcsum {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 12px;
    margin: 0 2px 8px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .tip + .ssec {
    margin-top: 20px;
  }
  .crow {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
  }
  .crow.tot {
    font-weight: 600;
  }
  /* the right column cards are for the computer; on a phone the sums stand in the head line and the refunds on their visits */
  @media (max-width: 999px) {
    .wide {
      display: none;
    }
  }
  .srows {
    list-style: none;
    margin: 0;
    padding: 4px 16px;
  }
  .srows > li + li {
    border-top: 1px solid var(--line);
  }
  .srows .lrow {
    width: 100%;
    padding: 8px 0;
  }
  .srows .mon {
    padding: 12px 0 2px;
    color: var(--ink-3);
    font: 600 var(--fs-tiny) / 1.3 var(--font-body);
  }
  .srows .mon + li {
    border-top: 0;
  }
  .addv {
    margin: 0 0 20px;
  }
  .miss {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .quiet {
    margin: 4px 2px 8px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .tip {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 0 2px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .rc {
    flex: none;
    width: 34px;
    height: 44px;
    object-fit: cover;
    border-radius: 4px;
    border: 1px solid var(--line);
  }
  /* «Handy kürzer» (Noah 20.10.2026 «4b»): the older visits after one tap */
  .phone-more {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-height: var(--tap);
    margin: var(--sp-2) 0 0;
    padding: 10px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-body) / 1.3 var(--font-body);
    text-align: left;
    cursor: pointer;
  }
</style>
