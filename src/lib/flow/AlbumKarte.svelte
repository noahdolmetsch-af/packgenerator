<script>
  /**
   * One card of the summit book's album (Noah «1b 2a 3a 4a 5a» 19.12.2026, docs/decisions/gipfelbuch-album.md): your photo
   * (Strava's when you have none, else the mountain drawn in the colours of the day), the temperature of the day and «4×»
   * on the picture; name, height and the day of the first visit below, and at most two stamps (src/lib/gipfelalbum.js).
   * A tap opens the page of the place; the «…» has Change and Delete (rule «Jedes Ding hat ein ⋯»).
   * slot: a place of a collection you do not have yet: grey, with name, height and «I was there».
   */
  import { Check, Thermometer, Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning } from '@lucide/svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { placeWord } from '../gipfelbuch.js';
  import { skyOf } from '../touren/ridewx.js';
  import { t, num, locale } from '../i18n.svelte.js';

  let { card = null, slot = null, verbs = {}, onthere = null } = $props();

  const day = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
  const stampText = (s) =>
    s.kind === 'pass2000' ? t('first 2000 m') : s.kind === 'top' ? t('Highest {year}|gb', { year: s.year }) : s.kind === 'passes' ? t('{n}. pass', { n: s.n }) : s.kind === 'new5' ? t('5 new') : s.kind === 'fog' ? t('Above the fog') : s.kind === 'sunrise' ? t('At sunrise') : t('In winter|gb');
  // the longest word of a name decides how it is set (Noah «1a» 01.01.2027): up to 10 letters as usual, 11 to 13 a size smaller so the whole word stays on one line
  // next to the «…», from 14 letters on a size smaller and only then at a syllable («Glauben-bielen-pass») because no size would fit
  const longest = (name) => Math.max(0, ...String(name ?? '').split(/[\s\-–/]+/).map((w) => [...w].length));
  const href = $derived(card ? `#/flow/gipfelbuch/${encodeURIComponent(card.place.id)}` : '');
  let broken = $state(false);
  // the symbol of the day's weather (visit.wx.code, gipfelwetter.js) as on the Strava page; without one the thermometer
  const ICONS = { sun: Sun, cloudsun: CloudSun, cloud: Cloud, fog: CloudFog, drizzle: CloudDrizzle, rain: CloudRain, snow: CloudSnow, storm: CloudLightning };
  const sky = $derived(skyOf(card?.code ?? null));
  const Sky = $derived(ICONS[sky?.icon] ?? Thermometer);
</script>

