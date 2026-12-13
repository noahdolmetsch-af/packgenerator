<script>
  /**
   * «Das Velo zeigt seine Pflege» (Noah 03.11.2026 «b», Paket C idea 22): a small drawn bike in the app's colours.
   * look: 'clean' (sparkles), 'normal' (nothing added), 'dusty' (specks of dust), 'web' (dust and a cobweb at the wheel).
   * The picture is decoration with a text next to it, so it is hidden from screen readers (aria-hidden).
   * The change fades in over half a second; «Reduce motion» on the device switches that off.
   * art (Noah «1-5a» 13.12.2026, Idee 3): the drawing fits the bike: 'road' (thin tyres, drop bar), 'gravel' (wider tyres, flared bar),
   * 'hardtail' (thick tyres, flat bar, suspension fork), 'full' (as the hardtail, plus the rear shock). veloart.js artOf gives it.
   */
  let { look = 'normal', art = 'road' } = $props();
  // the outer radius of the wheel stays 40, the tyre grows inwards
  const TYRE = { road: 5, gravel: 7, hardtail: 9, full: 9 };
  const tw = $derived(TYRE[art] ?? 5);
  const wr = $derived(40 - (tw - 5) / 2);
</script>

<svg class="velo" data-look={look} data-art={art} viewBox="0 0 300 150" aria-hidden="true" focusable="false">
  <g class="frame" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="62" cy="98" r={wr} stroke-width={tw} /><circle cx="238" cy="98" r={wr} stroke-width={tw} />
    {#if art === 'gravel'}
      <path d="M62 98 L114 98 L148 54 L214 54 L238 98 M114 98 L148 54 M148 54 L170 98 L114 98 M170 98 L238 98 M140 40 L160 40 M214 54 L208 36 C206 28 230 26 232 36 C234 46 224 50 220 47" />
    {:else if art === 'hardtail'}
      <path d="M62 98 L120 98 L148 56 L208 56 M120 98 L208 56 M148 56 L172 98 L120 98 M142 38 L148 56 M132 38 L154 38 M208 56 L202 34 M188 34 L216 34" /><path d="M208 56 L238 98" stroke-width="8" />
    {:else if art === 'full'}
      <path d="M62 98 L120 98 L148 56 L208 56 M120 98 L172 98 L148 56 M142 38 L148 56 M132 38 L154 38 M208 56 L202 34 M188 34 L216 34 M120 98 L166 70" /><path d="M208 56 L238 98 M150 80 L182 62" stroke-width="8" /><circle cx="166" cy="70" r="5" fill="currentColor" />
    {:else}
      <path d="M62 98 L112 98 L150 52 L214 52 L238 98 M112 98 L150 52 M150 52 L170 98 L112 98 M170 98 L238 98 M142 38 L162 38 M214 52 L206 32 L226 32" />
    {/if}
  </g>
  <g class="dust" fill="currentColor"><circle cx="30" cy="132" r="5" /><circle cx="86" cy="142" r="4" /><circle cx="128" cy="118" r="5" /><circle cx="206" cy="136" r="5" /><circle cx="262" cy="140" r="4" /><circle cx="176" cy="74" r="3.5" /><circle cx="52" cy="84" r="3" /><circle cx="250" cy="70" r="3.5" /></g>
  <g class="web" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M112 98 L128 56 M112 98 L150 70 M112 98 L100 56 M121 78 Q136 84 142 72 M116 88 Q132 94 144 84" /></g>
  <g class="shine" fill="var(--accent)"><path d="M40 40 l5 11 11 5 -11 5 -5 11 -5 -11 -11 -5 11 -5z" /><path d="M262 44 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" /><path d="M150 14 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3z" /></g>
</svg>

<style>
  .velo {
    display: block;
    width: 100%;
    max-width: 180px;
    height: auto;
    color: var(--ink);
  }
  .dust,
  .web,
  .shine {
    opacity: 0;
  }
  .dust,
  .web {
    color: var(--ink-2);
  }
  .velo[data-look='dusty'] .dust,
  .velo[data-look='web'] .dust,
  .velo[data-look='web'] .web,
  .velo[data-look='clean'] .shine {
    opacity: 1;
  }
  @media (prefers-reduced-motion: no-preference) {
    .dust,
    .web,
    .shine {
      transition: opacity 500ms var(--ease-out);
    }
  }
</style>
