<script module>
  // «Heute neu» A: one personal sentence; the idea for today moved into «Up now»
  export const slot = 'gruss';
  export const order = 40;
  export const show = (h) => !!h.sentence;
</script>

<script>
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<p class="say" data-say>{#each h.sentence as p, i (i)}{#if i}{' '}{/if}{#if p.to}<a class="jump" href={`#${p.to}`} data-say-jump onclick={(e) => h.jumpTo(e, p.to)}>{p.text}</a>{:else}<span class:hi={p.hi}>{p.text}</span>{/if}{/each}</p>

<style>
  .say {
    margin: 6px 0 0;
    max-width: 60ch;
    font: 650 var(--fs-sub) / 1.4 var(--font-body);
    color: var(--ink);
    text-wrap: pretty;
  }
  .say .jump {
    position: relative;
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .say .jump::after {
    content: '';
    position: absolute;
    inset: -14px -6px;
  }
  .say .hi {
    color: var(--hi);
  }
</style>
