<script>
  /**
   * «Übungen» on Hören (Noah 19.12.2026 «4a»): guided exercises spoken by the voice of the device: breathing, meditation, stretching.
   * On top the running exercise (the step in words, the breathing circle, the time, Pause, voice on or off, Stop); when it is done, a
   * breathing or meditation exercise can be entered as a meditation of the kind «Guided». Below the exercises by kind, each with «Start».
   * The address #/hoeren?tab=uebungen&play=<id> shows that exercise first (the meditation page links here). The player of Hören and an
   * exercise never run together. Rules and texts: uebungen.js; the runner: uebung.svelte.js.
   */
  import { onDestroy } from 'svelte';
  import { Wind, Brain, PersonArmsSpread, Play, Pause, Square, Volume2, VolumeX, RotateCcw, Check, Star } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import { pl } from './player.svelte.js';
  import { clock } from './player.js';
  import { EXERCISES, KINDS, KIND_NAMES, PLAY_PARAM, exerciseOf, countsAsMeditation } from './uebungen.js';
  import { ue, startExercise, pauseExercise, stopExercise, setVoice, canSpeak, ranSeconds } from './uebung.svelte.js';
  import { hasMeditation, enterAsMeditation } from './uebung-med.js';
  import { isExFav, withExFav } from './favoriten.js';
  import NextButton from './NextButton.svelte';
  import { fromExercise } from './queue.js';
  import BewusstseinsLinks from '../med/BewusstseinsLinks.svelte';

  let { hash = '', st = null, onput = null } = $props();
  // the star keeps an exercise in the tab «Favourites» (Noah 20.12.2026, favoriten.js); a second tap takes it off again (nothing is deleted)
  function star(ex, on) {
    if (st && onput) onput(withExFav(st, ex.id, on));
  }
  const wanted = $derived.by(() => {
    const m = hash.match(new RegExp(`[?&]${PLAY_PARAM}=([\\w-]+)`));
    return m ? exerciseOf(m[1]) : null;
  });
  const ICONS = { breath: Wind, meditation: Brain, stretch: PersonArmsSpread };
  const voiceOk = canSpeak();

  // the player of Hören starts: the exercise steps aside
  $effect(() => {
    if (pl.playing && ue.running) pauseExercise(true);
  });
  // leaving the tab ends the exercise (it has no other place on screen)
  onDestroy(stopExercise);

  const step = $derived(ue.ex ? ue.steps[ue.i] : null);
  let medOk = $state(false);
  let entered = $state(false);
  $effect(() => {
    if (ue.done) {
      entered = false;
      hasMeditation().then((ok) => (medOk = ok));
    }
  });
  async function enter() {
    const id = await enterAsMeditation(ue.startedAt, ranSeconds(), ue.ex?.id ?? null);
    if (!id) return;
    entered = true;
  }
  const minOf = (ex) => t('{n} min', { n: ex.min });
</script>

