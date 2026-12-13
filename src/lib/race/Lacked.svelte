<script>
  /**
   * «What was missing?» in «After the race» (Noah 12.12.2026 «7»): write down what you missed in this race, each thing
   * with the point of the race planning it belongs to. The next race shows it again at that point of the planning and on
   * its packing list (lacked-lib.js). The entries live in the race (stored.lacked). The free questions per sheet in the
   * Race check stay as they are; this list is the one the planning and the packing list read.
   * `kind="excess"` is the same card for «What was too much?» (Noah 13.12.2026 «a»): what you carried but did not need,
   * kept in stored.excess and shown again the same way.
   */
  import { Lightbulb, Backpack, ChevronRight } from '@lucide/svelte';
  import EditList from './EditList.svelte';
  import { GROUPS, POINTS } from './planung-lib.js';
  import { lackedOf } from './lacked-lib.js';
  import { t } from '../i18n.svelte.js';

  let { ctx, kind = 'lacked' } = $props();
  const more = $derived(kind === 'excess');
  const rows = $derived(lackedOf(ctx.stored, kind));
  let point = $state('');
  const titleOf = (k) => POINTS.find((p) => p.key === k)?.title ?? '';
</script>

{#snippet options()}
  <option value="">{t('Something else')}</option>
  {#each GROUPS as g (g.key)}
    <optgroup label={t(g.title)}>
      {#each POINTS.filter((p) => p.group === g.key) as p (p.key)}<option value={p.key}>{t(p.title)}</option>{/each}
    </optgroup>
  {/each}
{/snippet}

<section class="rc-box lk" aria-labelledby="lk-{kind}-h" {...{ [`data-race-${kind}`]: '' }}>
  <h2 id="lk-{kind}-h" class="rc-h2">
    {#if more}<Backpack size={20} aria-hidden="true" /> {t('What was too much?')}{:else}<Lightbulb size={20} aria-hidden="true" /> {t('What was missing?')}{/if}
  </h2>
  <p class="rc-note">{more ? t('Write down what you carried but did not need. The next race shows it again in the planning and on the packing list.') : t('Write down what you missed in this race. The next race shows it again in the planning and on the packing list.')}</p>
  <label class="rc-lab">{t('It belongs to')}
    <select class="inp" bind:value={point} {...{ [`data-race-${kind}-point`]: '' }}>{@render options()}</select>
  </label>
  <EditList {rows} onchange={(list) => ctx.save({ [kind]: list })} label={more ? t('What was too much?') : t('What was missing?')} addLabel={t('Add')} placeholder={more ? t('e.g. a second rain jacket') : t('e.g. a spare light')} name={more ? t('What was too much?') : t('What was missing?')} testid={kind} blank={{ point }}>
    {#snippet sub(r)}<small>{r.point ? t(titleOf(r.point)) : t('Something else')}</small>{/snippet}
    {#snippet fields(e)}
      <label class="rc-lab">{t('It belongs to')}
        <select class="inp" bind:value={e.point} {...{ [`data-race-${kind}-edit-point`]: '' }}>{@render options()}</select>
      </label>
    {/snippet}
  </EditList>
  {#if !more}<a class="lk-more" href="#/racecheck/{encodeURIComponent(ctx.trip.id)}">{t('More questions after the race: Race check')}<ChevronRight size={16} aria-hidden="true" /></a>{/if}
</section>

<style>
  .lk-more {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
