<script>
  /**
   * «Touren neu ordnen» (Noah «A» 14.12.2026, `docs/decisions/touren-liste.md`): the three views of what was ridden are one
   * place with a switch on top: Rückblicke (the page Fahrten), Tourenbuch (the diary list) and Tabelle (Vergangene Touren,
   * the table). Every old address stays; the switch only leads from one to the other. current: 'rueckblicke' | 'tourenbuch' | 'tabelle'. extra: an optional snippet drawn in the same row (the period on Fahrten).
   */
  import Seg from '../ui/Seg.svelte';
  import { t } from '../i18n.svelte.js';

  let { current = 'rueckblicke', extra = null } = $props();
  const HREF = { rueckblicke: '#/debrief', tourenbuch: '#/debrief/logbook', tabelle: '#/pack/past' };
  const options = $derived([
    { key: 'rueckblicke', name: t('Debriefs|view') },
    { key: 'tourenbuch', name: t('Tour book') },
    { key: 'tabelle', name: t('Table|view') },
  ]);
  function go(key) {
    if (key !== current && HREF[key]) location.hash = HREF[key];
  }
</script>

<div class="lu" class:with={!!extra} data-list-switch>
  <Seg label={t('View')} value={current} {options} onchange={go} full={!extra} />
  {#if extra}{@render extra()}{/if}
</div>

<style>
  .lu {
    margin: 0 0 var(--sp-3);
  }
  /* with something beside the switch (Fahrten: the period and «More», Impeccable 24.12.2026) all stand in one row that wraps on a narrow phone */
  .lu.with {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }
</style>
