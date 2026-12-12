<script module>
  // «Abschnitte» as a calm line (Noah «d» 08.12.2026, impeccable-Test Heute; before it floated as a button after scrolling and covered «Nicht jetzt»,
  // «Backup fällig» and «Weiter mit Losfahren»): right under the greeting and the chips, it scrolls away with the content. «Heute» in the bottom bar
  // brings it back. Order 0: before «Frage des Moments» (1) and «Letzte Aktivität» (2).
  export const slot = 'gruss';
  export const order = 0;
  export const show = (h) => h.ready && !h.editing && !h.emptyDevice;
</script>

<script>
  import Abschnitte from '../../../ui/Abschnitte.svelte';
  import { t } from '../../../i18n.svelte.js';

  // The parts of the page the line lists (it skips the ones that are not on the page today).
  const SECTIONS_HOME = [
    { key: 'la', label: t('Last activity'), sel: '#la-h' },
    { key: 'hk', label: t('Tick off today'), sel: '#hk-h' },
    { key: 'ir', label: t('Never tried|ideas'), sel: '#ir-h' },
    { key: 'gk', label: t('Yesterday'), sel: '#gk-h' },
    { key: 'zk', label: t('Goals'), sel: '#zk-h' },
    { key: 'wk', label: t('This week'), sel: '#wk-h' },
    { key: 'bd', label: t('Your body today'), sel: '#bd-h' },
    { key: 'mt', label: t('My tour'), sel: '#mt-h' },
    { key: 'bl', label: t('Your balance'), sel: '#bl-h' },
  ];
</script>

<Abschnitte sections={SECTIONS_HOME} />
