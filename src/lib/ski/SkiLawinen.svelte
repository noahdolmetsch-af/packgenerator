<script>
  /**
   * The avalanche cards of «Tour planen» (Noah 18.12.2026 «1a 2a 3a 4a 5a», brochure «Achtung Lawinen 2026»): `part="problems"` = the five avalanche
   * problems as chips with a short tip (trip.ski.plan.problems), `part="pre"` = «Before the tour», six points to tick (trip.ski.plan.pre).
   * Only notes of the person: the app does not rate a slope or a day, the bulletin and the person decide (lib/skivorschlaege/lawinen.js).
   * Props: trip, plan (trip.ski.plan), part.
   */
  import { Check, ExternalLink } from '@lucide/svelte';
  import { setPlan } from './skidb.js';
  import { PROBLEMS, PRE_CHECKS, SOURCE, toggleId, preCount, problemsOf } from '../skivorschlaege/lawinen.js';
  import { lawinenLinks } from '../skivorschlaege/lawinenlinks.js';
  import { t, locale } from '../i18n.svelte.js';

  let { trip, plan = {}, part = 'problems' } = $props();
  const picked = $derived(problemsOf(plan));
  const count = $derived(preCount(plan));
  const bulletin = $derived(lawinenLinks(locale()).find((l) => l.key === 'bulletin'));
  const flip = (field, id, all) => setPlan(trip.id, { [field]: toggleId(plan[field], id, all) });
</script>

{#if part === 'problems'}
  <section class="surf sk-pad box" aria-labelledby="pr-h" data-plan="problems">
    <h2 id="pr-h" class="sk-title">{t('Avalanche problems')}</h2>
    <p class="sk-quiet">{t('Tap what the bulletin names for the day. Only a note for you: the app does not judge.')}</p>
    <div class="sk-chips" role="group" aria-labelledby="pr-h">
      {#each PROBLEMS as p (p.id)}
        <button type="button" class="sk-chip" aria-pressed={(plan.problems ?? []).includes(p.id)} onclick={() => flip('problems', p.id, PROBLEMS)} data-problem={p.id}>{t(p.name)}</button>
      {/each}
    </div>
    {#if picked.length}
      <ul class="tips" data-problem-tips>
        {#each picked as p (p.id)}<li><b>{t(p.name)}:</b> {t(p.tip)}</li>{/each}
      </ul>
    {/if}
    <p class="fine">{t(SOURCE)}</p>
  </section>
{:else}
  <section class="surf sk-pad box" aria-labelledby="pre-h" data-plan="pre">
    <h2 id="pre-h" class="sk-title">{t('Before the tour')}</h2>
    <p class="sk-quiet">{t('Six points to tick off at home. Only for you, nothing is checked.')}</p>
    <ul class="pre">
      {#each PRE_CHECKS as c (c.id)}
        {@const on = (plan.pre ?? []).includes(c.id)}
        <li data-pre={c.id}>
          <button type="button" class="sk-tick" role="checkbox" aria-checked={on} onclick={() => flip('pre', c.id, PRE_CHECKS)}>
            <span class="sk-box" aria-hidden="true">{#if on}<Check size={16} strokeWidth={2.5} />{/if}</span>
            <span class="sk-tt"><b>{t(c.name)}</b></span>
          </button>
        </li>
      {/each}
    </ul>
    <p class="fine num" data-pre-count>{t('{done} of {total} ticked', { done: count.done, total: count.total })}</p>
    {#if bulletin}<a class="ext" href={bulletin.url} target="_blank" rel="noopener noreferrer">{t('Avalanche bulletin at White Risk')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
  </section>
{/if}

<style>
  .box { display: flex; flex-direction: column; gap: 12px; }
  .tips { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-size: var(--fs-small); }
  .pre { list-style: none; margin: 0; padding: 0; }
  .fine { margin: 0; color: var(--ink-3); font-size: var(--fs-small); }
  .ext { display: inline-flex; align-items: center; gap: 6px; min-height: var(--tap); color: var(--accent); align-self: flex-start; }
</style>
