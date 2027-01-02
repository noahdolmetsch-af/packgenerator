<script>
  /**
   * «Neuer Schwung» Packen 3 (block B23 «gezeichnetes Velo mit Taschen», Noah 27.10.2026 «1a 2a 3a» page by page
   * with motion, «danach alle anderen Vorschläge umsetzen»): on the packing day the bike from the side (the shape
   * of RigBike) with every bag of the trip at its place. Each bag fills from below as you pack, a full bag turns
   * green with a tick, the open bag is framed. A tap on a bag opens it, like its tile below.
   * Only bags on the bike: «Wear and carry», «On the bike» and worn bags stay as tiles.
   * The bags in the drawing are a pointer shortcut only: on a phone they are smaller than a 44 px tap target, so
   * they are no buttons; the tiles below are the real buttons (keyboard and screen reader use those).
   * steps: packSteps(); cur: the open step's key; onpick(key).
   * «Gewicht am Velo-Bild» (Noah «1-5a» 19.12.2026, docs/decisions/ux-mutiger.md, trial switch ops.velogewicht): kg { key: '0.6 kg' }
   * (the text of the bag's line below the drawing) puts each bag's weight under it, split (trips.js axleSplit, the one place of that number) adds the front / rear share below the bike.
   */
  import { SLOT } from '../bikes.js';
  import { t } from '../i18n.svelte.js';

  let { steps = [], cur = null, onpick = () => {}, kg = null, split = null } = $props();

  const bags = $derived(steps.filter((s) => SLOT[s.key]?.box && !SLOT[s.key].worn && s.entries.length));
  // the drawing starts just above the highest bag (no empty band on top)
  const top = $derived(Math.max(0, Math.min(60, ...bags.map((s) => SLOT[s.key].box.y - 12))));
  // with weights a bag's label sits under it: the lowest bag may need a little more room at the bottom
  // Impeccable Packen (Noah 02.01.2027 «alles a»): a weight label that would lie on another bag's box or on another label steps down until it is free
  const kgAt = $derived.by(() => {
    if (!kg) return {};
    const out = {};
    const placed = [];
    const rect = (x, y) => ({ l: x - 52, r: x + 52, t: y - 26, b: y + 8 });
    const hit = (a, c) => a.l < c.r && a.r > c.l && a.t < c.b && a.b > c.t;
    for (const s of [...bags].sort((a, c) => SLOT[a.key].box.y - SLOT[c.key].box.y)) {
      const bx = SLOT[s.key].box;
      const x = bx.x + bx.w / 2;
      let y = bx.y + bx.h + 34;
      for (let n = 0; n < 4; n++) {
        const r = rect(x, y);
        const others = bags.filter((o) => o.key !== s.key).map((o) => SLOT[o.key].box);
        if (!others.some((o) => hit(r, { l: o.x, r: o.x + o.w, t: o.y, b: o.y + o.h })) && !placed.some((p) => hit(r, p))) break;
        y += 34;
      }
      placed.push(rect(x, y));
      out[s.key] = y;
    }
    return out;
  });
  const bottom = $derived(kg ? Math.max(420, ...bags.map((s) => (kgAt[s.key] ?? SLOT[s.key].box.y + SLOT[s.key].box.h + 34) + 12)) : 420);
  const share = (s) => (s.entries.length ? s.done / s.entries.length : 0);
</script>

