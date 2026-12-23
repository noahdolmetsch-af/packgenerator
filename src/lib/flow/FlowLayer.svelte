<script>
  /**
   * v0.51.0 «Im Flow»: the flow windows over every page (App.svelte): the tick sheet of a long press,
   * the countdown and its small floating version (bottom right, it keeps running on every page) and
   * the «Rückgängig» toast (v0.127.0: the daily check is a page now, #/check/morning). Only a running clock floats (Impeccable 18.10.2026: no floating start button).
   * Hobby pages 2: a meditation session runs in its own full view (B7, SessionView); the mini clock
   * opens that view again.
   */
  import { Pause, Play, Check, Bell, X, ChevronRight } from '@lucide/svelte';
  import TimerSheet from './TimerSheet.svelte';
  import UnitDoneSheet from './UnitDoneSheet.svelte';
  import StarWindow from './hobby/StarWindow.svelte';
  import { flowQuery } from './data.svelte.js';
  import { ui, clockState, clockHide, togglePause, openTimer, runUndo, runAct, closeToast, actName, pauseFlowToast, resumeFlowToast } from './ui.svelte.js';
  import { flowStates } from '../flow.js';
  import { shownSec, isDone, clock } from '../flowtimer.js';
  import { localDay } from '../localday.js';
  import { t } from '../i18n.svelte.js';
  import { almostLine } from './hobby/words.js';

  let { page = 'home' } = $props();
  let today = $state(localDay());
  $effect(() => {
    const id = setInterval(() => (today = localDay()), 60_000);
    return () => clearInterval(id);
  });
  const q = $derived(flowQuery(today));
  const data = $derived($q);
  const states = $derived(data ? flowStates(data.acts, data.log, today, data.tripDays) : []);
  const tickState = $derived(ui.tick ? (states.find((s) => s.act.id === ui.tick) ?? null) : null);
  const tm = $derived(clockState.tm);
  const tmAct = $derived(tm ? data?.acts.find((a) => a.id === tm.actId) : null);
  const done = $derived(tm && isDone(tm, clockState.now));
  // Impeccable (18.10.2026, layout): no floating «Stoppuhr» start button any more, it covered a tile on a
  // phone; Aktiv › Heute has «Stoppuhr ›» in the head of «Heute abhaken». Only a running clock floats.
  // a meditation session opens its full view (B7), every other countdown the sheet
  const openClock = () => (tm?.session ? (ui.sessionOpen = true) : openTimer());
</script>