{#snippet mountain()}
  <svg class="mt" viewBox="0 0 240 150" preserveAspectRatio="none" aria-hidden="true">
    <path class="far" d="M0 150 L0 104 L36 92 L66 98 L96 80 L140 96 L182 84 L240 100 L240 150 Z" />
    <path class="near" d="M0 150 L0 118 L46 100 L76 74 L112 34 L142 66 L170 56 L210 92 L240 86 L240 150 Z" />
    <path class="snow" d="M100 46 L112 34 L125 48 L118 45 L112 52 L106 44 Z" />
    <rect class="fogb" y="110" width="240" height="40" />
  </svg>
{/snippet}

{#if card}
  <article class="ak" data-gb-card={card.place.name}>
    <a class="pic sky-{card.sky}" {href} tabindex="-1" aria-hidden="true">
      {@render mountain()}
      {#if card.photo && !broken}<img src={card.photo.url} alt="" loading="lazy" referrerpolicy="no-referrer" onerror={() => (broken = true)} />{/if}
      {#if card.temp != null}<span class="tag wx" data-gb-card-temp data-gb-card-sky={sky?.icon ?? null} title={sky ? t(sky.key) : null}><Sky size={14} aria-hidden="true" /><span class="num">{card.temp}°</span></span>{/if}
      {#if card.n > 1}<span class="tag cnt num">{t('{n}×', { n: card.n })}</span>{/if}
    </a>
    <div class="txt">
      <div class="nm">
        <ItemMenu name={card.place.name} {verbs}><a class="name" class:long={longest(card.place.name) >= 11} class:xl={longest(card.place.name) >= 14} {href} data-gb-card-link>{card.place.name}</a></ItemMenu>
      </div>
      <span class="m">{card.place.ele != null ? `${num(card.place.ele)} m · ` : ''}{t(placeWord(card.place))}</span>
      <small>{card.n > 1 ? t('first on {day}', { day: day(card.first) }) : day(card.first)}</small>
      {#if card.stamps.length}<span class="st" data-gb-stamps>{#each card.stamps as s (s.kind)}<i data-gb-stamp={s.kind}>{stampText(s)}</i>{/each}</span>{/if}
    </div>
  </article>
{:else if slot}
  <article class="ak slot" data-gb-slot={slot.name}>
    <div class="pic sky-grey" aria-hidden="true">{@render mountain()}<span class="q">?</span></div>
    <div class="txt">
      <b class="name" class:long={longest(slot.name) >= 11} class:xl={longest(slot.name) >= 14}>{slot.name}</b>
      {#if slot.m}<span class="m num">{num(slot.m)} m</span>{/if}
      {#if onthere}<button type="button" class="btn sm there" onclick={() => onthere(slot)} data-gb-there><Check size={16} aria-hidden="true" />{t('I was there')}</button>{/if}
    </div>
  </article>
{/if}

<style>
  .ak {
    display: flex;
    flex-direction: column;
    min-width: 0;
    border: 1px solid var(--line);
    border-radius: var(--r-3);
    background: var(--paper);
  }
  .pic {
    position: relative;
    display: block;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    /* the corners of the card: the card itself does not clip, so the list of the «…» can open below it */
    border-radius: var(--r-3) var(--r-3) 0 0;
    background: linear-gradient(var(--sky-a), var(--sky-b));
    --sky-a: #5b96dc;
    --sky-b: #bcd7f0;
    --far: #8a9bb0;
    --near: #4f5d6e;
    --snow: #f5f7fa;
    --fogband: rgb(238 240 243 / 0.92);
    --tag-bg: rgb(255 255 255 / 0.92);
    --tag-ink: #1f2328;
  }
  .sky-snow {
    --sky-a: #9fb2c6;
    --sky-b: #e8eef4;
  }
  .sky-fog {
    --sky-a: #a9b6c7;
    --sky-b: #f1d2b4;
  }
  .sky-rain {
    --sky-a: #7d8a99;
    --sky-b: #c9d0d8;
    --near: #555f6b;
  }
  .sky-grey {
    --sky-a: var(--line);
    --sky-b: var(--paper);
    --far: var(--line);
    --near: var(--line-strong);
  }
  .mt {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .far {
    fill: var(--far);
  }
  .near {
    fill: var(--near);
  }
  .snow {
    fill: var(--snow);
  }
  .sky-grey .snow {
    fill: transparent;
  }
  .fogb {
    fill: transparent;
  }
  .sky-fog .fogb {
    fill: var(--fogband);
  }
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .tag {
    position: absolute;
    top: 6px;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 8px;
    border-radius: var(--r-pill);
    background: var(--tag-bg);
    color: var(--tag-ink);
    font: 600 var(--fs-tiny) / 1.4 var(--font-body);
  }
  .wx {
    left: 6px;
  }
  .cnt {
    right: 6px;
  }
  .q {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: var(--ink-3);
    font: 700 var(--fs-section) / 1 var(--font-body);
  }
  .txt {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    min-width: 0;
    padding: var(--sp-2) var(--sp-3) var(--sp-3);
  }
  .nm {
    display: flex;
    width: 100%;
    min-width: 0;
  }
  .nm :global([data-item-menu]) {
    width: 100%;
    justify-content: space-between;
    gap: var(--sp-1);
  }
  .name {
    min-width: 0;
    /* a name breaks only at a space or at its own hyphen, never in the middle of a word (Noah «1a» 01.01.2027); break-word is only the last resort for one word wider than the card */
    hyphens: manual;
    overflow-wrap: break-word;
    color: var(--ink);
    font: 600 var(--fs-body) / 1.25 var(--font-body);
    text-decoration: none;
  }
  .name.long {
    font-size: var(--fs-small);
  }
  .name.xl {
    hyphens: auto;
  }
  a.name:hover {
    text-decoration: underline;
  }
  .m {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  small {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .st {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 4px;
  }
  .st i {
    padding: 1px 7px;
    border: 1px solid var(--hi);
    border-radius: var(--r-pill);
    color: var(--hi);
    font: 600 var(--fs-tiny) / 1.5 var(--font-body);
  }
  .slot {
    border-style: dashed;
    background: transparent;
  }
  .slot .name {
    color: var(--ink-2);
  }
  .there {
    margin-top: var(--sp-1);
  }
</style>
