<script>
  /**
   * «Mehr Uhren» (Noah «4a» 13.12.2026): the hourglasses and the funny clocks of a session. One component draws them all from the
   * fraction of the time that has run (`frac`, 0 … 1): hourglass (classic, slim, round, wooden: the sand follows the volume of the
   * glass, src/lib/medglass.js), snail (crawls to the flag), candle (burns down), bathtub (fills, the duck rises), plant (grows and
   * blooms), breath (a circle that grows and shrinks, in 4 s and out 6 s). The time itself is drawn by the caller under the picture.
   * `mini`: a small still picture for the choice (no motion). Colours only from the tokens of app.css.
   */
  import { glassOutline, sandPaths, GLASS_SHAPES } from '../../medglass.js';
  import { t } from '../../i18n.svelte.js';

  let { view = 'glass', frac = 0, flowing = false, uid = 'x', mini = false } = $props();
  const go = $derived(flowing && !mini);
  const pct = $derived(Math.round(frac * 100));
  const glassId = $derived(view === 'glass-slim' ? 'slim' : view === 'glass-round' ? 'round' : 'classic');
  const outline = $derived(glassOutline(glassId));
  const sand = $derived(sandPaths(glassId, frac));
  const half = $derived(GLASS_SHAPES[glassId].max + 10);
  const clampN = (x) => Math.min(1, Math.max(0, x));
  // snail: from the left to the flag
  const sx = $derived(24 + frac * 142);
  // candle: the body shrinks from 128 to 4 high; the flame stays on top, gone when the candle is burnt
  const candleH = $derived(Math.max(4, 128 * (1 - frac)));
  // bathtub: the water rises from the floor of the tub to near the rim, the duck sits on it
  const waterY = $derived(96 - frac * 58);
  // plant: the stem grows from the pot, leaves open one after the other, the flower at the end
  const stemTop = $derived(160 - 118 * frac);
  const LEAVES = [0.12, 0.3, 0.5, 0.7];
