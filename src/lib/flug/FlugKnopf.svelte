<script>
  /**
   * The button «Flight» (Noah 21.12.2026 «1b 2a 3c 4a»): opens the 3D flight over a tour (FlugFenster.svelte, which loads only on the tap, with maplibre).
   * Shown only with a line of at least two points. Props: line ([[lat, lon], …]), name, ski (bool), class (own class).
   */
  import { Plane } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';

  let { line = [], name = '', ski = false, cls = 'btn btn-link' } = $props();
  let open = $state(false);
  const usable = $derived(Array.isArray(line) && line.length > 1);
</script>

{#if usable}
  <button type="button" class={cls} onclick={() => (open = true)} data-flug-open><Plane size={16} aria-hidden="true" />{t('Fly over the route')}</button>
  {#if open}{#await import('./FlugFenster.svelte') then m}<m.default {line} {name} {ski} onclose={() => (open = false)} />{:catch}{/await}{/if}
{/if}
