// «BewusstseinsSchule» ausblenden und wieder zeigen (Noah 21.12.2026): nur eine Einstellung, keine Daten der Person.
import { db } from '../db.js';
import { putSetting } from '../flowdb.js';
import { t } from '../i18n.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { BS_KEY, BS_NAME } from '../bewusstseinsschule.js';

export const showBs = () => putSetting(db, BS_KEY, null);

export async function hideBs() {
  await putSetting(db, BS_KEY, { off: true });
  offerDone(t('«{name}» hidden. You can show it again under Meditation › More › Links.', { name: BS_NAME }), showBs);
}
