// Does a question look like a question (a «?», or four words or more)? Its own small file, so the search bar can ask this at the start
// while the help answers (help.js with the how-to texts) load only when the search is first used (thread «App kleiner und schlanker machen», 19.12.2026).
export const isQuestion = (q) => /\?\s*$/.test(String(q ?? '')) || String(q ?? '').trim().split(/\s+/).length >= 4;