{#if bags.length}
  <svg class="pkbike" viewBox="0 {top} 720 {bottom - top}" role="img" aria-label={t('Your bike with the bags of this trip')} data-pack-bike>
    <g class="frame" aria-hidden="true">
      <circle cx="150" cy="300" r="104" /><circle cx="590" cy="300" r="104" />
      <path d="M150 300 L330 300 L300 140 Z" /><path d="M300 145 L545 128 L560 178 L330 300" /><path d="M560 178 L590 300" />
      <path d="M300 140 L294 112" /><path d="M255 108 L330 108" stroke-width="10" />
      <path d="M545 128 L540 108 L575 102" /><path d="M575 102 L590 92" stroke-width="9" />
      <circle cx="330" cy="300" r="22" />
    </g>
    {#each bags as s (s.key)}
      {@const b = SLOT[s.key].box}
      {@const full = s.done === s.entries.length}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <g class="bag" class:full class:open={s.key === cur} onclick={() => onpick(s.key)} data-bike-bag={s.key} data-bag-name={s.title}>
        <rect class="shell" x={b.x} y={b.y} width={b.w} height={b.h} rx="12" />
        <rect class="fill" x={b.x} y={b.y} width={b.w} height={b.h} rx="12" style:--fill={share(s)} />
        <!-- Paket B (Noah 03.11.2026 «a»): a full bag rolls its top shut (a band along the upper edge) -->
        <rect class="roll" x={b.x} y={b.y} width={b.w} height={Math.min(14, b.h * 0.3)} rx="7" />
        <text class="no num" x={b.x + b.w / 2} y={b.y + b.h / 2 + 8} text-anchor="middle" font-size="26" aria-hidden="true">{full ? '✓' : `${s.done}/${s.entries.length}`}</text>
      </g>
    {/each}
    {#if kg}
      <g aria-hidden="true">
        {#each bags as s (s.key)}
          {@const b = SLOT[s.key].box}
          {#if kg[s.key]}<text class="kg num" x={b.x + b.w / 2} y={kgAt[s.key] ?? b.y + b.h + 34} text-anchor="middle" font-size="28" data-bike-bag-kg={s.key}>{kg[s.key]}</text>{/if}
        {/each}
      </g>
    {/if}
  </svg>
  {#if split}
    <div class="split" data-bike-split>
      <span class="num">{t('front|load')} {split.estimate ? '~' : ''}{split.front} %</span>
      <span class="sbar" aria-hidden="true"><span style:--f={split.front / 100}></span></span>
      <span class="num">{t('rear|load')} {split.estimate ? '~' : ''}{split.rear} %</span>
    </div>
  {/if}
{/if}

<style>
  .pkbike {
    display: block;
    width: 100%;
    max-width: 440px;
    height: auto;
    margin: 4px auto 12px;
  }
  .kg {
    fill: var(--ink-2);
    /* a halo in the page colour keeps the number readable where it crosses a tube of the frame */
    paint-order: stroke;
    stroke: var(--tint, var(--ground));
    stroke-width: 8px;
    stroke-linejoin: round;
    font-family: var(--font-body);
    font-weight: 600;
    pointer-events: none;
  }
  .split {
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: 440px;
    margin: -4px auto 12px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .sbar {
    flex: 1;
    height: 8px;
    border-radius: var(--r-pill);
    background: var(--hi);
    overflow: hidden;
  }
  .sbar span {
    display: block;
    height: 100%;
    width: calc(var(--f) * 100%);
    background: var(--brand);
  }
  .frame {
    fill: none;
    stroke: var(--ink-3);
    stroke-width: 7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .bag {
    cursor: pointer;
    outline: none;
  }
  .shell {
    fill: var(--paper);
    stroke: var(--line-strong);
    stroke-width: 3;
  }
  .fill {
    fill: color-mix(in srgb, var(--hi) 35%, var(--paper));
    transform-box: fill-box;
    transform-origin: bottom;
    transform: scaleY(var(--fill, 0));
  }
  .bag.full .fill {
    fill: color-mix(in srgb, var(--ok) 45%, var(--paper));
  }
  .roll {
    fill: var(--ok);
    transform-box: fill-box;
    transform-origin: top;
    transform: scaleY(0);
    pointer-events: none;
  }
  .bag.full .roll {
    transform: none;
  }
  /* the open bag is framed (its count stayed unreadable on a filled dark bag: the two rules had grown into one) */
  .bag.open .shell {
    stroke: var(--ink);
    stroke-width: 5;
  }
  .no {
    fill: var(--ink);
    font-family: var(--font-body);
    font-weight: 600;
  }
  @media (prefers-reduced-motion: no-preference) {
    .fill {
      transition: transform 450ms ease-out;
      animation: pk-bike 700ms ease-out 120ms backwards;
    }
    .roll {
      transition: transform 450ms cubic-bezier(0.3, 0.9, 0.3, 1);
    }
  }
  @keyframes pk-bike {
    from {
      transform: scaleY(0);
    }
  }
</style>
