<script>
  /**
   * «Uhr-Aufzeichnung zu lang» (Noah 30.11.2026 «1a», Thread «Abhaken auf einen Blick verbessern»): a recording of the watch longer than
   * 8 hours (a Laufband from 08:32 to 06:29 the next morning) is no workout and counts nowhere (dieselbe.js tooLong). This quiet card
   * names it and asks how long it really was; the minutes are kept in training.healthfeel (healthfeel.js withFix) and the recording then counts
   * with them, everywhere. «Rückgängig» takes the minutes back. Without such a recording the card is not there. Only a few are shown at once.
   */
  import { longRecordings, withFix, HEALTH_FEEL_KEY } from './healthfeel.js';
  import { db } from '../db.js';
  import { hoursMin } from '../charts/exact.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { t, tn, locale } from '../i18n.svelte.js';

  /** rows: healthDays with workouts; value: the setting training.healthfeel; from, to: only recordings of these days (the week shown), without them all (Impeccable Auswerten 01.01.2027, F13) */
  let { rows = [], value = null, from = null, to = null } = $props();
  const SHOWN = 3;
  const list = $derived(longRecordings(rows, value).filter((r) => (!from || r.date >= from) && (!to || r.date <= to)));
  const shown = $derived(list.slice(0, SHOWN));
  let typed = $state({});
  const dayTxt = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', day: 'numeric', month: 'short' });
  async function keep(r) {
    const n = Math.round(Number(typed[r.key]));
    if (!(n > 0 && n <= 1440)) return;
    const before = value;
    await db.settings.put({ key: HEALTH_FEEL_KEY, value: withFix(before, r.key, n) });
    offerDone(t('Counts with {t} now.', { t: hoursMin(n) }), () => db.settings.put({ key: HEALTH_FEEL_KEY, value: before }));
  }
  async function back(r) {
    const before = value;
    await db.settings.put({ key: HEALTH_FEEL_KEY, value: withFix(before, r.key, null) });
    offerDone(t('Counts no more.'), () => db.settings.put({ key: HEALTH_FEEL_KEY, value: before }));
  }
</script>

{#if list.length}
  <section class="card ul" aria-labelledby="ul-h" data-uhr-lang>
    <h2 id="ul-h" class="h2">{tn(list.length, 'A recording of the watch is too long to be real', '{n} recordings of the watch are too long to be real')}</h2>
    <p class="det">{t('A workout of more than 8 hours is left out of all numbers until you say how long it really was.')}</p>
    <ul class="rows">
      {#each shown as r (r.key)}
        <li data-ul-row>
          <span class="nm"><b>{r.name || t('Workout')}</b> · {dayTxt(r.date)} · {t('the watch says {t}', { t: hoursMin(r.min) })}</span>
          {#if r.fix}
            <span class="ok">{t('Counts with {t}', { t: hoursMin(r.fix) })}</span>
            <button type="button" class="btn sm" onclick={() => back(r)} data-ul-back>{t('Undo')}</button>
          {:else}
            <label class="in"><span class="sr">{t('How long was it really, in minutes?')}</span>
              <input class="inp ulinp" type="number" inputmode="numeric" min="1" max="1440" placeholder={t('Minutes')} bind:value={typed[r.key]} data-ul-min />
            </label>
            <button type="button" class="btn sm hi" disabled={!(Number(typed[r.key]) > 0)} onclick={() => keep(r)} data-ul-keep>{t('Count it')}</button>
          {/if}
        </li>
      {/each}
    </ul>
    {#if list.length > SHOWN}<p class="det">{tn(list.length - SHOWN, '+{n} more', '+{n} more')}</p>{/if}
  </section>
{/if}

<style>
  .ul {
    padding: var(--sp-4);
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    min-width: 0;
  }
  .h2 {
    margin: 0;
    font: 600 var(--fs-h3, 1.1rem) / 1.25 var(--font-body);
    color: var(--ink);
  }
  .det {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .rows {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .rows li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    padding: 10px 12px;
    border-radius: 12px;
    background: var(--paper-2);
  }
  .nm {
    flex: 1 1 14rem;
    min-width: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ok {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .in {
    display: inline-flex;
  }
  .ulinp {
    width: 6.5rem;
    min-height: var(--tap);
  }
</style>
