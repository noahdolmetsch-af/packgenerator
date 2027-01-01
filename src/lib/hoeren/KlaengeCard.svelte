<script>
  /**
   * «Ruhe-Klänge» on Hören › Exercises (Noah 20.12.2026 «5a»): rain, a mountain stream, a forest in the morning, to fall asleep or to arrive.
   * «Start» plays the sound in the player of Hören, in a loop (also with the screen locked); the chips say how long (15, 30, 60 minutes or until
   * you stop it) and the last minute goes quiet softly. A breathing exercise may run on top of it. Rules and sounds: klaenge.js.
   */
  import { CloudRain, Waves, Trees, Play, Pause } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { db } from '../db.js';
  import Btn from '../ui/Btn.svelte';
  import Section from '../ui/Section.svelte';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import { pl, play, toggle, setSleep } from './player.svelte.js';
  import { SOUNDS, CALM_KEY, CALM_MINUTES, CALM_DEFAULT, calmMinutes, soundItem, SOUND_PREFIX } from './klaenge.js';

  const ICONS = { rain: CloudRain, water: Waves, tree: Trees };
  let minutes = $state(CALM_DEFAULT);
  db.meta
    .get(CALM_KEY)
    .then((r) => (minutes = calmMinutes(r?.value)))
    .catch(() => {});

  const options = $derived(CALM_MINUTES.map((m) => ({ value: m, label: m ? t('{n} min', { n: m }) : t('Until I stop') })));
  const isOn = (s) => pl.e?.id === SOUND_PREFIX + s.id;

  function start(s) {
    if (isOn(s) && pl.playing) return toggle(false);
    if (isOn(s) && !pl.restored) {
      toggle(true);
      if (!pl.sleepEnd && minutes) setSleep(minutes);
      return;
    }
    if (!play(soundItem(s, t))) return;
    setSleep(minutes);
  }
  function choose(m) {
    minutes = calmMinutes(m);
    db.meta.put({ key: CALM_KEY, value: minutes }).catch(() => {});
    // a sound that plays now takes the new length at once
    if (pl.e?.loop && pl.playing) setSleep(minutes);
  }
</script>

<div class="kl" data-ruhe-klaenge>
  <Section title={t('Sounds to fall asleep and to arrive')} sub={t('Plays in a loop and goes quiet at the end. Free recordings from the Internet Archive.')}>
    <ul class="card slist">
      {#each SOUNDS as s (s.id)}
        {@const Icon = ICONS[s.icon]}
        {@const on = isOn(s) && pl.playing}
        <li class="srow" class:on data-klang={s.id}>
          <span class="sib info" aria-hidden="true"><Icon size={20} /></span>
          <span class="sm"><b>{t(s.name)}</b><small>{t(s.for)}</small></span>
          <span class="rowacts">
            <Btn kind={on ? 'normal' : 'hi'} icon={on ? Pause : Play} label={on ? t('Pause') : t('Start')} explain={on ? t('Pauses the sound') : t('Plays the sound in a loop, also with the screen locked')} onclick={() => start(s)} aria-pressed={on} data-klang-start />
          </span>
        </li>
      {/each}
    </ul>
    <div class="len">
      <span class="lab" id="kl-len">{t('How long')}</span>
      <ChipChoice {options} value={minutes} onchange={choose} aria-labelledby="kl-len" data-klang-minutes />
    </div>
  </Section>
</div>

<style>
  /* chips in one line, swiped sideways: no lonely chip in a second row (impeccable 29.12.2026 F5) */
  @media (max-width: 719px) {
    .len :global(.chipc) {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .len :global(.chipc-c) {
      flex: none;
      padding-inline: 10px;
    }
  }
  .kl {
    min-width: 0;
  }
  .lab {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .srow.on {
    background: var(--accent-soft, var(--bg-soft));
  }
  .len {
    display: grid;
    gap: var(--sp-1);
    margin-top: var(--sp-2);
  }
</style>
