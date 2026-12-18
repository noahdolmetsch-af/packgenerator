/**
 * The backup file picked in the welcome window («Your data is missing › Load backup») waits here until Me › Data and
 * backup opens: it reads the file like a picked one (preview first, nothing is replaced before the tap). One file, taken once.
 */
let held = null;
export const holdBackupFile = (file) => {
  held = file ?? null;
};
export const takeBackupFile = () => {
  const f = held;
  held = null;
  return f;
};