<!-- the tick sheet and the session view load on first use (thread «App kleiner und schlanker machen», 19.12.2026: room in the start) -->
{#if data && tickState}
  {#await import('./TickSheet.svelte') then { default: TickSheet }}<TickSheet st={tickState} log={data.log} />{/await}
{/if}
{#if data}
  <TimerSheet {states} bowl={data.bowl} />
{/if}
<UnitDoneSheet st={ui.unit} />
{#if ui.note}{#key ui.note}{#await import('./NotizSheet.svelte') then { default: NotizSheet }}<NotizSheet id={ui.note} onclose={() => (ui.note = null)} />{/await}{/key}{/if}
{#if tm?.session}{#await import('./hobby/SessionView.svelte') then { default: SessionView }}<SessionView acts={data?.acts ?? []} />{/await}{/if}
<StarWindow />

{#if tm && !ui.timerOpen && !ui.sessionOpen}
  <div class="fmini" class:done class:lift={!!ui.toast} role="group" aria-label={t('Stopwatch')}>
    <button type="button" class="open" onclick={openClock} aria-label={tm.session ? t('Open the session') : t('Open the stopwatch')}>
      <Bell size={20} aria-hidden="true" />
      <span class="mt"><small>{actName(tmAct)}</small><b class="num">{done ? t('done ✓') : tm.session && clockHide.v ? t('running now') : clock(shownSec(tm, clockState.now))}</b></span>
    </button>
    {#if done}
      <button type="button" class="pp" onclick={openClock} aria-label={tm.session ? t('Open the session') : t('Done · tick off')}><Check size={20} aria-hidden="true" /></button>
    {:else}
      <button type="button" class="pp" onclick={togglePause} aria-label={tm.pausedAt ? t('Continue') : t('Pause')}>{#if tm.pausedAt}<Play size={20} aria-hidden="true" />{:else}<Pause size={20} aria-hidden="true" />{/if}</button>
    {/if}
  </div>
{/if}

{#if ui.toast}
  {#key ui.toast.id}
    <div class="ftoast" role="status" onpointerenter={pauseFlowToast} onpointerleave={resumeFlowToast} onfocusin={pauseFlowToast} onfocusout={resumeFlowToast}>
      <Check size={20} aria-hidden="true" />
      <span>{ui.toast.text}{#if ui.toast.satz}<small class="fth" data-toast-satz>{ui.toast.satz}</small>{/if}{#if ui.toast.hint}<small class="fth" data-toast-hint>{almostLine(ui.toast.hint)}</small>{/if}</span>
      {#if ui.toast.undo}<button type="button" class="undo" onclick={runUndo}>{t('Undo')}</button>{/if}
      {#if ui.toast.link}
        <a class="undo lk" href={ui.toast.link.href} onclick={closeToast} data-toast-link>{ui.toast.link.text}<ChevronRight size={16} aria-hidden="true" /></a>
        <button type="button" class="undo x" onclick={closeToast} aria-label={t('Close')}><X size={20} aria-hidden="true" /></button>
      {/if}
      {#if ui.toast.act}
        <p class="fnx" data-toast-act><span class="fnl">{ui.toast.act.label}</span><button type="button" class="fnb" onclick={runAct} data-toast-act-run>{ui.toast.act.text}</button></p>
      {/if}
      {#if ui.toast.next?.length}
        <p class="fnx" data-toast-next><span class="fnl">{t('As next')}</span>{#each ui.toast.next as n (n.href ?? n.key)}{#if n.onclick}<button type="button" class="fnb" onclick={n.onclick} data-next-note>{n.text}</button>{:else}<a href={n.href} onclick={closeToast} data-next-to={n.href}>{n.text}</a>{/if}{/each}</p>
      {/if}
    </div>
  {/key}
{/if}

<style>
  .fmini {
    position: fixed;
    right: max(16px, env(safe-area-inset-right));
    bottom: 24px;
    z-index: 7;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px;
    border: 0;
    border-radius: 999px;
    background: var(--brand);
    color: var(--brand-ink);
    box-shadow: 0 8px 24px var(--shadow);
  }
  @media (max-width: 719px) {
    .fmini {
      bottom: calc(86px + env(safe-area-inset-bottom));
    }
  }
  /* Noah 06.11.2026 «2a» (Etappe 5): on a computer the pills sit at the top right (like the timer pill) */
  @media (min-width: 720px) {
    .fmini {
      top: 12px;
      bottom: auto;
    }
  }
  .fmini.lift {
    transform: translateY(-64px);
  }
  @media (min-width: 720px) {
    .fmini.lift {
      transform: none; /* the note sits at the bottom: nothing to lift away from */
    }
  }
  .fmini :focus-visible {
    outline-color: var(--focus-on-dark);
  }
  .open {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--tap-m);
    padding: 0 8px 0 14px;
    border: 0;
    background: none;
    color: var(--brand-ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .mt {
    display: flex;
    flex-direction: column;
    line-height: 1.1;
  }
  .mt small {
    max-width: 150px;
    overflow: hidden;
    color: var(--brand-ink-2);
    font-size: var(--fs-small);
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .mt b {
    font-family: var(--font-brand);
    font-weight: 800;
    font-size: var(--fs-section);
  }
  .pp {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    background: var(--brand-ink-2);
    color: var(--brand);
    cursor: pointer;
  }
  .done .pp {
    background: var(--accent);
    color: var(--paper);
  }
  .ftoast {
    position: fixed;
    left: 50%;
    bottom: 24px;
    z-index: 30;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    width: min(520px, calc(100vw - 32px));
    padding: 6px 8px 6px 16px;
    border-radius: 12px;
    background: var(--brand);
    color: var(--brand-ink);
    box-shadow: 0 8px 24px var(--shadow);
  }
  .ftoast :global(svg) {
    flex: none;
    color: var(--accent-soft);
  }
  .ftoast span {
    flex: 1;
    min-width: 0;
    font-weight: 500;
  }
  .fth {
    display: block;
    font-weight: 400;
    opacity: 0.85;
  }
  .fnx {
    flex-basis: 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 4px;
    margin: 0;
    padding-left: 28px;
  }
  .fnx .fnl {
    flex: none;
    font-weight: 400;
    opacity: 0.85;
  }
  .fnx a,
  .fnx .fnb {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 8px;
    border: 0;
    background: none;
    color: var(--hi-bright);
    font: inherit;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
  }
  .fnx[data-toast-act] .fnb {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 12px;
    margin-left: 4px;
    border: 1px solid var(--hi-bright);
    border-radius: 999px;
    background: none;
    color: var(--hi-bright);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .fnx a:focus-visible,
  .fnx .fnb:focus-visible {
    outline-color: var(--focus-on-dark);
  }
  .undo {
    min-height: var(--tap);
    padding: 0 10px;
    border: 0;
    background: none;
    color: var(--hi-bright);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .ftoast .undo :global(svg) {
    color: inherit;
  }
  .lk {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    text-decoration: none;
  }
  .x {
    display: grid;
    place-items: center;
    min-width: 44px;
  }
  .undo:focus-visible {
    outline-color: var(--focus-on-dark);
  }
  @media (max-width: 719px) {
    .ftoast {
      bottom: calc(84px + env(safe-area-inset-bottom));
    }
  }
</style>
