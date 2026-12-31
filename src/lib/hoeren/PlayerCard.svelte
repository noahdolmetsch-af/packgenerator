<script>
  /**
   * «Hören» player card (Noah 19.12.2026 «Der Podcast-Player soll super cool sein, viele Funktionen haben und Podcasts im Hintergrund abspielen können»):
   * stands on top of the page Hören while an episode is on. Title and show, a bar to seek, 15 s back, play or pause, 30 s on, the speed (one tap goes
   * to the next), the sleep timer (minutes or end of the episode), «Next up» (the first of the list «Als Nächstes», queue.js, else the next saved episode; a video or an exercise waits for «Watch» / «Start»), stop, and the way to open the episode in the
   * podcast app. The player itself lives in player.svelte.js and keeps playing on other pages and with the screen locked.
   * A radio station (live) shows «Live» instead of the bar, and no jumps and no speed; the link goes to the station's website.
   * Hörbuch-Idee 3 (Noah 22.12.2026, schlaf.js): when the sleep timer stopped it, one line says it goes on 5 minutes earlier, with «From … after
   * all»; «Bookmark» keeps the place (lesezeichen-db.js; the list is in the window «Book» and under Favourites).
   */
  import { Play, Pause, RotateCcw, RotateCw, X, Moon, SkipForward, ExternalLink, Gauge, Loader, MonitorPlay, Wind, BookmarkPlus } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import Btn from '../ui/Btn.svelte';
  import { pl, toggle, jump, seekTo, setRate, setSleep, stop, playNext, wakeBack } from './player.svelte.js';
  import { addBookmark } from './lesezeichen-db.js';
  import { clock, nextRate, rateText, fraction, JUMP_BACK, JUMP_FWD, SLEEP_MINUTES, END_OF_EPISODE } from './player.js';

  const sleepValue = $derived(pl.sleepEpisode ? String(END_OF_EPISODE) : pl.sleepEnd ? 'on' : '0');
  const sleepNote = $derived(pl.sleepEpisode ? t('Stops at the end of this episode') : pl.sleepEnd ? tn(Math.max(1, pl.sleepIn), 'Stops in {n} minute', 'Stops in {n} minutes') : '');
  function onSleep(e) {
    const v = e.currentTarget.value;
    if (v !== 'on') setSleep(Number(v));
  }
</script>