<div class="ueb" data-hoeren-uebungen>
  {#if ue.ex}
    <section class="card run" aria-live="polite" data-uebung-run={ue.ex.id}>
      <div class="rhead">
        <span class="sm"><b>{t(ue.ex.name)}</b><small>{t(KIND_NAMES[ue.ex.kind])} · {clock(ue.elapsed)} / {clock(ue.total)}</small></span>
        <Btn icon={Square} label={t('Stop')} explain={t('Ends the exercise')} onclick={stopExercise} data-uebung-stop />
      </div>
      {#if ue.done}
        <p class="say" data-uebung-done><Check size={20} aria-hidden="true" /> {t('Done. Well done.')}</p>
        <div class="acts">
          {#if countsAsMeditation(ue.ex, ranSeconds()) && medOk}
            {#if entered}<a class="btn" href="#/flow/act/meditation" data-uebung-entered>{t('Entered. To Meditation ›')}</a>
            {:else}<Btn kind="hi" icon={Brain} label={t('Enter as meditation')} explain={t('Counts as a guided meditation of today, like a session with the timer')} onclick={enter} data-uebung-enter />{/if}
          {/if}
          <Btn icon={RotateCcw} label={t('Again')} explain={t('Starts the exercise again')} onclick={() => startExercise(ue.ex)} />
        </div>
      {:else}
        {#if step?.phase}
          <div class="circle" class:big={step.phase === 'in' || (step.phase === 'hold' && ue.steps[ue.i - 1]?.phase === 'in')} data-phase={step.phase} style:--sec="{step.sec}s" aria-hidden="true"></div>
        {/if}
        <p class="say" data-uebung-say>{t(step?.say ?? '')}</p>
        <p class="left num">{t('{n} s', { n: ue.left })}</p>
        <div class="bar" aria-hidden="true"><span style:width="{ue.total ? (100 * ue.elapsed) / ue.total : 0}%"></span></div>
        <div class="acts">
          <Btn kind="hi" icon={ue.running ? Pause : Play} label={ue.running ? t('Pause') : t('Go on')} explain={ue.running ? t('Pauses the exercise') : t('Goes on where you stopped')} onclick={() => pauseExercise()} data-uebung-toggle />
          {#if voiceOk}
            <Btn icon={ue.voice ? Volume2 : VolumeX} label={ue.voice ? t('Voice on') : t('Voice off')} explain={t('The voice of your device speaks each step; the text and the circle stay')} onclick={() => setVoice(!ue.voice)} aria-pressed={ue.voice} data-uebung-voice />
          {/if}
        </div>
      {/if}
    </section>
  {/if}

  {#if wanted && ue.ex?.id !== wanted.id}
    <section class="card pick" data-uebung-wanted={wanted.id}>
      <span class="sm"><b>{t(wanted.name)}</b><small>{t(wanted.for)} · {minOf(wanted)}</small></span>
      <Btn kind="hi" icon={Play} label={t('Start')} explain={t('Starts the exercise; the voice of your device guides you')} onclick={() => startExercise(wanted)} />
    </section>
  {/if}

  {#each KINDS as k (k)}
    {@const Icon = ICONS[k]}
    <Section title={t(KIND_NAMES[k])}>
      <ul class="card slist" data-uebungen-kind={k}>
        {#each EXERCISES.filter((x) => x.kind === k) as ex (ex.id)}
          <li class="srow" class:on={ue.ex?.id === ex.id} data-uebung={ex.id}>
            <span class="sib info" aria-hidden="true"><Icon size={20} /></span>
            <span class="sm"><b>{t(ex.name)}</b><small>{t(ex.for)} · {minOf(ex)}</small></span>
            <span class="rowacts">
              <Btn kind="hi" icon={Play} label={t('Start')} explain={t('Starts the exercise; the voice of your device guides you')} onclick={() => startExercise(ex)} disabled={ue.ex?.id === ex.id && !ue.done} data-uebung-start />
              {#if st}
                {@const fav = isExFav(st, ex.id)}
                <button type="button" class="favstar" class:is={fav} onclick={() => star(ex, !fav)} aria-pressed={fav} aria-label={fav ? t('«{what}» is one of your favourites. Tap to remove.', { what: t(ex.name) }) : t('Keep «{what}» under Favourites', { what: t(ex.name) })} data-explain={fav ? t('One of your favourites. Tap to remove.') : t('Keeps the exercise in the tab «Favourites»')} data-uebung-star><Star size={20} fill={fav ? 'currentColor' : 'none'} aria-hidden="true" /></button>
              {/if}
              <NextButton q={fromExercise(ex, t(ex.name))} />
            </span>
          </li>
        {/each}
      </ul>
    </Section>
  {/each}

  <!-- Noah 21.12.2026: the guided meditations of the BewusstseinsSchule (Robin Kaiser), a link out; hidden with one tap, back under Meditation › More -->
  <BewusstseinsLinks ids={['meditationen', 'soul']} section={t('More guided meditations')} />

  <p class="quiet">{voiceOk ? t('The voice of your device speaks; nothing goes out, it works without internet. The screen stays on while an exercise runs. Never stretch into pain.') : t('This device has no voice: the text on the screen guides you. Never stretch into pain.')}</p>
</div>

<style>
  .favstar { display: grid; place-items: center; flex: none; width: var(--tap-sq); height: var(--tap-sq); border: 0; border-radius: 50%; background: transparent; color: var(--ink-2); cursor: pointer; }
  .favstar:hover { background: var(--line); }
  .favstar.is { color: var(--accent-ink, var(--brand)); }
  .ueb {
    display: grid;
    gap: var(--sp-4);
  }
  .ueb > * {
    min-width: 0;
  }
  .run,
  .pick {
    display: grid;
    gap: var(--sp-3);
    padding: var(--sp-3);
  }
  .pick {
    grid-template-columns: 1fr auto;
    align-items: center;
  }
  .rhead {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .rhead .sm {
    flex: 1;
    min-width: 0;
  }
  .rhead .sm,
  .pick .sm {
    display: grid;
    gap: 2px;
  }
  .sm small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .say {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--sp-2);
    min-height: 3.2em;
    margin: 0;
    font-size: var(--fs-h3);
    font-weight: 600;
    text-align: center;
    max-width: var(--w-text);
    justify-self: center;
  }
  .left {
    margin: 0;
    color: var(--ink-2);
    text-align: center;
  }
  .circle {
    justify-self: center;
    width: 140px;
    height: 140px;
    border-radius: 50%;
    background: var(--accent-soft, var(--bg-soft));
    border: 2px solid var(--accent);
    transform: scale(0.6);
    transition: transform var(--sec) linear;
  }
  .circle.big {
    transform: scale(1);
  }
  .bar {
    height: 4px;
    border-radius: var(--r-pill);
    background: var(--line);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--accent);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--sp-2);
  }
  .srow.on {
    background: var(--accent-soft, var(--bg-soft));
  }
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  @media (prefers-reduced-motion: reduce) {
    .circle {
      transition: none;
    }
  }
</style>
