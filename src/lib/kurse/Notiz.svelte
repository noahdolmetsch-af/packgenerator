<script>
  /**
   * «Kursblick» Warum ich das beobachte (Noah «1a» 19.12.2026, Idee 30 des Befunds «Kursblick mit vielen neuen Ideen ausbauen»):
   * at the head of the page of a title, one short note of the person's own reason. After twelve months Kursblick asks quietly
   * «Does your reason still hold?»: «Still true» keeps it and asks again in a year, «Change» opens it. The note has the one menu
   * of the app (Change, Delete with Undo). PRIVATE: the setting `kurse.notizen` (leitsatz.js), only on the devices.
   * id: the id of the title (gold, smi or a title of «Märkte»); name: its shown name.
   */
  import { onMount, tick } from 'svelte';
  import { Plus } from '@lucide/svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { NOTIZEN_KEY, NOTIZ_MAX, liesNotizen, setzeNotiz, bestaetigeNotiz, notizFaellig } from './leitsatz.js';
  import { tagKurz } from './format.js';

  let { id, name = '' } = $props();

  let alle = $state.raw({});
  let geladen = $state(false);
  let offen = $state(false);
  let entwurf = $state('');
  let feld = $state(null);

  onMount(async () => {
    try {
      alle = liesNotizen((await db.settings.get(NOTIZEN_KEY))?.value);
    } catch {
      /* nothing saved: no notes yet */
    }
    geladen = true;
  });

  const notiz = $derived(alle[id] ?? null);
  const heute = localDay();
  const faellig = $derived(notizFaellig(notiz, heute));

  async function persist(next) {
    alle = next;
    await db.settings.put({ key: NOTIZEN_KEY, value: JSON.parse(JSON.stringify(next)) }).catch(() => {});
  }
  async function oeffne() {
    entwurf = notiz?.text ?? '';
    offen = true;
    await tick();
    feld?.focus();
  }
  async function speichere(e) {
    e?.preventDefault();
    const prev = alle;
    await persist(setzeNotiz(alle, id, entwurf, heute));
    offen = false;
    if (!entwurf.trim() && prev[id]) offerDone(t('Your reason for {name} is deleted.', { name }), () => persist(prev));
  }
  async function loesche() {
    const prev = alle;
    await persist(setzeNotiz(alle, id, '', heute));
    offerDone(t('Your reason for {name} is deleted.', { name }), () => persist(prev));
  }
  const bestaetige = () => persist(bestaetigeNotiz(alle, id, heute));
</script>

{#if geladen}
  <div class="nz" data-notiz>
    {#if offen}
      <form class="nz-form" onsubmit={speichere}>
        <label for="nz-text">{t('Why I watch this')}</label>
        <textarea id="nz-text" class="inp" rows="3" maxlength={NOTIZ_MAX} bind:value={entwurf} bind:this={feld} placeholder={t('For example: the company I trust most in Switzerland; buy more if it gets cheaper.')} data-notiz-feld></textarea>
        <div class="nz-knoepfe">
          <button type="submit" class="btn hi" data-notiz-save>{t('Save')}</button>
          <button type="button" class="btn" onclick={() => (offen = false)}>{t('Cancel')}</button>
        </div>
      </form>
    {:else if notiz}
      <div class="nz-kopf">
        <p class="nz-etikett">{t('Why I watch this')}</p>
        <ItemMenu name={t('Why I watch this')} verbs={{ rename: oeffne, remove: loesche }} />
      </div>
      <p class="nz-text" data-notiz-text>{notiz.text}</p>
      {#if faellig}
        <div class="nz-frage" role="group" aria-label={t('Does your reason still hold?')} data-notiz-frage>
          <p><b>{t('Does your reason still hold?')}</b> {t('You wrote it on {day}.', { day: tagKurz(notiz.tag) })}</p>
          <div class="nz-knoepfe">
            <button type="button" class="btn hi" onclick={bestaetige} data-notiz-stimmt>{t('Still true')}</button>
            <button type="button" class="btn" onclick={oeffne}>{t('Change|item')}</button>
          </div>
        </div>
      {:else if notiz.tag}
        <p class="muted small">{t('Written on {day}. In a year Kursblick asks whether it still holds.', { day: tagKurz(notiz.tag) })}</p>
      {/if}
    {:else}
      <button type="button" class="nz-neu" onclick={oeffne} data-notiz-neu><Plus size={16} aria-hidden="true" /> {t('Why I watch this')}</button>
    {/if}
  </div>
{/if}

<style>
  .nz {
    display: grid;
    gap: var(--sp-1);
    border-top: 1px solid var(--line);
    padding-top: var(--sp-2);
  }
  .nz p {
    margin: 0;
  }
  .nz-kopf {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .nz-etikett {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .nz-text {
    max-width: var(--w-text);
    white-space: pre-line;
  }
  .nz-form {
    display: grid;
    gap: var(--sp-2);
  }
  .nz-form label {
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .nz-knoepfe {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .nz-frage {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-3);
    border-radius: var(--r-2);
    background: var(--accent-soft);
  }
  .nz-neu {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    justify-self: start;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: inherit;
    cursor: pointer;
  }
  .muted {
    color: var(--ink-2);
  }
  .small {
    font-size: var(--fs-small);
  }
</style>
