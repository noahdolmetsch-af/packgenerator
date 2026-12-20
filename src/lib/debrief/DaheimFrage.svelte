<script>
  /**
   * «Darf das daheim bleiben?» (Noah «2a 3a 4a 5a» 19.12.2026): in the debrief, under the tiles, one row per item
   * that was along 3 times in a row and never used (daheim.js homeAsks). Three answers: «Bleibt daheim», the second
   * one («Unter n °C» for clothing, «Nur über Nacht» for an item in Standard) and «Bleibt dabei» (asks again after
   * 3 more trips). An answer is written at once and the row turns into what changed, with «Rückgängig».
   * Once every row is answered the head says «Leichter geworden»; the last line sums up what stays at home and
   * leads to Material › «Bleibt daheim».
   */
  import { db } from '../db.js';
  import { t, tn, nameOf } from '../i18n.svelte.js';
  import { formatWeight } from '../gear.js';
  import { catIcon, catColor } from '../gear/caticon.js';
  import { answerFields, beforeFields, homeTotal } from '../daheim.js';

  let { asks = [], trip, items = [], coldC = 10 } = $props();

  // The rows stay in place once answered (the item then leaves homeAsks): the ids in the order they came, and the answers.
  let order = $state([]);
  let done = $state({});
  $effect(() => {
    const fresh = asks.map((a) => a.item.id).filter((id) => !order.includes(id));
    if (fresh.length) order = [...order, ...fresh];
  });
  const askOf = $derived(Object.fromEntries(asks.map((a) => [a.item.id, a])));
  const byId = $derived(Object.fromEntries(items.map((i) => [i.id, i])));
  const rows = $derived(order.map((id) => (done[id] ? { id, done: done[id] } : askOf[id] ? { id, ask: askOf[id] } : null)).filter(Boolean));
  const open = $derived(rows.filter((r) => r.ask).length);
  const total = $derived(homeTotal(items));
  let busy = $state(false);

  async function answer(a, kind) {
    if (busy) return;
    busy = true;
    try {
      const item = byId[a.item.id] ?? a.item;
      const fields = answerFields(item, kind, { coldC, day: trip?.startDate ?? '' });
      const before = beforeFields(item, fields);
      await db.items.update(item.id, { ...fields, updatedAt: new Date().toISOString() });
      done[item.id] = { kind, before, item: $state.snapshot(item) };
    } finally {
      busy = false;
    }
  }
  async function undo(id) {
    const x = done[id];
    if (!x || busy) return;
    busy = true;
    try {
      // the answers live in $state (a proxy); the database gets a plain copy
      await db.items.update(id, { ...$state.snapshot(x.before), updatedAt: new Date().toISOString() });
      delete done[id];
    } finally {
      busy = false;
    }
  }
  const SECOND = { cold: 'Below {n} °C|home', night: 'Only overnight|home' };
  const RESULT = {
    home: ['{name} stays at home', 'No longer in «Standard». It comes along only when you add it to a trip.'],
    cold: ['{name} only below {n} °C', 'In warmer weather it stays at home; when it gets colder, the layers add it.'],
    night: ['{name} only overnight', 'No longer in «Standard». It comes along when you stay the night (bivouac or hotel/hut).'],
    keep: ['{name} stays along', 'Nothing changes. The app asks again after 3 more trips without use.'],
  };
  const why = (a) => tn(a.n, 'Along {n} time in a row and never used: {trips}.', 'Along {n} times in a row and never used: {trips}.', { trips: a.titles.join(', ') });
  const grams = (item) => (item?.weightG == null ? '' : ` · ${formatWeight(item.weightG * (item.qty || 1))}`);
</script>

{#if rows.length}
  <section class="home-ask" aria-labelledby="home-ask-h" data-home-ask>
    <h3 id="home-ask-h">{open ? t('May this stay at home?') : t('Lighter now')}</h3>
    {#if open}<p class="sub">{t('Along on 3 trips in a row and never used. You decide; nothing changes without a tap.')}</p>{/if}
    <ul>
      {#each rows as r (r.id)}
        {@const item = r.done ? r.done.item : r.ask.item}
        {@const Icon = catIcon(item.category)}
        <li data-home-row={r.id}>
          <span class="pic" style:--cat={catColor(item.category)}>{#if item.photo}<img src={item.photo} alt="" decoding="async" />{:else}<Icon size={24} aria-hidden="true" />{/if}</span>
          <div class="body">
            {#if r.ask}
              <p class="nm"><b>{nameOf(item)}</b><span class="g">{grams(item)}</span></p>
              <p class="why">{why(r.ask)}</p>
              <div class="acts">
                <button type="button" class="btn hi" disabled={busy} onclick={() => answer(r.ask, 'home')} data-home-answer="home">{t('Stays at home|answer')}</button>
                {#if r.ask.second}<button type="button" class="btn" disabled={busy} onclick={() => answer(r.ask, r.ask.second)} data-home-answer={r.ask.second}>{t(SECOND[r.ask.second], { n: coldC })}</button>{/if}
                <button type="button" class="tp-link" disabled={busy} onclick={() => answer(r.ask, 'keep')} data-home-answer="keep">{t('Stays along|answer')}</button>
              </div>
            {:else}
              <p class="nm"><b>{t(RESULT[r.done.kind][0], { name: nameOf(item), n: coldC })}</b></p>
              <p class="why">{t(RESULT[r.done.kind][1])}</p>
              <button type="button" class="tp-link" disabled={busy} onclick={() => undo(r.id)} data-home-undo>{t('Undo')}</button>
            {/if}
          </div>
        </li>
      {/each}
    </ul>
    {#if total.n}
      <p class="sum" data-home-total>{tn(total.n, 'Stays at home now: {n} item', 'Stays at home now: {n} items')}{#if total.g}{', '}<b>{formatWeight(total.g)}</b>{/if}. <a href="#/gear?view=home">{t('All in Gear › «Stays at home»')}</a></p>
    {/if}
  </section>
{/if}

<style>
  .home-ask {
    margin: 14px 0 0;
    padding: 12px 14px;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper-2);
  }
  h3 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .sub,
  .why,
  .sum {
    margin: 2px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  ul {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
  }
  li {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 10px 0;
    border-top: 1px solid var(--line);
  }
  .pic {
    flex: none;
    display: grid;
    place-items: center;
    width: 52px;
    height: 52px;
    overflow: hidden;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: color-mix(in srgb, var(--cat) 14%, var(--paper));
    color: var(--cat);
  }
  .pic img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .body {
    flex: 1 1 auto;
    min-width: 0;
  }
  .nm {
    margin: 0;
    overflow-wrap: break-word;
  }
  .g {
    white-space: nowrap;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
  }
  .sum {
    margin-top: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
    color: var(--ink-2);
  }
  .sum b {
    color: var(--ink);
  }
</style>
