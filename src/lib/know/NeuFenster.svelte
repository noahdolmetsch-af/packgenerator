<script>
  /**
   * «Update-Fenster» (Noah 30.11.2026 «1b 2b 3a 4a 5a»): the small door in App.svelte. A few seconds after the start, once per start, it notes
   * a new version (any page, not only Today) and, when the update is not closed and not postponed, opens the window (NeuFensterWindow.svelte,
   * loaded only then). It waits while the person is busy (another window, a tour, a field with the cursor, a recording) and then asks again
   * a few times; it never reloads the app. Rules and pure parts: know/neufenster.js.
   */
  import { onMount } from 'svelte';
  import { db } from '../db.js';

  let open = $state(null); // { entries, update, current }
  const FIRST_MS = 2500;
  const RETRY_MS = 15000;
  const RETRIES = 8;

  onMount(() => {
    let timer;
    let left = RETRIES;
    // the state of the door on <html data-nf>: «checked» (nothing to show), «waiting» (the person is busy, it asks again), «open» (tests wait for it, no timers)
    const mark = (v) => (document.documentElement.dataset.nf = v);
    async function look() {
      try {
        const [m, w, h, d] = await Promise.all([import('./neufenster.js'), import('../whatsnew.js'), import('../holdreload.js'), import('../demo.js')]);
        if (await d.demoState(db)) return mark('checked'); // the playground says nothing about updates
        const current = w.WHATS_NEW[0]?.version;
        if (!current) return mark('checked');
        await m.noteUpdate(db, current);
        const p = m.pending(current);
        if (!p) return mark('checked');
        if (m.busy(document, h.held)) {
          mark('waiting');
          if (left-- > 0) timer = setTimeout(look, RETRY_MS);
          return;
        }
        open = { ...p, current };
        mark('open');
      } catch {
        mark('checked'); // the window is a courtesy: an error here never disturbs the app
      }
    }
    timer = setTimeout(look, FIRST_MS);
    return () => {
      clearTimeout(timer);
      delete document.documentElement.dataset.nf;
    };
  });
</script>

{#if open}
  {#await import('./NeuFensterWindow.svelte') then M}<M.default entries={open.entries} from={open.update.from} current={open.current} onclose={() => (open = null)} />{/await}
{/if}
