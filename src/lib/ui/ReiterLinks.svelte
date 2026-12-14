<script>
  /**
   * Eine Reiterzeile aus echten Links («Erinnerungen an einem Ort», Navigationstest 13.12.2026, Vorschlag 6): jede Ansicht hat ihre
   * Adresse, der Tipp ist ein Link (Mittelklick, Adresse kopieren, Zurück-Taste und die Tipp-Zählung der App sehen ihn).
   * Gleiches Aussehen wie die kleine `Seg`-Zeile; die gewählte Ansicht ist gefüllt und trägt `aria-current="page"`.
   * options: [{ key, name, href }] (name schon übersetzt); value: der gewählte Schlüssel.
   */
  let { options = [], value = null, label = '' } = $props();
</script>

<nav class="rl" aria-label={label}>
  {#each options as o (o.key)}
    <a href={o.href} data-key={o.key} aria-current={value === o.key ? 'page' : undefined}>{o.name}</a>
  {/each}
</nav>

<style>
  .rl {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    max-width: 100%;
    padding: 3px;
    border-radius: var(--r-3);
    background: var(--paper-2);
    box-sizing: border-box;
  }
  a {
    flex: 1 1 0;
    min-width: min-content;
    min-height: var(--tap);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px 6px;
    border-radius: var(--r-ctl);
    color: var(--ink-2);
    font: 500 var(--fs-small)/1.2 var(--font-body);
    text-align: center;
    text-decoration: none;
    overflow-wrap: break-word;
  }
  a:hover {
    color: var(--ink);
    background: color-mix(in srgb, var(--paper) 55%, transparent);
  }
  a[aria-current='page'] {
    background: var(--hi);
    color: var(--hi-ink);
    font-weight: 600;
  }
  a:focus-visible {
    outline: var(--focus-ring);
    outline-offset: -2px;
  }
  a[aria-current='page']:focus-visible {
    outline-color: var(--hi-ink);
  }
</style>
