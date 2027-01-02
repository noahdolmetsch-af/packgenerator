<script>
  /**
   * «Strom-Bilanz» (Noah «1-5a» 01.01.2027, Idee B, `docs/decisions/strom-bilanz.md`), the closed line in Packen under «Enough for the tour?»:
   * do lights, bike computer and phone last from the power bank. Closed it says it in one line; open it shows the table (mAh) and how
   * the app counted. Only when it does not last the line is orange, stands open and offers two ways out. No reminder.
   * Before (Noah 19.10.2026 «2a»): one open line «Power: take …». The whole calculation: Material › Strom (#/gear/power?trip=ID), the rule: src/lib/power.js.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { t, tn, nameOf } from '../i18n.svelte.js';
  import { tripFacts } from '../situation.js';
  import { tripDevices } from '../power.js';
  import { lightTip } from '../toursky.js';
  import { homeOf } from '../dayride.js';
  import { bilanz, stromInputs, DRAIN_KEY } from './bilanz.js';
  import { planSocket, addOwn } from './bilanz-aktionen.js';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { Zap, TriangleAlert } from '@lucide/svelte';

  let { trip, items = [] } = $props();
  // the line looks up its own dark hours and the phone's use, so every place that shows it says the same (same place as «Enough for the tour?»)
  const drainQ = liveQuery(() => db.settings.get(DRAIN_KEY));
  const homeQ = liveQuery(() => db.settings.get('homePlace'));
  const light = $derived(trip ? lightTip(trip, items, trip.route?.start ?? trip.place ?? homeOf($homeQ?.value) ?? null) : null);
  const inputs = $derived(stromInputs(trip, tripFacts(trip), light, $drainQ?.value ?? null));
  const onTrip = $derived(new Set((trip?.entries ?? []).map((e) => e.itemId)));
  const b = $derived(bilanz(tripDevices(trip, items), items, inputs, onTrip));
  const num = (n) => n.toLocaleString('de-CH');
  const mah = (n) => t('{n} mAh', { n: num(n) });
  const href = $derived(`#/gear/power?trip=${encodeURIComponent(trip.id)}`);
  const head = $derived(
    !b ? '' : b.stretch === b.days ? tn(b.stretch, 'Power for {n} day', 'Power for {n} days') : tn(b.stretch, 'Power for {n} day between sockets', 'Power for {n} days between sockets'),
  );
  const tail = $derived.by(() => {
    if (!b) return '';
    if (b.level === 'short') return b.bankMah === 0 ? t('no power bank on the list') : t('about {mah} missing', { mah: mah(b.missingMah) });
    if (b.budget.needWh <= 0) return t('enough, no power bank needed');
    if (b.level === 'tight') return t('enough, but hardly any spare');
    return b.phones == null ? t('enough') : tn(b.phones, 'enough, spare about {n} phone charge', 'enough, spare about {n} phone charges');
  });
  const note = (r) => {
    const h = r.hours < 24 ? t('{n} h a day', { n: r.hours }) : '';
    return [r.key === 'phone' && r.measured ? t('{p} % an hour, from your rides', { p: inputs.phonePerH }) : r.guessed ? t('estimated') : '', h].filter(Boolean).join(' · ');
  };
</script>

{#if b}
  <details class="pwl" class:short={b.level === 'short'} open={b.level === 'short'} data-power-line data-power-level={b.level}>
    <KlappZeile>
      {#if b.level === 'short'}<TriangleAlert size={16} aria-hidden="true" />{:else}<Zap size={16} aria-hidden="true" />{/if}
      <b>{head}:</b> <span class="tail">{tail}</span>
    </KlappZeile>
    <div class="body">
      <table>
        <caption>{t('All values in mAh')}</caption>
        <thead>
          <tr><th scope="col">{t('Device')}</th><th scope="col">{t('Needs')}</th><th scope="col">{t('Own battery')}</th><th scope="col">{t('From the power bank')}</th></tr>
        </thead>
        <tbody>
          {#each b.rows as r (r.item.id)}
            <tr>
              <th scope="row">{nameOf(r.item)}{r.qty > 1 ? ` × ${r.qty}` : ''}<small>{note(r)}</small></th>
              <td>{num(r.need)}</td>
              <td>{num(r.own)}</td>
              <td>{num(r.bank)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
      {#if b.budget.needWh <= 0}
        <p>{t('The devices last on their own batteries.')}</p>
      {:else if b.level === 'short' && b.bankMah === 0}
        <p>{t('There is no power bank on your packing list. The devices need {need} from it.', { need: mah(b.needMah) })}</p>
      {:else if b.level === 'short'}
        <p>{t('Your power banks give about {have}. The devices need {need} from them.', { have: mah(b.bankMah), need: mah(b.needMah) })}</p>
      {:else}
        <p>{t('{names} gives about {have}. The devices need {need} from it. Spare: about {rest}.', { names: b.budget.banks.pick.map((i) => nameOf(i)).join(' + '), have: mah(b.bankMah), need: mah(b.needMah), rest: mah(b.reserveMah) })}</p>
      {/if}
      {#if b.fix}
        <ul class="fix" data-power-fix>
          {#if b.fix.own}
            <li>{t('Take {names} along: then it is enough.', { names: b.fix.own.map((i) => nameOf(i)).join(' + ') })} <button type="button" class="btn" onclick={() => addOwn(trip, b.fix.own)}>{t('Put on the packing list')}</button></li>
          {/if}
          {#if b.fix.socket}
            <li>{t('Plan a socket for one night: then it is enough.')} <button type="button" class="btn" onclick={() => planSocket(trip, b.fix.socket.socketNights)}>{t('Plan a socket')}</button></li>
          {/if}
          {#if b.fix.bank}
            <li>{b.fix.bank.count > 1 ? t('Take {n} small power banks of {mah} along.', { n: b.fix.bank.count, mah: mah(b.fix.bank.mah) }) : t('Take a small power bank of {mah} along ({g} g).', { mah: mah(b.fix.bank.mah), g: b.fix.bank.grams })}</li>
          {/if}
        </ul>
      {/if}
      <p class="how">{t('How the app counts: the runtime from your device, the dark from place and date, the phone from the arrival reports of your rides. Every number can be changed.')} <a href={href}>{t('Power budget ›')}</a></p>
    </div>
  </details>
{/if}

<style>
  .pwl {
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .pwl :global(summary b) {
    font-weight: 600;
    color: var(--ink);
  }
  .pwl.short :global(summary),
  .pwl.short :global(summary b) {
    color: var(--warn);
  }
  .body {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-1) 0 var(--sp-2);
  }
  .body p,
  .body ul {
    margin: 0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
  }
  /* Impeccable Packen (Noah 02.01.2027): on a 320 px phone the four columns made the table 8 px too wide; fixed columns, the headers may break */
  @media (max-width: 400px) {
    table {
      table-layout: fixed;
    }
    table thead th:first-child {
      width: 34%;
    }
    table thead th {
      overflow-wrap: break-word;
      font-size: var(--fs-tiny);
    }
  }
  caption {
    padding-bottom: 4px;
    text-align: start;
    color: var(--ink-2);
  }
  th,
  td {
    padding: 6px 6px 6px 0;
    text-align: start;
    vertical-align: top;
    font-weight: 400;
    border-bottom: 1px solid var(--line);
  }
  thead th {
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ink-2);
  }
  tbody th {
    color: var(--ink);
    overflow-wrap: break-word;
  }
  tbody th small {
    display: block;
    color: var(--ink-2);
  }
  td {
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .fix {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-2);
    list-style: none;
    border: 1px solid var(--warn);
    border-radius: var(--radius);
  }
  .fix li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
  }
  .how {
    color: var(--ink-2);
  }
</style>
