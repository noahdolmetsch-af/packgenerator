<script>
  /**
   * «Zwei grosse Wege» (Noah «1-5a» 02.01.2027, Frage 1a, `docs/decisions/touren-zwei-wege.md`): Touren beginnt mit den zwei Türen
   * in eine Tour: «Neue Tour» (ich weiss, was ich will) und «Vorschläge» (zeig mir etwas). Die dritte Tür («ich habe schon etwas»:
   * Link, GPX, Vorlage) steht im Fenster «Neue Tour». Jeder Weg hat hier genau einen Knopf; der Knopf «Neue Tour» im Kopf von
   * «Geplant» gibt es darum nicht mehr. Die Knöpfe behalten ihre Kennungen (`data-plan-new`).
   */
  import { Plus, Compass } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { openNew } from '../nav.js';
</script>

<nav class="zw" aria-label={t('Two ways to a tour')} data-zwei-wege>
  <button type="button" class="weg neu" onclick={() => openNew('list')} aria-label={t('New trip')} aria-describedby="zw-neu" data-plan-new data-weg="neu">
    <span class="wk"><Plus size={20} aria-hidden="true" /><b>{t('New trip')}</b></span>
    <small id="zw-neu">{t('You know where to go')}</small>
  </button>
  <a class="weg vor" href="#/trips/vorschlaege" aria-label={t('Suggestions|tab')} aria-describedby="zw-vor" data-weg="vorschlaege" data-to-vorschlaege>
    <span class="wk"><Compass size={20} aria-hidden="true" /><b>{t('Suggestions|tab')}</b></span>
    <small id="zw-vor">{t('Tours picked for you')}</small>
  </a>
</nav>

<style>
  .zw {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--sp-3);
    max-width: var(--w-text);
    margin: 0 0 var(--sp-4);
  }
  .weg {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    min-width: 0;
    padding: var(--sp-3) var(--sp-4);
    border: 1px solid var(--line-strong);
    border-radius: var(--r-3);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
  }
  .weg.neu {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .weg.neu:hover {
    background: var(--hi-hover);
  }
  .weg:hover {
    box-shadow: var(--shadow-1);
  }
  .weg:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .wk {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-width: 0;
  }
  .wk :global(svg) {
    flex: none;
  }
  .wk b {
    font: 700 var(--fs-card) / 1.25 var(--font-body);
  }
  small {
    font-size: var(--fs-small);
    line-height: 1.3;
  }
  .vor small {
    color: var(--ink-2);
  }
  @media (max-width: 700px) {
    .zw {
      gap: var(--sp-2);
      margin-bottom: var(--sp-3);
    }
    .weg {
      padding: var(--sp-2) var(--sp-3);
    }
  }
</style>