{#if pl.e}
  {@const e = pl.e}
  <section class="pc card" data-podcast-player aria-label={t('Player')}>
    <header class="hd">
      <span class="tt"><b>{e.title}</b><small>{e.show}</small>{#if e.book}<small class="num" data-podcast-chapter>{t('Chapter {n} of {m}', { n: e.chapter, m: e.chapters })}</small>{/if}</span>
      <button type="button" class="x" onclick={() => stop()} aria-label={t('Stop and close the player')} data-explain={t('Stop and close the player')} data-podcast-stop><X size={20} aria-hidden="true" /></button>
    </header>

    {#if pl.slept && !e.live && !e.loop}
      <p class="back slept" data-podcast-slept>
        <span>{t('You probably fell asleep: on from {time}.', { time: clock(pl.slept.to) })}</span>
        <button type="button" class="lk" onclick={wakeBack} data-explain={t('Goes to where the sleep timer stopped it')} data-podcast-wake>{t('From {time} after all', { time: clock(pl.slept.from) })}</button>
      </p>
    {:else if pl.restored}<p class="back" data-podcast-restored>{e.live ? t('Your last station. Play tunes in again, live.') : e.loop ? t('Your last calm sound. Play starts it again.') : t('Where you stopped last time. Play goes on from here.')}</p>{/if}
    {#if pl.failed}
      <p class="bad" role="alert" data-podcast-failed>{e.live ? t('This station does not play right now. Try again later or choose another one.') : e.book ? t('This chapter does not play right now. Try again later.') : t('This episode cannot be played here. Open it in your podcast app.')}</p>
    {/if}

    {#if e.live}
      <p class="live" data-podcast-live><span class="dot" aria-hidden="true"></span>{t('Live|radio')}</p>
    {:else if e.loop}
      <p class="live" data-podcast-loop>{pl.sleepEnd ? t('Plays in a loop and goes quiet at the end') : t('Plays in a loop until you stop it')}</p>
    {:else}
    <div class="bar">
      <input
        type="range"
        min="0"
        max={pl.d || 1}
        step="1"
        value={Math.min(pl.t, pl.d || 1)}
        disabled={!pl.d}
        aria-label={t('Position in the episode')}
        aria-valuetext={t('{a} of {b}', { a: clock(pl.t), b: clock(pl.d) })}
        style:--p="{fraction(pl.t, pl.d) * 100}%"
        oninput={(ev) => seekTo(Number(ev.currentTarget.value))}
        data-podcast-seek
      />
      <span class="tm num"><span data-podcast-time>{clock(pl.t)}</span><span>{pl.d ? `−${clock(pl.d - pl.t)}` : ''}</span></span>
    </div>
    {/if}

    <div class="ctl">
      {#if !e.live && !e.loop}<button type="button" class="rb" onclick={() => jump(-JUMP_BACK)} aria-label={t('{n} seconds back', { n: JUMP_BACK })} data-explain={t('{n} seconds back', { n: JUMP_BACK })} data-podcast-back><RotateCcw size={24} aria-hidden="true" /><small>{JUMP_BACK}</small></button>{/if}
      <button type="button" class="pp" onclick={() => toggle()} aria-label={pl.playing ? t('Pause') : t('Play')} data-podcast-toggle>
        {#if pl.loading && !pl.failed}<Loader size={24} class="spin" aria-hidden="true" />{:else if pl.playing}<Pause size={24} aria-hidden="true" />{:else}<Play size={24} aria-hidden="true" />{/if}
      </button>
      {#if !e.live && !e.loop}<button type="button" class="rb" onclick={() => jump(JUMP_FWD)} aria-label={t('{n} seconds on', { n: JUMP_FWD })} data-explain={t('{n} seconds on', { n: JUMP_FWD })} data-podcast-fwd><RotateCw size={24} aria-hidden="true" /><small>{JUMP_FWD}</small></button>{/if}
    </div>

    <div class="opts">
      {#if !e.live && !e.loop}<button type="button" class="opt" onclick={() => setRate(nextRate(pl.rate))} aria-label={t('Speed {r}. Tap for the next speed.', { r: rateText(pl.rate) })} data-explain={t('Speed: one tap goes to the next')} data-podcast-rate><Gauge size={16} aria-hidden="true" /><span class="num">{rateText(pl.rate)}</span></button>{/if}
      {#if !e.live && !e.loop}<button type="button" class="opt ic" onclick={() => addBookmark(e, pl.t)} aria-label={t('Bookmark at {time}', { time: clock(pl.t) })} data-explain={t('Keeps this place as a bookmark')} data-podcast-bookmark><BookmarkPlus size={16} aria-hidden="true" /><span>{t('Bookmark')}</span></button>{/if}
      <label class="opt sleep" data-explain={t('The sound stops by itself')}>
        <Moon size={16} aria-hidden="true" />
        <span class="sr">{t('Sleep timer')}</span>
        <select value={sleepValue} onchange={onSleep} aria-label={t('Sleep timer')} data-podcast-sleep>
          <option value="0">{t('Sleep timer off')}</option>
          {#if pl.sleepEnd}<option value="on" disabled>{t('Timer: {n} min', { n: Math.max(1, pl.sleepIn) })}</option>{/if}
          {#each SLEEP_MINUTES as m}<option value={String(m)}>{tn(m, '{n} minute', '{n} minutes')}</option>{/each}
          {#if !e.live && !e.loop}<option value={String(END_OF_EPISODE)}>{e.book ? t('End of the chapter') : t('End of the episode')}</option>{/if}
        </select>
      </label>
      {#if e.link && e.live}<a class="opt ic" href={e.link} target="_blank" rel="noopener noreferrer" data-explain={t('Opens the website of the station')}><ExternalLink size={16} aria-hidden="true" /><span>{t('Website')}</span></a>
      {:else if e.link && e.loop}<a class="opt ic" href={e.link} target="_blank" rel="noopener noreferrer" data-explain={t('Opens the recording in the Internet Archive (free, CC0)')}><ExternalLink size={16} aria-hidden="true" /><span>{t('Source|sound')}</span></a>
      {:else if e.link && e.book}<a class="opt ic" href={e.link} target="_blank" rel="noopener noreferrer" data-explain={t('Opens the page of the book in the Internet Archive')}><ExternalLink size={16} aria-hidden="true" /><span>{t('Book page')}</span></a>
      {:else if e.link}<a class="opt ic" href={e.link} target="_blank" rel="noopener noreferrer" data-explain={t('Opens the episode in your podcast app')}><ExternalLink size={16} aria-hidden="true" /><span>{t('Podcast app')}</span></a>{/if}
    </div>

    {#if sleepNote}<p class="note" data-podcast-sleepnote>{sleepNote}</p>{/if}
    {#if pl.next}
      <div class="nx" data-podcast-next>
        <span class="tt"><small>{pl.next.kind === 'video' ? t('Next up · video') : pl.next.kind === 'exercise' ? t('Next up · exercise') : t('Next up')}</small><b>{pl.next.title}</b></span>
        {#if pl.next.wait}
          <Btn icon={pl.next.kind === 'video' ? MonitorPlay : Wind} label={pl.next.kind === 'video' ? t('Watch|video') : t('Start')} explain={pl.next.kind === 'video' ? t('Shows the video in the tab Videos') : t('Opens the exercise in the tab Exercises')} onclick={playNext} />
        {:else}
          <Btn icon={SkipForward} label={t('Skip to it')} explain={pl.next.qid ? t('Plays the first of «Next up» now') : e.book ? t('Plays the next chapter now') : t('Plays the next saved episode now')} onclick={playNext} />
        {/if}
      </div>
    {/if}
  </section>
{/if}

<style>
  .back { margin: 0; color: var(--ink-2); font-size: var(--fs-small); }
  .slept { display: flex; flex-wrap: wrap; align-items: center; gap: 4px var(--sp-2); }
  .lk { min-height: var(--tap); padding: 0 4px; border: 0; background: transparent; color: var(--accent); font: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .pc { display: grid; gap: var(--sp-3); padding: var(--sp-4); margin-bottom: var(--sp-5); }
  .hd { display: flex; align-items: flex-start; gap: var(--sp-2); }
  .tt { display: grid; flex: 1; min-width: 0; gap: 2px; overflow-wrap: break-word; }
  .tt b { font-size: var(--fs-body); font-weight: 600; }
  .tt small { font-size: var(--fs-small); color: var(--ink-2); }
  .x { display: grid; place-items: center; flex: none; width: var(--tap-sq); height: var(--tap-sq); border: 0; border-radius: 50%; background: transparent; color: var(--ink-2); cursor: pointer; }
  .x:hover { background: var(--bg-soft, var(--line)); }
  .bad { margin: 0; color: var(--danger, var(--ink)); font-size: var(--fs-small); }
  .bar { display: grid; gap: 4px; }
  .live { display: flex; align-items: center; justify-content: center; gap: 8px; margin: 0; font-size: var(--fs-small); font-weight: 600; color: var(--ink-2); }
  .live .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--danger, var(--brand)); }
  .bar input[type='range'] { width: 100%; height: var(--tap-sq); margin: 0; accent-color: var(--accent, var(--brand)); cursor: pointer; }
  .tm { display: flex; justify-content: space-between; font-size: var(--fs-small); color: var(--ink-2); }
  .ctl { display: flex; align-items: center; justify-content: center; gap: var(--sp-5); }
  .rb { display: inline-flex; align-items: center; justify-content: center; gap: 3px; min-width: var(--tap-m); min-height: var(--tap-m); padding: 0 8px; border: 0; border-radius: 999px; background: transparent; color: var(--ink); cursor: pointer; }
  .rb small { font-size: var(--fs-small); font-weight: 600; }
  .rb:hover { background: var(--line); }
  .pp { display: grid; place-items: center; width: 56px; height: 56px; border: 0; border-radius: 50%; background: var(--brand); color: var(--brand-ink); cursor: pointer; box-shadow: var(--shadow-2); }
  .pp :global(.spin) { animation: pcspin 1s linear infinite; }
  @keyframes pcspin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .pp :global(.spin) { animation: none; } }
  .opts { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--sp-2); }
  .opt { display: inline-flex; align-items: center; gap: 6px; min-height: var(--tap); padding: 0 12px; border: 1px solid var(--line); border-radius: 999px; background: var(--card); color: var(--ink); font: inherit; font-size: var(--fs-small); text-decoration: none; cursor: pointer; }
  .opt select { border: 0; background: transparent; color: inherit; font: inherit; max-width: 11em; cursor: pointer; }
  /* phone (impeccable 29.12.2026 F6): speed, bookmark, sleep timer and the link in ONE line (the words of the bookmark and the link stay for screen readers) */
  @media (max-width: 719px) {
    .opts { flex-wrap: nowrap; gap: var(--sp-1); }
    .opt { flex: none; padding: 0 10px; }
    .opt.ic { position: relative; width: var(--tap-sq); justify-content: center; padding: 0; }
    .opt.ic > span { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    .opt select { max-width: 8.5em; }
  }
  .note { margin: 0; text-align: center; font-size: var(--fs-small); color: var(--ink-2); }
  .nx { display: flex; align-items: center; gap: var(--sp-3); padding-top: var(--sp-3); border-top: 1px solid var(--line); }
</style>
