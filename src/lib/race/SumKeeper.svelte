<script>
  /**
   * «Die Planungszahl stimmt überall» (Noah «alle befunde» 29.12.2026, Impeccable-Test Rennen, F1): puts the race in the
   * background (RaceDetail without a page, `headless`) so its planning count is fresh where a race row names it (race list,
   * Touren). Loads when the page is quiet; draws nothing. One race: the next one.
   */
  let { id = '' } = $props();
  let Detail = $state(null);
  $effect(() => {
    if (!id) return;
    let off = false;
    const go = () => import('./RaceDetail.svelte').then((m) => !off && (Detail = m.default)).catch(() => {});
    const timer = typeof requestIdleCallback === 'function' ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 800);
    return () => {
      off = true;
      if (typeof cancelIdleCallback === 'function' && typeof requestIdleCallback === 'function') cancelIdleCallback(timer);
      else clearTimeout(timer);
    };
  });
</script>

{#if Detail && id}{#key id}<Detail {id} headless />{/key}{/if}
