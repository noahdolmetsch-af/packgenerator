<script>
  /**
   * «Nicht gefahren» (Noah «1a 2a 3a 4a» 29.12.2026, docs/decisions/nicht-gefahren-auswertung.md): one calm, closed line at the end of
   * Auswerten › Verlauf: «3 tours not ridden» for the shown period, with the reason that came up most often once there are three answers.
   * A tap opens the list: day, tour (opens its calm page) and the reason. A tour without a reason has the small button «Why not?»;
   * the answer is never required, can be changed with a second tap and always has Undo. Nothing is shown while no tour was cancelled.
   * The counting rule is in nichtgefahren.js (the one place). Only describes, never a cause.
   * days: how far back the period reaches; spanName: its words («3 months»), shown as «Period: 3 months» so the line says what it counts.
   */
  import { liveQuery } from 'dexie';
  import { Check } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, locale } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { reasonsOffered, reasonName } from '../gruende.js';
  import { tripPageHref } from '../analyse/tourliste.js';
  import { notRiddenOf } from './nichtgefahren.js';
  import { setReason } from './nichtgefahren-grund.js';

  let { days = 91, spanName = '' } = $props();

  const today = localDay();
  const q = liveQuery(() => db.trips.toArray());
  const trips = $derived($q ?? []);
  const res = $derived(notRiddenOf(trips, today, days));
  const byId = $derived(new Map(trips.map((x) => [x.id, x])));
  const dayTxt = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const topText = $derived(res.top ? res.top.map((id) => reasonName(id, t)).join(` ${t('and')} `) : '');

  /** The row whose reasons are shown (one at a time). */
  let openId = $state(null);

  async function pick(row, reason) {
    await setReason(byId.get(row.id), reason, row.reason === reason);
    openId = null;
  }
</script>

{#if res.n > 0}
  <section class="card blk" aria-label={t('Not ridden')} data-nicht-gefahren>
    <details data-ng-fold>
      <KlappZeile>
        <b data-ng-count>{tn(res.n, '{n} tour not ridden', '{n} tours not ridden')}</b>
        <span class="sub">{#if spanName}<span class="nw">{t('Period: {span}', { span: spanName })}</span>{/if}{#if spanName && res.top}{' · '}{/if}{#if res.top}<span data-ng-top>{t('Most often: {reason} ({a} of {b} answers)', { reason: topText, a: res.topCount, b: res.answered })}</span>{/if}</span>
      </KlappZeile>
      <ul class="rows">
        {#each res.rows as r (r.id)}
          <li data-ng-row={r.id}>
            <span class="who"><small class="num">{dayTxt(r.day)}</small><a href={tripPageHref(r.id)}>{r.title || t('Trip')}</a></span>
            <button type="button" class="btn btn-link why" class:set={!!r.reason} aria-expanded={openId === r.id} onclick={() => (openId = openId === r.id ? null : r.id)} data-ng-why={r.id}>
              {r.reason ? reasonName(r.reason, t) : t('Why not?')}
            </button>
            {#if openId === r.id}
              <div class="chips" role="group" aria-label={t('Why are you not riding?')}>
                {#each reasonsOffered(r.reason) as o (o.id)}
                  <button type="button" class="chip" aria-pressed={r.reason === o.id} onclick={() => pick(r, o.id)} data-ng-pick={o.id}>
                    {#if r.reason === o.id}<Check size={14} aria-hidden="true" />{/if}{reasonName(o.id, t)}
                  </button>
                {/each}
              </div>
            {/if}
          </li>
        {/each}
      </ul>
      <p class="det">{t('Counts tours you planned and then marked «Not riding». Only what you noted is counted as a reason.')}</p>
    </details>
  </section>
{/if}

<style>
  .blk {
    padding: var(--sp-4);
  }
  b {
    font-weight: 600;
  }
  .sub {
    display: block;
    margin-top: 2px;
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 400;
  }
  .nw {
    white-space: nowrap; /* «Zeitraum: 3 Monate» wraps as a whole, never between the number and the unit */
  }
  .rows {
    list-style: none;
    margin: var(--sp-2) 0 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
  }
  .rows li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 4px var(--sp-3);
    min-width: 0;
  }
  .who {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px var(--sp-2);
    min-width: 0;
    overflow-wrap: break-word;
  }
  .who small {
    color: var(--ink-3);
    white-space: nowrap;
  }
  .why {
    min-height: var(--tap);
    justify-self: end;
  }
  .why.set {
    color: var(--ink);
    font-weight: 500;
  }
  .chips {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 8px 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--hi);
    border-color: var(--hi);
    color: var(--hi-ink);
  }
  .det {
    margin: var(--sp-3) 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
</style>
