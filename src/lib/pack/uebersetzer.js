/**
 * The translator of the browser (Chrome «Translator API», on the device, free): English → German for the tips of imported lists
 * (Klicktest 4.2). Without it there is no button; the text stays as it is. Nothing is sent to a server.
 */
const PAIR = { sourceLanguage: 'en', targetLanguage: 'de' };

/** true when this browser can translate English into German. */
export async function canTranslate() {
  const T = globalThis.Translator;
  if (!T?.create || !T?.availability) return false;
  try {
    return (await T.availability(PAIR)) !== 'unavailable';
  } catch {
    return false;
  }
}

/** The German text of an English one; throws when the browser cannot. */
export async function toGerman(text) {
  const tr = await globalThis.Translator.create(PAIR);
  try {
    return String(await tr.translate(String(text))).trim();
  } finally {
    tr.destroy?.();
  }
}
