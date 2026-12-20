<script>
  /**
   * «Das Heutebild weiss es» (Probe 3 von «Mutiger bedienen», Noah «1-5a» 19.12.2026, 4a): the drawn landscape takes the place
   * of the date and weather line under the greeting. The sky is the weather of the day, the light is last night (heutelebt.js).
   * One sentence under it; the numbers come on a tap on «Weather» or «Night». Drawn like HeuteBild.svelte, nothing moves.
   * Only while Heute has a weather line (without it the old line stays, with its link to the weather page).
   * A switch in Ich › Darstellung › Zum Ausprobieren (ops.heutelebt).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { heute } from './heute/kontext.js';
  import { phone } from '../media.svelte.js';
  import { strava } from '../strava/client.svelte.js';
  import { loadLight, skyOf, LIGHT_WORD } from './heutelebt.js';
  import { t, tn } from '../i18n.svelte.js';

  const h = heute();
  const lq = $derived(liveQuery(() => loadLight(db, h.today)));
  const light = $derived($lq ?? null);
  const sky = $derived(skyOf(h.now.getHours(), h.wx?.dry === false, light));
  let open = $state(null); // 'wx' | 'night' | null: the one detail line under the picture

  let w = $state(640);
  const W = $derived(Math.max(300, Math.round(w || 640)));
  const H = 150;
  const wave = (amp, base, f, ph) => `M0,${H} ` + Array.from({ length: 41 }, (_, i) => `L${((i / 40) * W).toFixed(1)},${(base - amp * Math.sin(i / f + ph)).toFixed(1)}`).join(' ') + ` L${W},${H} Z`;
  // the sun: after a usual night high and big, after a night under the usual low over the hills (the evening's light)
  const sun = $derived(light === 'short' || light === 'calm' ? { cx: W * 0.8, cy: 76, r: 16 } : light === 'good' ? { cx: W * 0.8, cy: 34, r: 23 } : { cx: W * 0.8, cy: sky === 'morning' || sky === 'evening' ? 70 : 38, r: 19 });
  const STARS = [
    [0.08, 20], [0.19, 46], [0.31, 14], [0.43, 38], [0.55, 18], [0.66, 52], [0.74, 12], [0.9, 40],
  ];
  const toggle = (k) => (open = open === k ? null : k);
  const nightText = $derived(
    light === 'short' ? t('Your sleep last night was under your usual range.') : light === 'calm' ? t('Your HRV today is under your usual range.') : t('Last night is in your usual range.'),
  );
</script>

<div class="lebt" data-heutelebt data-sky={sky} data-light={light ?? 'none'}>
  <!-- the picture itself is hidden from screen readers (aria-hidden svg): this line says what it is; the sentence under it says what it shows -->
  <p class="sr">{t('The picture knows')}: {t("Sky = the day's weather, light = last night.")}</p>
  <div class="bild {sky}" class:bright={light === 'good'} bind:clientWidth={w}>
    <svg viewBox="0 0 {W} {H}" aria-hidden="true" preserveAspectRatio="none">
      {#if sky === 'night'}
        {#each STARS as [x, y] (x)}<circle cx={x * W} cy={y} r="1.3" class="stern" />{/each}
        <circle cx={sun.cx} cy={Math.min(sun.cy, 40)} r="15" class="moon" />
        <circle cx={sun.cx + 7} cy={Math.min(sun.cy, 40) - 3} r="13" class="bite" />
      {:else if sky === 'rain'}
        <g class="cloud"><ellipse cx={W * 0.74} cy="34" rx="34" ry="13" /><ellipse cx={W * 0.74 - 22} cy="40" rx="20" ry="10" /><ellipse cx={W * 0.74 + 24} cy="41" rx="22" ry="10" /></g>
        <g class="drops">{#each [0, 1, 2, 3, 4] as i (i)}<path d="M{W * 0.74 - 30 + i * 15},56 l-3,10" />{/each}</g>
      {:else}
        <circle cx={sun.cx} cy={sun.cy} r={sun.r} class="sun" />
      {/if}
      <path d={wave(16, 82, 5, 0.6)} class="h1" />
      <path d={wave(12, 108, 3.4, 2)} class="h2" />
      <path d="M0,{H} V{H - 8} Q{W * 0.25},{H - 20} {W * 0.5},{H - 12} T{W},{H - 16} V{H} Z" class="h3" />
      <g class="rider" transform="translate({W * 0.1},{H - 24})"><circle cx="0" cy="8" r="7" /><circle cx="28" cy="8" r="7" /><path d="M0 8 L11 8 L17 -4 L23 -4 L28 8 M11 8 L17 -4 M13 -6 h7" /></g>
    </svg>
    <p class="date" data-heutelebt-date>{phone.matches ? h.shortDate : h.dateLine}</p>
    <div class="taps">
      <button type="button" class="ltap" aria-expanded={open === 'wx'} aria-controls="lebt-more" onclick={() => toggle('wx')} data-lebt-tap="wx">{t('Weather')}</button>
      {#if light}<button type="button" class="ltap" aria-expanded={open === 'night'} aria-controls="lebt-more" onclick={() => toggle('night')} data-lebt-tap="night">{t('Night|sleep')}</button>{/if}
    </div>
  </div>
  <p class="satz" data-heutelebt-satz>
    {#if light}<span data-heutelebt-light>{t(LIGHT_WORD[light])}</span>{' '}{/if}<a class="wxa" href="#/wetter" title={t('Weather at your home place')} data-weather-home><span class="sr">{t('Weather at your home place')}: </span><span class="wx" data-weather>{h.wx.text}</span>{' ›'}</a>{#if h.ready}<span aria-hidden="true">{' · '}</span><button type="button" class="wearq" onclick={h.openWear} data-wear-open>{t('What do I wear?')}</button>{/if}{#if strava.changes.length}<span aria-hidden="true">{' · '}</span><span data-strava-questions>{tn(strava.changes.length, '{n} question from Strava', '{n} questions from Strava')}</span>{/if}
  </p>
  {#if open}
    <p class="more" id="lebt-more" data-lebt-more={open}>
      {#if open === 'wx'}
        <span>{h.wx.text}{#if h.wx.hi != null}{' '}<span data-weather-range>{t('↑{hi}° ↓{lo}°', { hi: h.wx.hi, lo: h.wx.lo })}</span>{/if}</span>
        <a href="#/wetter">{t('Weather')}{' ›'}</a>
      {:else}
        <span>{nightText}</span>
        <a href="#/flow/form">{t('Form and recovery')}{' ›'}</a>
      {/if}
    </p>
  {/if}
</div>

<style>
  .lebt {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: var(--w-text);
    margin-top: 4px;
  }
  .bild {
    --a: #cfe6f5;
    --b: #f4e6c8;
    --hill: #7fae8d;
    --ink-on: #10201a;
    --sunc: #f6d676;
    --moonc: #f3efd8;
    --cloudc: #f2f5f7;
    --dropc: #6f8497;
    --grass: #1b3a29;
    position: relative;
    height: 132px;
    overflow: hidden;
    border-radius: var(--radius-card);
    background: linear-gradient(var(--a), var(--b));
    color: var(--ink-on);
  }
  .morning {
    --a: #f6d9b4;
    --b: #fbeedd;
  }
  .evening {
    --a: #c9b8d9;
    --b: #f4c9a0;
    --sunc: #f2a25c;
  }
  .rain {
    --a: #b7c3cc;
    --b: #dde3e7;
  }
  .night {
    --a: #1c2a44;
    --b: #34456a;
    --bitec: #1c2a44;
    --hill: #3f6b50;
    --ink-on: #f0f6f2;
  }
  .bright {
    --sunc: #fbe07a;
  }
  :global(:root[data-theme='dark']) .morning {
    --a: #7a5a3a;
    --b: #a98a63;
  }
  :global(:root[data-theme='dark']) .day {
    --a: #35607f;
    --b: #6f8a99;
  }
  :global(:root[data-theme='dark']) .evening {
    --a: #4a3d63;
    --b: #8a5b46;
  }
  :global(:root[data-theme='dark']) .rain {
    --a: #3c4750;
    --b: #5a666e;
  }
  :global(:root[data-theme='dark']) .morning,
  :global(:root[data-theme='dark']) .day,
  :global(:root[data-theme='dark']) .evening,
  :global(:root[data-theme='dark']) .rain {
    --ink-on: #f0f6f2;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .sun {
    fill: var(--sunc);
  }
  .moon {
    fill: var(--moonc);
  }
  .bite {
    fill: var(--bitec, var(--a));
  }
  .stern {
    fill: var(--moonc);
    opacity: 0.8;
  }
  .cloud ellipse {
    fill: var(--cloudc);
  }
  .drops path {
    fill: none;
    stroke: var(--dropc);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .h1 {
    fill: color-mix(in srgb, var(--hill) 70%, var(--b));
  }
  .h2 {
    fill: color-mix(in srgb, var(--hill) 90%, var(--a));
  }
  .h3 {
    fill: color-mix(in srgb, var(--accent) 70%, var(--grass));
  }
  .rider {
    fill: none;
    stroke: var(--ink-on);
    stroke-width: 2.4;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .date {
    position: absolute;
    left: 14px;
    top: 10px;
    margin: 0;
    font: 600 var(--fs-small) / 1.2 var(--font-body);
  }
  .taps {
    position: absolute;
    right: 10px;
    bottom: 8px;
    display: flex;
    gap: 6px;
  }
  .ltap {
    min-height: var(--tap);
    padding: 0 12px;
    border: 0;
    border-radius: 999px;
    background: color-mix(in srgb, var(--paper) 88%, transparent);
    color: var(--ink);
    font: 600 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .ltap[aria-expanded='true'] {
    outline: 2px solid var(--accent);
  }
  .ltap:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }
  .satz {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .satz [data-heutelebt-light] {
    color: var(--ink);
    font-weight: 600;
  }
  /* the weather and «What do I wear?» as in the date line of Gruss.svelte: quiet links with a taller tap area */
  .wxa,
  .wearq {
    display: inline;
    padding: 12px 0;
    margin: -12px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    text-decoration-color: var(--line-strong);
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .wxa:hover,
  .wearq:hover {
    color: var(--ink);
    text-decoration-color: currentColor;
  }
  .more {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    align-items: baseline;
    font-size: var(--fs-small);
  }
  .more a {
    color: var(--ink);
  }
  @media (min-width: 900px) {
    .bild {
      height: 150px;
    }
  }
</style>
