<script>
  /**
   * The note «Step n done» of the first steps (Noah 22.10.2026 H31; «5a» 07.12.2026): one calm card that sticks above the
   * tab bar. Its button goes straight to the next step (gear, then the new trip), not back to Heute and its card.
   * Used by the bike page (step 1) and the gear page (step 2).
   */
  let { title, sub, label, onrun, onclose = null } = $props();
</script>

<div class="firstnext card" role="status" data-first-next>
  <span><b>{title}</b><small>{sub}</small></span>
  <button type="button" class="btn hi sm" onclick={() => (onclose?.(), onrun())} data-first-next-go>{label}</button>
</div>

<style>
  .firstnext { position: sticky; bottom: calc(var(--tabbar-h, 64px) + 12px); z-index: 5; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; margin: 12px 0; }
  .firstnext span { display: flex; flex-direction: column; }
  .firstnext small { color: var(--ink-2); }
</style>
