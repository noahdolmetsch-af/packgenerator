<script>
  // Heute in Bausteine (Noah 29.11.2026 «a»): the end of Heute is one quiet block: stops nearby, all areas, the tour, «Arrange Today» and the online line.
  // «Heute frei anordnen» (Noah 14.12.2026 «1-5a»): the button opens the window «Arrange Today» (HeuteListe.svelte); the old customise mode with its name field,
  // switches and «Areas of Today» is gone, its parts live in that window.
  import { LayoutGrid, Footprints, ArrowUpDown } from '@lucide/svelte';
  import { t } from '../../i18n.svelte.js';
  import { startStaerken } from '../../tour/run.js';
  import { heute } from './kontext.js';

  const h = heute();

  let online = $state(navigator.onLine);
  $effect(() => {
    const update = () => (online = navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  });
</script>

<div class="custom">
  <!-- «Neuer Schwung» (Noah 26.10.2026 «3a», then «diesen bereich zusammen nehmen»): the end of Heute is one quiet
       block: stops nearby, all areas, «Arrange Today» and the online line. A long press on a tile opens the same window.
       «Diese Seite anpassen» is not on Heute (App.svelte): the window «Arrange Today» does that here. -->
  <footer class="endbar" data-home-end>
    {#await import('../../stops/HeuteStopps.svelte') then m}<m.default today={h.today} top={false} />{:catch}{/await}
    <div class="lkrow">
      <a class="lkb" href="#/me/karte" data-all-areas><LayoutGrid size={16} aria-hidden="true" />{t('All areas|home')}</a>
      <button type="button" class="lkb" data-tour-end onclick={startStaerken}><Footprints size={16} aria-hidden="true" />{t('Tour of the strengths')}</button>
      <button type="button" class="lkb" data-heute-ordnen data-intro="custom" onclick={h.openArrange}><ArrowUpDown size={16} aria-hidden="true" />{t('Arrange Today')}</button>
    </div>
    <p class="ver"><span class="odot" class:off={!online}></span>{online ? t('Online') : t('Offline')} · v{__APP_VERSION__}</p>
  </footer>
</div>

<style>
  .lkb {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 2px;
    border: 0;
    background: none;
    color: var(--ink);
    font: 500 15px var(--font-body);
    text-decoration: underline;
    text-underline-offset: 2px;
    text-decoration-thickness: 1.5px;
    cursor: pointer;
  }
  /* 4. Important today + Tried it yet? */
  .custom {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .endbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 4px 20px;
    align-self: stretch;
    padding: 12px 16px;
    border-top: 1px solid var(--line);
  }
  .lkrow {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px 20px;
  }
  .ver {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .custom .lkb {
    gap: 6px;
    color: var(--ink-2);
    font-size: 14px;
  }
  .odot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--ok);
  }
  .odot.off {
    background: var(--ink-3);
  }
</style>
