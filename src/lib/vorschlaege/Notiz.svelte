<script>
  /**
   * «Note» of a kept tour (Noah «1a und b» 17.12.2026): one free field on the tour page («Rinderhütte only after the snow is gone», «with Marc»).
   * It saves when the field is left (no «Save» button), an empty text removes the note. The note stays with the tour when it leaves the list.
   * value: the note now; onsave(text).
   */
  import { t } from '../i18n.svelte.js';
  import { NOTE_MAX } from './merkliste.js';

  let { value = '', onsave } = $props();
  // svelte-ignore state_referenced_locally
  let text = $state(value);
  $effect(() => {
    text = value;
  });
</script>

<label class="nt" data-vs-note>
  <span class="gl">{t('Your note')}</span>
  <textarea class="inp" rows="2" maxlength={NOTE_MAX} bind:value={text} placeholder={t('For example: only when the snow is gone, with Marc')} onblur={() => text.trim() !== value.trim() && onsave(text)} data-vs-note-text></textarea>
</label>

<style>
  .nt {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 8px 0;
  }
  .nt textarea {
    resize: vertical;
  }
</style>
