/**
 * «Grosse Backups am Handy» (Noah «3a» 19.12.2026, docs/decisions/backup-in-stuecken.md).
 *
 * A backup of 130-150 MB could not be imported on the phone. `JSON.parse(await file.text())` holds the whole file as one
 * string (two bytes per letter) next to the objects it builds. Here a big file is read in slices of 4 MB and cut into
 * its tables and rows while it is read: every row is parsed on its own, so the memory holds the rows and never the
 * whole text. The result is the same object `JSON.parse` would give (tests/backupstream.test.js compares both).
 * A small file (under BIG) is read the old way.
 */
export const BIG = 16 * 1024 * 1024;
export const SLICE = 4 * 1024 * 1024;

const WS = new Set([' ', '\n', '\r', '\t']);

/**
 * Same result as JSON.parse(await file.text()). Throws a SyntaxError for a broken or cut file, like JSON.parse.
 * `onProgress(part)` gets 0..1 after every slice. `big` and `slice` are for the tests.
 */
export async function readBackupJson(file, { big = BIG, slice = SLICE, onProgress } = {}) {
  if (file.size < big) return JSON.parse(await file.text());
  const dec = new TextDecoder();
  const stack = []; // open containers we build ourselves: { type: 'o' | 'a', val, key, expectKey }
  let result;
  let have = false;
  let ready = false; // a value just ended, so a comma may follow
  let comma = false; // the last token was a comma, so a closing bracket may not follow
  let cap = null; // a piece we cut out as text: { kind: 'key' | 'val', type: 's' | 'c' | 'p', depth, inStr, esc, parts, start }

  const bad = () => new SyntaxError('Unexpected token in backup file');
  const attach = (v) => {
    ready = true;
    comma = false;
    const top = stack[stack.length - 1];
    if (!top) {
      result = v;
      have = true;
    } else if (top.type === 'a') top.val.push(v);
    else top.val[top.key] = v;
  };
  const finish = (text) => {
    const done = cap;
    cap = null;
    const value = JSON.parse(text);
    if (done.kind === 'key') {
      const top = stack[stack.length - 1];
      top.key = value;
      top.expectKey = false;
    } else attach(value);
  };

  function feed(s) {
    const n = s.length;
    let i = 0;
    while (i < n) {
      if (cap) {
        let end = -1; // index after the last char of the piece
        const c0 = cap;
        for (; i < n; i++) {
          const c = s[i];
          if (c0.type === 'p') {
            if (WS.has(c) || c === ',' || c === '}' || c === ']') {
              end = i;
              break;
            }
          } else if (c0.inStr || c0.type === 's') {
            if (c0.esc) c0.esc = false;
            else if (c === '\\') c0.esc = true;
            else if (c === '"') {
              if (c0.type === 's') {
                end = i + 1;
                i++;
                break;
              }
              c0.inStr = false;
            }
          } else if (c === '"') c0.inStr = true;
          else if (c === '{' || c === '[') c0.depth++;
          else if (c === '}' || c === ']') {
            c0.depth--;
            if (c0.depth === 0) {
              end = i + 1;
              i++;
              break;
            }
          }
        }
        if (end < 0) {
          c0.parts.push(s.slice(c0.start));
          c0.start = 0;
          return;
        }
        c0.parts.push(s.slice(c0.start, end));
        finish(c0.parts.join(''));
        continue;
      }
      const c = s[i];
      if (WS.has(c) || c === ':') {
        i++;
        continue;
      }
      if (have) throw bad(); // something after the end of the file's one value
      if (c === ',') {
        if (!ready) throw bad();
        ready = false;
        comma = true;
        const top = stack[stack.length - 1];
        if (top?.type === 'o') top.expectKey = true;
        i++;
        continue;
      }
      if (c === '}' || c === ']') {
        const done = stack.pop();
        if (!done || comma) throw bad();
        attach(done.val);
        i++;
        continue;
      }
      if (c === '{' || c === '[') {
        const depth = stack.length;
        const parent = stack[depth - 1];
        // we build the root, the object «tables» and the table lists ourselves; a row is cut out as text and parsed alone
        const descend = depth === 0 || (depth === 1 && parent.type === 'o' && parent.key === 'tables' && c === '{') || (depth === 2 && parent.type === 'o' && c === '[');
        if (descend) {
          stack.push({ type: c === '{' ? 'o' : 'a', val: c === '{' ? {} : [], key: null, expectKey: c === '{' });
          ready = false;
          comma = false;
          i++;
          continue;
        }
        cap = { kind: 'val', type: 'c', depth: 1, inStr: false, esc: false, parts: [], start: i };
        i++;
        continue;
      }
      if (c === '"') {
        const top = stack[stack.length - 1];
        cap = { kind: top?.type === 'o' && top.expectKey ? 'key' : 'val', type: 's', depth: 0, inStr: false, esc: false, parts: [], start: i };
        i++;
        continue;
      }
      cap = { kind: 'val', type: 'p', depth: 0, inStr: false, esc: false, parts: [], start: i };
    }
    if (cap) {
      cap.parts.push(s.slice(cap.start));
      cap.start = 0;
    }
  }

  for (let pos = 0; pos < file.size; pos += slice) {
    const buf = await file.slice(pos, pos + slice).arrayBuffer();
    feed(dec.decode(buf, { stream: true }));
    onProgress?.(Math.min(1, (pos + slice) / file.size));
  }
  feed(dec.decode());
  if (cap?.type === 'p') finish(cap.parts.join(''));
  if (cap || stack.length || !have) throw new SyntaxError('Unexpected end of JSON input');
  return result;
}
