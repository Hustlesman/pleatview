// JSON from outside the app (the local API, the server's WebSocket, Home Assistant's pages) is
// parsed here. Electron 45 and older run a V8 older than 16.0, whose JSON parser can corrupt
// memory when it rejects a deeply nested, malformed document (CVE-2026-143945; V8 commit
// c00d450dc609 fixed it, and it reached Node.js 26.15.1 and V8 16.0). Nothing PleatView sends
// nests deeper than six levels, so anything nested deeper than MAX_DEPTH is refused before V8's
// parser sees it. The parser keeps room for 16 open levels before its stack grows, so the limit
// stays there. preload-dashboard.cjs has its own copy of the check: a sandboxed preload can't
// import this file.

export const MAX_DEPTH = 16;

const QUOTE = 0x22;
const BACKSLASH = 0x5c;
const OPENERS = new Set([0x5b, 0x7b]); // [ {
const CLOSERS = new Set([0x5d, 0x7d]); // ] }

/** The deepest nesting of arrays and objects in `text`, counting brackets outside strings only.
 * Stops as soon as it passes `limit`. Malformed text gets a number too; JSON.parse judges it. */
export function nesting(text, limit = Infinity) {
  let level = 0;
  let deepest = 0;
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (inString) {
      if (c === BACKSLASH) i++;
      else if (c === QUOTE) inString = false;
    } else if (c === QUOTE) {
      inString = true;
    } else if (OPENERS.has(c)) {
      level++;
      if (level > deepest) {
        deepest = level;
        if (deepest > limit) return deepest;
      }
    } else if (CLOSERS.has(c)) {
      level--;
    }
  }
  return deepest;
}

/** JSON.parse for outside input: a SyntaxError, without calling V8's parser, for anything nested
 * deeper than MAX_DEPTH. */
export function parseJson(text) {
  if (nesting(text, MAX_DEPTH) > MAX_DEPTH) throw new SyntaxError(`JSON nested deeper than ${MAX_DEPTH} levels`);
  return JSON.parse(text);
}
