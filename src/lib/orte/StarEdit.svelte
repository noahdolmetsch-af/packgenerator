<script>
  /**
   * The kind of star and one line of note of a starred place (Noah 13.12.2026 «1a 2a 3a 4a 5a», ideas 1 and 3): «Must», «When I am too tired», «Maybe», and a note that
   * stands under the waypoint on the bike computer, next to the phone. Shows nothing for a place without a star.
   */
  import { t } from '../i18n.svelte.js';
  import { NOTE_MAX, TIERS, TIER_MARK, starOf, patchStar } from './sterne.js';
  import { updateStars } from './starstore.js';

  let { place, value = null } = $props();
  const star = $derived(starOf(value, place));
  const NAME = { must: 'Must|stern', tired: 'When I am too tired|stern', maybe: 'Maybe|stern' };
  const save = (patch) => updateStars((cur) => patchStar(cur, place, patch));
</script>

{#if star}
  <div class="ose" data-star-edit={place.id}>
    <div class="tiers" role="group" aria-label={t('Kind of star|stern')}>
      {#each TIERS as k (k)}
        <button type="button" class="chip" class:on={star.tier === k} aria-pressed={star.tier === k} data-star-tier={k} onclick={() => save({ tier: k })}>{t(NAME[k])}<small aria-hidden="true">{TIER_MARK[k]}</small></button>
      {/each}
    </div>
    <input class="note" type="text" maxlength={NOTE_MAX} value={star.note} placeholder={t('Your note for the device, e.g. kitchen until 9 pm|stern')} aria-label={t('Your note about {name}|stern', { name: place.name || '' })} data-star-note onchange={(e) => save({ note: e.currentTarget.value })} />
  </div>
{/if}

<style>
  .ose { display: grid; gap: 4px; min-width: 0; margin-top: 6px; padding: 4px 0; }
  .tiers { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 var(--sp-2); border: 1px solid var(--line-strong); border-radius: var(--r-pill); background: var(--card); color: var(--ink); font: inherit; font-size: var(--fs-small); font-weight: 600; cursor: pointer; }
  .chip small { color: var(--ink-2); font-weight: 700; }
  .chip.on { background: var(--accent-soft); color: var(--accent-ink); border-color: var(--accent); }
  .note { min-height: var(--tap); padding: 0 var(--sp-2); border: 1px solid var(--line-strong); border-radius: var(--r-2, 12px); background: var(--card); color: var(--ink); font: inherit; min-width: 0; width: 100%; box-sizing: border-box; }
</style>
