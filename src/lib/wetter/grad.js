/**
 * «Wetter-Seite klarer» (Noah 04.12.2026): a temperature range as text. When the low and the high are the same number after
 * rounding, it is one number («5 °C»), never «5–5 °C».
 */
export const degRange = (lo, hi, num = String) => (lo === hi ? `${num(lo)} °C` : `${num(lo)}–${num(hi)} °C`);
