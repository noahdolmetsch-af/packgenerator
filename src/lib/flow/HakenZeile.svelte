<script>
  /**
   * One tick as one line (Noah 29.11.2026, «Haken-Verlauf › Liste» and «Woher kommt die Zahl?»): time, activity, what exactly was logged,
   * and where it came from (the device the tick was made on, Strava, the watch, the timer). Shared by the list (HakenListe) and the window
   * behind a number (BelegeSheet). item: one entry of flow/hakenliste.js listOf(); withDay: the date stands in front (the window).
   */
  import { actName, openNote } from './ui.svelte.js';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { notDone } from './nichtgemacht.js'; // «Nicht gemacht» (Noah 23.12.2026 «2a»): in the ⋯ of every tick that counts as done
  import { SOURCE_TEXT, DEVICE_TEXT } from './hakenliste.js';
  import { dayShort } from './words.js';
  import { t, tn, num } from '../i18n.svelte.js';

  // menu: the ⋯ of the line («Jedes Ding hat ein ⋯», Noah 06.12.2026): «Ändern» opens the note of the tick (Noah 23.12.2026 «2d»); not in the window behind a number
  let { item, withDay = false, menu = false } = $props();

  const name = $derived(item.act ? actName(item.act) : item.name || t('Activity that no longer exists'));
  const what = $derived(
    [
      item.min ? t('{n} min', { n: num(item.min) }) : '',
      item.n > 1 ? `${num(item.n)}×` : '',
      item.sub,
      item.fbType ? t('watch: {type}', { type: item.fbType }) : '',
    ]
      .filter(Boolean)
      .join(' · '),
  );
  const from = $derived(
    item.source === 'hand' || item.source === 'timer' || item.source === 'plan' || item.source === 'commute' || item.source === 'tennis'
      ? [t(SOURCE_TEXT[item.source]), item.dev ? t(DEVICE_TEXT[item.dev]) : t('device not known|hv')].join(' · ')
      : item.auto
        ? [t(SOURCE_TEXT[item.source]), t('counted automatically|hv')].join(' · ')
        : item.rec
          ? [t(SOURCE_TEXT[item.source]), item.rec].join(' · ') // a Strava tick: the device that recorded it, when Strava knows it
          : t(SOURCE_TEXT[item.source]),
  );
  const canNotDone = $derived(!!item.e && item.e.via !== 'trip'); // a tour day (trip:<day>) is only calculated, never a tick
  const when = $derived([withDay ? dayShort(item.day) : '', item.time].filter(Boolean).join(' · '));
</script>

<li class="hzl" data-hv-tick={item.id} data-hv-source={item.source} data-hv-dev={item.dev || undefined} data-hv-rec={item.rec || undefined}>
  <span class="tm num">{when || '–'}</span>
  {#if menu}
    <span class="cell"><ItemMenu name={name} verbs={{ rename: { run: () => openNote(item.id), explain: 'Write or change the note on this tick' }, ...(canNotDone ? { notdone: () => notDone([item.e], { act: item.act }) } : {}) }}><span class="tx"><b>{name}</b>{#if what}<span class="wh">{' · '}{what}</span>{/if}</span></ItemMenu></span>
  {:else}
    <span class="tx"><b>{name}</b>{#if what}<span class="wh">{' · '}{what}</span>{/if}</span>
  {/if}
  <small class="fr">{from}</small>
  {#if canNotDone && !menu}
    <span class="mn" data-hv-menu><ItemMenu {name} verbs={{ notdone: () => notDone([item.e], { act: item.act }) }} /></span>
  {/if}
  {#if item.note}<p class="nt" data-hv-note>{item.note}</p>{/if}
</li>

<style>
  .hzl {
    display: grid;
    grid-template-columns: var(--tw, 52px) minmax(0, 1fr) auto;
    column-gap: var(--sp-2);
    row-gap: 2px;
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--line);
    line-height: 1.35;
  }
  .hzl:first-child {
    border-top: 0;
  }
  .tm {
    grid-row: 1;
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .tx {
    min-width: 0;
    overflow-wrap: break-word;
    color: var(--ink);
    font-size: var(--fs-small);
  }
  .tx b {
    font-weight: 600;
  }
  .wh {
    color: var(--ink-2);
  }
  /* the ⋯ sits at the end of the two lines, without making the row taller */
  .mn {
    grid-column: 3;
    grid-row: 1 / span 2;
    align-self: center;
    margin-block: -6px;
  }
  .cell {
    display: flex;
    min-width: 0;
  }
  .cell :global(.im) {
    flex: 1;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .nt {
    grid-column: 2;
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    white-space: pre-line;
    overflow-wrap: break-word;
  }
  .fr {
    grid-column: 2;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
</style>
