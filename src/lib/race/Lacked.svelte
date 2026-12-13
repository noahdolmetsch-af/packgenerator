<script>
  /**
   * «What was missing?» in «After the race» (Noah 12.12.2026 «7»): write down what you missed in this race, each thing
   * with the point of the race planning it belongs to. The next race shows it again at that point of the planning and on
   * its packing list (lacked-lib.js). The entries live in the race (stored.lacked). The free questions per sheet in the
   * Race check stay as they are; this list is the one the planning and the packing list read.
   */
  import { Lightbulb, ChevronRight } from '@lucide/svelte';
  import EditList from './EditList.svelte';
  import { GROUPS, POINTS } from './planung-lib.js';
  import { lackedOf } from './lacked-lib.js';
  import { t } from '../i18n.svelte.js';

  let { ctx } = $props();
  const rows = $derived(lackedOf(ctx.stored));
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

<section class="rc-box lk" aria-labelledby="lk-h" data-race-lacked>
  <h2 id="lk-h" class="rc-h2"><Lightbulb size={20} aria-hidden="true" /> {t('What was missing?')}</h2>
  <p class="rc-note">{t('Write down what you missed in this race. The next race shows it again in the planning and on the packing list.')}</p>
  <label class="rc-lab">{t('It belongs to')}
    <select class="inp" bind:value={point} data-race-lacked-point>{@render options()}</select>
  </label>
  <EditList {rows} onchange={(list) => ctx.save({ lacked: list })} label={t('What was missing?')} addLabel={t('Add')} placeholder={t('e.g. a spare light')} name={t('What was missing?')} testid="lacked" blank={{ point }}>
    {#snippet sub(r)}<small>{r.point ? t(titleOf(r.point)) : t('Something else')}</small>{/snippet}
    {#snippet fields(e)}
      <label class="rc-lab">{t('It belongs to')}
        <select class="inp" bind:value={e.point} data-race-lacked-edit-point>{@render options()}</select>
      </label>
    {/snippet}
  </EditList>
  <a class="lk-more" href="#/racecheck/{encodeURIComponent(ctx.trip.id)}">{t('More questions after the race: Race check')}<ChevronRight size={16} aria-hidden="true" /></a>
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
