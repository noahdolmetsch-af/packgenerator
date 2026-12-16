<script>
  // «Kurzmenü an der Karte» (Noah 14.12.2026 «1-5a», Punkt 2, docs/decisions/heute-kurzmenue.md): a right click (computer) or a long press (phone) on a part of Heute
  // opens the one menu of the app (ui/itemverbs.js) for THAT part: up, down, to the very top, hide, and «Move …» for the whole window «Arrange Today».
  // One instance for the whole page: Home.svelte mounts it for one part at a time (the list opens at once and is gone when it closes).
  import { onMount } from 'svelte';
  import MoreActions from '../../ui/MoreActions.svelte';
  import { itemActions } from '../../ui/itemverbs.js';
  import { t } from '../../i18n.svelte.js';

  // part: { id, label }; first, last: where the part stands in the list; onup, ondown, ontop, onhide(id); onmore(): the window; onclose()
  let { part, first = false, last = false, onup, ondown, ontop, onhide, onmore, onclose } = $props();
  let menu = $state();
  const name = $derived(t(part.label));
  const actions = $derived(
    itemActions({
      move: { run: () => onmore?.(), explain: 'All parts of Heute in one list, with sizes' },
      up: { run: () => onup?.(part.id), disabled: first },
      down: { run: () => ondown?.(part.id), disabled: last },
      top: { run: () => ontop?.(part.id), disabled: first },
      hide: { run: () => onhide?.(part.id), explain: 'Away from Heute, it comes back in «Arrange Today»' },
    }),
  );
  onMount(() => menu?.show());
</script>

<MoreActions bind:this={menu} quiet sheet title={name} label={t('More for {name}', { name })} {actions} {onclose} />
