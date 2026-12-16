<script>
  /**
   * «Touren neu ordnen» (Noah «A» 14.12.2026, `docs/decisions/touren-liste.md`): the three views of what was ridden are one
   * place with a switch on top: Rückblicke (the page Fahrten), Tourenbuch (the diary list) and Tabelle (Vergangene Touren,
   * the table). Every old address stays; the switch only leads from one to the other. current: 'rueckblicke' | 'tourenbuch' | 'tabelle'.
   */
  import Seg from '../ui/Seg.svelte';
  import { t } from '../i18n.svelte.js';

  let { current = 'rueckblicke' } = $props();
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

<div class="lu" data-list-switch>
  <Seg label={t('View')} value={current} {options} onchange={go} />
</div>

<style>
  .lu {
    margin: 0 0 var(--sp-3);
  }
</style>
