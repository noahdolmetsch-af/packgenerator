<script>
  // Heute in Bausteine (Noah 29.11.2026 «a»): the end of Heute: while customising the name, the switches and the two buttons for habits and rows;
  // otherwise one quiet block: stops nearby, all areas, the tour, «Customise the start page» and the online line.
  import { LayoutGrid, Footprints, SlidersHorizontal, ArrowUpDown } from '@lucide/svelte';
  import AreasEdit from '../AreasEdit.svelte';
  import { db } from '../../db.js';
  import { t } from '../../i18n.svelte.js';
  import { startStaerken } from '../../tour/run.js';
  import { WALL_TIME_KEY } from '../../clear/tipweek.js';
  import { SECTIONS_KEY } from '../sections.js';
  import { heute } from './kontext.js';

  const h = heute();
  const editing = $derived(h.editing);
  const S = $derived(h.S);
  const secOn = $derived(h.secOn);
  const timeOn = $derived(h.timeOn);
  const areasCfg = $derived(h.areasCfg);
  const timeWall = $derived(h.timeWall);

  let nameIn = $state('');
  $effect(() => {
    if (editing) nameIn = S.userName ?? '';
  });
  async function saveName(e) {
    e.preventDefault();
    await db.settings.put({ key: 'userName', value: nameIn.trim() });
  }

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
  {#if editing}
    <form class="nm" onsubmit={saveName}>
      <label><span class="lbl">{t('Your name for the greeting')}</span><input class="inp" type="text" bind:value={nameIn} autocomplete="given-name" maxlength="40" /></label>
      <button type="submit" class="btn">{t('Save name')}</button>
    </form>
    <label class="bytime" data-wall-bytime><input type="checkbox" role="switch" checked={timeOn} onchange={(e) => db.settings.put({ key: WALL_TIME_KEY, value: e.currentTarget.checked })} />{t('Order the tiles by time of day (morning tiles in the morning, evening tiles in the evening)')}</label>
    <label class="bytime" data-wall-sections><input type="checkbox" role="switch" checked={secOn} onchange={(e) => db.settings.put({ key: SECTIONS_KEY, value: e.currentTarget.checked })} />{t('Show the tiles in areas with a heading (Now, Your body, Your week …)')}</label>
    {#if secOn}<AreasEdit cfg={areasCfg} tiles={timeWall} />{/if}
    {#if timeWall.some((x) => x.id === 'meditation')}<button type="button" class="btn sm" onclick={h.openHabits} data-habits-open>{t('Choose habits on top')}</button>{/if}
    <button type="button" class="btn sm" onclick={h.openRowsSheet} data-rows-open-custom>{t('Choose rows of «Up now»')}</button>
  {:else}
    <!-- «Neuer Schwung» (Noah 26.10.2026 «3a», then «diesen bereich zusammen nehmen»): the end of Heute is one quiet
         block: stops nearby, all areas, «Customise the start page» (on a computer too; it was a button at the top
         right) and the online line. A long press on a tile still opens customising. «Diese Seite anpassen» is not on
         Heute (App.svelte): customising the start page does that here. -->
    <footer class="endbar" data-home-end>
      {#await import('../../stops/HeuteStopps.svelte') then m}<m.default today={h.today} top={false} />{:catch}{/await}
      <div class="lkrow">
        <a class="lkb" href="#/me/karte" data-all-areas><LayoutGrid size={16} aria-hidden="true" />{t('All areas|home')}</a>
        <button type="button" class="lkb" data-tour-end onclick={startStaerken}><Footprints size={16} aria-hidden="true" />{t('Tour of the strengths')}</button>
        <button type="button" class="lkb" data-heute-ordnen onclick={h.openArrange}><ArrowUpDown size={16} aria-hidden="true" />{t('Arrange Today')}</button>
        <button type="button" class="lkb" data-intro="custom" onclick={h.startEditing}><SlidersHorizontal size={16} aria-hidden="true" />{t('Customise the start page')}</button>
      </div>
      <p class="ver"><span class="odot" class:off={!online}></span>{online ? t('Online') : t('Offline')} · v{__APP_VERSION__}</p>
    </footer>
  {/if}
</div>

<style>
  .bytime {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-top: var(--sp-3);
  }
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
  .nm {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 8px 12px;
    align-self: stretch;
    max-width: 560px;
    margin: 0 auto;
  }
  .nm label {
    flex: 1 1 220px;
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
