<script>
  /**
   * v0.59.0 (Baukasten): the temperature bar of a piece of clothing (scale −10 … 35 °C, the global
   * class .tbar of app.css, as in the wardrobe). Without a °C range the class warm / mittel / kalt
   * gives the bar (wardrobe.js tempKey). mark: the trip's range { min, max } as a thin line under the
   * bar on the same scale (at least 12 px wide), so the eye sees at once whether the piece covers the ride.
   * Impeccable Kleider 29.12.2026 F4 (Noah «3a»): the old frame around the bar looked like a «0».
   */
  import { tempKey, barStyle, markStyle } from '../wardrobe.js';
  let { item, mark = null, width = 72 } = $props();
  const fill = $derived(barStyle(tempKey(item)));
  const frame = $derived(markStyle(mark, (12 / width) * 100));
</script>

{#if fill || frame}<span class="tbar tb" style="width:{width}px" aria-hidden="true">{#if fill}<i style={fill}></i>{/if}{#if frame}<b class="mk" style={frame}></b>{/if}</span>{/if}

<style>
  /* the line of the trip's range: a thin line under the bar, never a second colour or a frame around the bar */
  .tb { overflow: visible; margin-bottom: 5px; }
  .mk { position: absolute; top: 9px; height: 3px; border-radius: 2px; background: var(--ink); }
</style>