</script>

  {#if view.startsWith('glass')}
    <svg class="cf" class:mini data-face={view} viewBox="0 0 124 200" role="img" aria-label={t('Hourglass: {n} % of the time has run', { n: pct })}>
      <defs><clipPath id="cf-{uid}"><path d={outline} /></clipPath></defs>
      {#if view === 'glass-wood'}
        <rect class="post" x="4" y="6" width="7" height="188" rx="3" />
        <rect class="post" x="113" y="6" width="7" height="188" rx="3" />
      {/if}
      <path class="gin" d={outline} />
      <g clip-path="url(#cf-{uid})">
        {#if sand.top}<path class="sand" d={sand.top} />{/if}
        {#if sand.bottom}<path class="sand" d={sand.bottom} />{/if}
      </g>
      {#if go && frac > 0 && frac < 1}<line class="stream" x1="62" y1="98" x2="62" y2={sand.streamTo} />{/if}
      <path class="gout" d={outline} />
      <rect class={view === 'glass-wood' ? 'cap wood' : 'cap'} x={62 - half} y="2" width={2 * half} height="10" rx="5" />
      <rect class={view === 'glass-wood' ? 'cap wood' : 'cap'} x={62 - half} y="188" width={2 * half} height="10" rx="5" />
    </svg>
  {:else if view === 'snail'}
    <svg class="cf" class:mini data-face={view} viewBox="0 0 200 130" role="img" aria-label={t('Snail: {n} % of the time has run', { n: pct })}>
      <line class="ground" x1="12" y1="106" x2="188" y2="106" />
      {#if frac > 0.01}<line class="slime" x1="16" y1="106" x2={sx - 24} y2="106" />{/if}
      <g class="flagpost"><line x1="184" y1="106" x2="184" y2="62" /><path d="M184 62 L170 69 L184 76 Z" /></g>
      <g class="snail" class:crawl={go} style:transform="translate({sx}px, 0px)">
        <path class="body" d="M-30 106 Q-30 92 -14 92 L18 92 Q28 92 30 84 Q32 76 36 78 Q38 84 34 92 Q40 96 36 106 Z" />
        <line class="stalk" x1="32" y1="82" x2="34" y2="68" />
        <line class="stalk" x1="37" y1="84" x2="42" y2="70" />
        <circle class="eye" cx="34" cy="67" r="2.6" />
        <circle class="eye" cx="42" cy="69" r="2.6" />
        <circle class="shell" cx="-4" cy="78" r="22" />
        <circle class="swirl" cx="-4" cy="78" r="14" />
        <circle class="swirl" cx="-4" cy="78" r="7" />
      </g>
    </svg>
  {:else if view === 'candle'}
    <svg class="cf" class:mini data-face={view} viewBox="0 0 120 200" role="img" aria-label={t('Candle: {n} % of the time has run', { n: pct })}>
      <ellipse class="plate" cx="60" cy="192" rx="42" ry="6" />
      <rect class="wax" x="42" y={190 - candleH} width="36" height={candleH} rx="3" />
      {#if frac > 0.05 && frac < 1}<path class="drip" d="M42 {190 - candleH + 2} q-4 10 -1 16 q4 3 4 -6 z" />{/if}
      <line class="wick" x1="60" y1={190 - candleH} x2="60" y2={190 - candleH - 10} />
      {#if frac < 1}
        <g class="flame" class:flicker={go} style:transform="translate(60px, {190 - candleH - 10}px)">
          <path class="f1" d="M0 0 C-12 -14 -6 -26 0 -40 C6 -26 12 -14 0 0 Z" />
          <path class="f2" d="M0 -2 C-5 -9 -2 -16 0 -22 C2 -16 5 -9 0 -2 Z" />
        </g>
      {:else}
        <path class="smoke" class:rise={go} d="M60 {190 - candleH - 10} q-8 -10 0 -18 q8 -8 0 -18" />
      {/if}
    </svg>
  {:else if view === 'bath'}
    <svg class="cf" class:mini data-face={view} viewBox="0 0 200 130" role="img" aria-label={t('Bathtub: {n} % of the time has run', { n: pct })}>
      <defs><clipPath id="cb-{uid}"><path d="M30 38 H170 V86 Q170 104 150 104 H50 Q30 104 30 86 Z" /></clipPath></defs>
      <path class="tubin" d="M30 38 H170 V86 Q170 104 150 104 H50 Q30 104 30 86 Z" />
      <g clip-path="url(#cb-{uid})"><rect class="bwater" x="20" y={waterY} width="160" height="90" /></g>
      <g class="duck" class:bob={go} style:transform="translate(100px, {Math.min(waterY, 96) - 12}px)">
        <ellipse class="dbody" cx="0" cy="6" rx="17" ry="11" />
        <circle class="dbody" cx="12" cy="-8" r="9" />
        <path class="beak" d="M20 -9 L29 -6 L20 -3 Z" />
        <circle class="deye" cx="14" cy="-10" r="1.8" />
      </g>
      <path class="tub" d="M24 32 H176 Q180 32 180 36 V86 Q180 110 152 110 H48 Q20 110 20 86 V36 Q20 32 24 32 Z M30 38 V86 Q30 104 50 104 H150 Q170 104 170 86 V38 Z" fill-rule="evenodd" />
      <rect class="foot" x="38" y="110" width="14" height="10" rx="3" />
      <rect class="foot" x="148" y="110" width="14" height="10" rx="3" />
    </svg>
  {:else if view === 'plant'}
    <svg class="cf" class:mini data-face={view} viewBox="0 0 120 200" role="img" aria-label={t('Plant: {n} % of the time has run', { n: pct })}>
      <path class="stem" d="M60 162 Q{60 + 6 * Math.sin(frac * 6)} {(162 + stemTop) / 2} 60 {stemTop}" />
      {#each LEAVES as t0, i (i)}
        {@const s = clampN((frac - t0) / 0.14)}
        {#if s > 0}
          {@const y = 162 - 118 * t0}
          {@const dir = i % 2 ? -1 : 1}
          <path class="leaf" d="M60 {y} q{dir * 26 * s} {-16 * s} {dir * 34 * s} {-4 * s} q{-dir * 14 * s} {16 * s} {-dir * 34 * s} {4 * s} z" />
        {/if}
      {/each}
      {#if frac >= 0.9}
        {@const b = clampN((frac - 0.9) / 0.1)}
        <g class="flower" style:transform="translate(60px, {stemTop}px) scale({0.3 + 0.7 * b})">
          {#each [0, 72, 144, 216, 288] as a (a)}<ellipse class="petal" cx="0" cy="-11" rx="6" ry="10" transform="rotate({a})" />{/each}
          <circle class="heart" cx="0" cy="0" r="6" />
        </g>
      {/if}
      <path class="pot" d="M36 162 H84 L78 196 H42 Z" />
      <rect class="potrim" x="32" y="158" width="56" height="8" rx="3" />
    </svg>
  {:else if view === 'breath'}
    <svg class="cf" class:mini data-face={view} viewBox="0 0 200 200" role="img" aria-label={t('Breath: {n} % of the time has run', { n: pct })}>
      <circle class="btrack" cx="100" cy="100" r="92" />
      <circle class="bprog" cx="100" cy="100" r="92" stroke-dasharray="{frac * 578} 578" transform="rotate(-90 100 100)" />
      <g class="orb" class:breathe={go} class:rest={!go}>
        <circle class="bcircle" cx="100" cy="100" r="64" />
      </g>
      {#if !mini}
        <text class="word in" class:on={go} x="100" y="106" text-anchor="middle">{t('Breathe in')}</text>
        <text class="word out" class:on={go} x="100" y="106" text-anchor="middle">{t('Breathe out')}</text>
      {/if}
    </svg>
  {/if}

<style>
  .cf {
    display: block;
    width: auto;
    height: min(42dvh, 300px);
    margin: 12px 0 8px;
  }
  :global(.wide) .cf {
    height: min(38dvh, 420px); /* 1440×800: «Pause» and «Beenden» stay fully inside */
  }
  .cf.mini {
    height: 64px;
    margin: 0;
  }
  .cf[data-face='snail'],
  .cf[data-face='bath'] {
    height: auto;
    width: min(100%, 360px);
    max-height: min(42dvh, 300px);
  }
  .cf[data-face='breath'] {
    height: min(40dvh, 300px);
  }
  .cf.mini[data-face='snail'],
  .cf.mini[data-face='bath'] {
    width: 88px;
    height: 64px;
    max-height: none;
  }
  .cf.mini[data-face='breath'] {
    height: 64px;
  }
  .gin {
    fill: var(--paper);
  }
  .gout {
    fill: none;
    stroke: var(--accent);
    stroke-width: 3;
  }
  .sand {
    fill: var(--l2);
  }
  .stream {
    stroke: var(--l2);
    stroke-width: 3;
    stroke-dasharray: 4 3;
    animation: sand-run 0.6s linear infinite;
  }
  @keyframes sand-run {
    to {
      stroke-dashoffset: -7;
    }
  }
  .cap {
    fill: var(--ink);
  }
  .cap.wood,
  .post {
    fill: var(--warn);
  }
  .ground {
    stroke: var(--line-strong);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .slime {
    stroke: var(--l3);
    stroke-opacity: 0.45;
    stroke-width: 4;
    stroke-linecap: round;
  }
  .flagpost line {
    stroke: var(--ink-2);
    stroke-width: 2.5;
  }
  .flagpost path {
    fill: var(--hi);
  }
  .snail {
    transition: transform 1s linear;
  }
  .body {
    fill: var(--ink-3);
  }
  .shell {
    fill: var(--l2);
    stroke: var(--ink-2);
    stroke-width: 2;
  }
  .swirl {
    fill: none;
    stroke: var(--ink-2);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .stalk {
    stroke: var(--ink-3);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .eye {
    fill: var(--ink);
  }
  .crawl .body {
    animation: squish 1.6s ease-in-out infinite;
    transform-origin: 0 106px;
  }
  @keyframes squish {
    50% {
      transform: scaleX(1.06) scaleY(0.97);
    }
  }
  .plate {
    fill: var(--line-strong);
  }
  .wax {
    fill: var(--paper-2);
    stroke: var(--line-strong);
    stroke-width: 2;
  }
  .drip {
    fill: var(--paper-2);
    stroke: var(--line-strong);
    stroke-width: 1.5;
  }
  .wick {
    stroke: var(--ink);
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  .f1 {
    fill: var(--l2);
  }
  .f2 {
    fill: var(--hi);
  }
  .flame {
    transform-box: fill-box;
  }
  .flicker .f1,
  .flicker .f2 {
    transform-origin: 0 0;
    animation: flick 0.9s ease-in-out infinite alternate;
  }
  @keyframes flick {
    from {
      transform: scale(1, 1) rotate(-2deg);
    }
    to {
      transform: scale(0.93, 1.07) rotate(2deg);
    }
  }
  .smoke {
    fill: none;
    stroke: var(--ink-3);
    stroke-width: 3;
    stroke-linecap: round;
    stroke-opacity: 0.5;
  }
  .smoke.rise {
    animation: smoke-up 2.4s ease-out infinite;
  }
  @keyframes smoke-up {
    from {
      transform: translateY(6px);
      opacity: 1;
    }
    to {
      transform: translateY(-10px);
      opacity: 0;
    }
  }
  .tubin {
    fill: var(--paper);
  }
  .bwater {
    fill: var(--l3);
    fill-opacity: 0.45;
  }
  .tub {
    fill: var(--ink-3);
  }
  .foot {
    fill: var(--ink-2);
  }
  .dbody {
    fill: var(--l2);
    stroke: var(--ink-2);
    stroke-width: 1.5;
  }
  .beak {
    fill: var(--hi);
  }
  .deye {
    fill: var(--ink);
  }
  .duck.bob {
    animation: bob 2.4s ease-in-out infinite;
  }
  @keyframes bob {
    50% {
      translate: 0 -3px;
    }
  }
  .stem {
    fill: none;
    stroke: var(--ok);
    stroke-width: 5;
    stroke-linecap: round;
  }
  .leaf {
    fill: var(--ok);
    fill-opacity: 0.85;
    stroke: var(--ok);
    stroke-width: 1.5;
  }
  .petal {
    fill: var(--hi-soft);
    stroke: var(--hi);
    stroke-width: 1.5;
  }
  .heart {
    fill: var(--l2);
  }
  .pot {
    fill: var(--hi);
  }
  .potrim {
    fill: var(--hi-bright);
  }
  .btrack {
    fill: none;
    stroke: var(--line);
    stroke-width: 4;
  }
  .bprog {
    fill: none;
    stroke: var(--accent);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .bcircle {
    fill: var(--accent);
    fill-opacity: 0.28;
    stroke: var(--accent);
    stroke-width: 3;
  }
  .orb {
    transform-origin: 100px 100px;
    transform-box: view-box;
  }
  .orb.rest {
    transform: scale(0.85);
  }
  .orb.breathe {
    animation: breathe 10s ease-in-out infinite;
  }
  /* in 4 s, out 6 s */
  @keyframes breathe {
    0% {
      transform: scale(0.55);
    }
    40% {
      transform: scale(1.38);
    }
    100% {
      transform: scale(0.55);
    }
  }
  .word {
    fill: var(--ink);
    font: 600 var(--fs-body) var(--font-body);
    opacity: 0;
  }
  .word.in.on {
    animation: w-in 10s linear infinite;
  }
  .word.out.on {
    animation: w-out 10s linear infinite;
  }
  @keyframes w-in {
    0% {
      opacity: 1;
    }
    38% {
      opacity: 1;
    }
    42%,
    100% {
      opacity: 0;
    }
  }
  @keyframes w-out {
    0%,
    38% {
      opacity: 0;
    }
    42% {
      opacity: 1;
    }
    96% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .stream,
    .crawl .body,
    .flicker .f1,
    .flicker .f2,
    .smoke.rise,
    .duck.bob,
    .orb.breathe,
    .word.on {
      animation: none;
    }
    .stream {
      stroke-dasharray: none;
    }
    .orb.breathe {
      transform: scale(0.85);
    }
    .word.in.on {
      opacity: 1;
    }
  }
</style>
