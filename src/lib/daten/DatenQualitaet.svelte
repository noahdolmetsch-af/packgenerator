<script>
  /**
   * «Datenqualität» (Noah «D3» 10.12.2026): a closed section at the end of Ich › Daten und Backup. Its line says «All clean» or how many
   * things the numbers cannot count well yet; open, each thing has one row with a button to the place where it is fixed. Only reading
   * (qualitaet.js); it reads a moment after the page stands (so the page itself stays as fast as before) and again each time it is opened (after an import or a fix the list is fresh).
   */
  import { ChevronRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { loadWeekData } from '../training/wochenzahlen.js';
  import { GONE_KEY } from '../flowdb.js';
  import { localDay } from '../localday.js';
  import { qualityOf } from './qualitaet.js';
  import { t, tn } from '../i18n.svelte.js';

  let res = $state(null);
  let busy = $state(false);
  async function load() {
    if (busy) return;
    busy = true;
    try {
      const today = localDay();
      const [data, gone] = await Promise.all([loadWeekData(db, today), db.settings.get(GONE_KEY)]);
      res = qualityOf({ ...data, gone: Array.isArray(gone?.value) ? gone.value : [] }, today);
    } finally {
      busy = false;
    }
  }
  // read a moment after the page stands, so the closed line can say whether something waits
  $effect(() => {
    const id = setTimeout(load, 800);
    return () => clearTimeout(id);
  });

  const text = (l) =>
    l.key === 'orphan' ? tn(l.n, '{n} tick of a deleted sport counts as a session without time.', '{n} ticks of deleted sports count as sessions without time.')
    : l.key === 'unclear' ? tn(l.n, 'For {n} session the watch measured far longer than your tick; the tick counts.', 'For {n} sessions the watch measured far longer than your tick; the tick counts.')
    : l.key === 'toolong' ? tn(l.n, '{n} recording of the watch is too long to be real and counts nowhere.', '{n} recordings of the watch are too long to be real and count nowhere.')
    : tn(l.n, '{n} day of the last 4 weeks has no value from the watch.', '{n} days of the last 4 weeks have no value from the watch.');
  const go = (l) => (l.key === 'orphan' ? t('Move or delete') : l.key === 'fitbit' ? t('To Fitbit') : t('To the week'));
</script>

<section class="ich-sec" aria-labelledby="dq-h" data-section="datenqualitaet">
  <details class="dq" data-dq ontoggle={(e) => e.currentTarget.open && load()}>
    <summary>
      <span class="ich-h"><span><h2 id="dq-h">{t('Data quality')}</h2><span class="ich-hs" data-dq-sum>{!res ? t('Checking …') : res.lines.length ? tn(res.lines.length, '{n} thing the numbers cannot count well yet', '{n} things the numbers cannot count well yet') : t('All clean: every number can count what it needs.')}</span></span></span>
      <ChevronRight class="cv" size={20} aria-hidden="true" />
    </summary>
    {#if res}
      {#if res.lines.length}
        <ul>
          {#each res.lines as l (l.key)}
            <li data-dq-line={l.key}><span>{text(l)}</span><a class="btn sm" href={l.href}>{go(l)}</a></li>
          {/each}
        </ul>
      {/if}
      <p class="cap">{t('Looks at the last {n} weeks and all ticks. Only reading: nothing here is changed.', { n: res.weeks })}</p>
    {/if}
  </details>
</section>

<style>
  .dq summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    cursor: pointer;
    list-style: none;
  }
  .dq summary::-webkit-details-marker {
    display: none;
  }
  .dq[open] :global(.cv) {
    transform: rotate(90deg);
  }
  .dq h2 {
    margin: 0;
  }
  .dq .ich-hs {
    display: block;
  }
  ul {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
    min-height: var(--row-m);
    border-top: 1px solid var(--line);
    padding: 6px 0;
  }
  li span {
    flex: 1 1 14rem;
    min-width: 0;
  }
  .cap {
    margin: 8px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
