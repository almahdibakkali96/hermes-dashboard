// Word-based pronunciation for the Arabic voiceover (ElevenLabs guesses the vowels of bare words).
// 1. brand/voice-lexicon.json maps bare words (and phrases) to their voweled form; applied to every line.
//    Prefixes و ف ب ل ك and ال/لل are handled, so «والجزر» and «للصيد» find «الجزر» and «الصيد».
//    Phrases win over single words («جزر القمر» = juzur, not «الجزر» = jazr).
//    The lexicon form is used exactly as written (waqf endings); marks are cleaned so no letter carries a
//    repeated or conflicting mark (a doubled shadda once made the voice say "al-mumundu" for «المدّ»).
// 2. lint(): every Arabic word of 2+ letters must carry shakl after the lexicon, or the voiceover stops
//    before spending credits and lists the words (add them to the lexicon or vowel them in the script).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const LEX_FILE = resolve(here, '..', 'voice-lexicon.json');
const HARAKAT = /[ً-ْٰ]/g;            // tanween, fatha…sukun, superscript alif
const WORD = /[ء-غف-ْٰـ]+/g; // Arabic letters + marks + tatweel
export const bare = w => w.replace(HARAKAT, '').replace(/ـ/g, '');

function loadLexicon() {
  const raw = JSON.parse(readFileSync(LEX_FILE, 'utf8'));
  const words = new Map(), phrases = [];
  for (const [k, v] of Object.entries(raw)) {
    if (k.startsWith('_')) continue;                 // comments
    const b = bare(k).trim();
    if (b.includes(' ')) phrases.push([b.split(/\s+/), v.split(/\s+/)]);
    else words.set(b, v);
  }
  phrases.sort((a, b) => b[0].length - a[0].length);
  return { words, phrases };
}

// prefix letters and how they are voweled
const PRE = { 'و': 'وَ', 'ف': 'فَ', 'ب': 'بِ', 'ل': 'لِ', 'ك': 'كَ' };
// The lexicon form wins for the stem. Its ending is waqf (as in the trial the user approved on 2026-11-21), unless the
// script itself puts a vowel or tanween on the last letter («الدَّارِ الْبَيْضَاء»): then that case ending is kept, because a
// waqf form in mid-sentence made the voice invent a vowel («وَالْبَحْر هَادِئ» → "al-bahri"). Merging once produced
// «الْمَدُّّ» (shadda twice, read "al-mumundu"); the shadda is now merged once and cleanMarks drops any repeat.
const TAIL = /([^ً-ْٰ])([ً-ْٰ]*)$/;
const withEnding = (lexForm, token = '') => {
  const sm = token.match(TAIL), m = sm ? sm[2] : '';
  if (!/[ً-ِ]/.test(m)) return lexForm;                 // the script gives no case vowel: keep waqf
  return lexForm.replace(TAIL, (all, ch, lm) => ch + (lm.includes('ّ') || m.includes('ّ') ? 'ّ' : '') + m.replace(/[ّْ]/g, ''));
};

// Clean the marks on every letter: drop repeats (ّّ), keep one short vowel/tanween/sukun, shadda first.
const VOWEL = /[ً-ِْ]/;
export function cleanMarks(text) {
  return text.replace(/([^ً-ْٰ])([ً-ْٰ]+)/g, (all, ch, marks) => {
    const shadda = marks.includes('ّ') ? 'ّ' : '', dagger = marks.includes('ٰ') ? 'ٰ' : '';
    const v = [...marks].filter(c => VOWEL.test(c));
    return ch + shadda + (v.length ? v[v.length - 1] : '') + dagger;
  });
}

// look a token up, peeling up to two prefixes (e.g. «وبالبحر» = و + ب + البحر); «للصيد» = لِ + الصيد
function lookup(token, words) {
  const b = bare(token);
  if (words.has(b)) return withEnding(words.get(b), token);
  for (let i = 0; i < 2; i++) {
    let pre = '', rest = b;
    for (let k = 0; k <= i; k++) {
      if (!PRE[rest[0]] || rest.length < 3) { rest = null; break; }
      pre += PRE[rest[0]]; rest = rest.slice(1);
    }
    if (!rest) continue;
    if (words.has(rest)) return pre + withEnding(words.get(rest), token);
    if (pre.endsWith('لِ') && rest.startsWith('ل') && words.has('ا' + rest)) // لل = لِ + ال
      return pre + withEnding(words.get('ا' + rest).replace(/^ا/, ''), token);
  }
  return null;
}

export function applyLexicon(text, lex = loadLexicon()) {
  // phrases first, on bare tokens
  const toks = [...text.matchAll(WORD)];
  const repl = new Map();                            // token index → replacement ('' = drop, merged into first)
  for (let i = 0; i < toks.length; i++) {
    for (const [pb, pv] of lex.phrases) {
      if (i + pb.length > toks.length) continue;
      const ok = pb.every((w, j) => {
        const t = bare(toks[i + j][0]);
        return t === w || (j === 0 && PRE[t[0]] && t.slice(1) === w);
      });
      if (!ok) continue;
      const first = bare(toks[i][0]), pre = first === pb[0] ? '' : PRE[first[0]];
      pv.forEach((v, j) => repl.set(i + j, (j === 0 ? pre : '') + withEnding(v, toks[i + j][0])));
      i += pb.length - 1; break;
    }
  }
  let out = '', last = 0;
  toks.forEach((m, i) => {
    out += text.slice(last, m.index);
    out += repl.has(i) ? repl.get(i) : (lookup(m[0], lex.words) ?? m[0]);
    last = m.index + m[0].length;
  });
  // joining vowels the lexicon's stand-alone form can't know: «مِنْ» + ال → «مِنَ الْ», «عَنْ» + ال → «عَنِ الْ»
  const JOIN = [['مِنْ', 'مِنَ'], ['عَنْ', 'عَنِ']];
  out = out + text.slice(last);
  for (const [from, to] of JOIN)
    out = out.replace(new RegExp(`(^|[\\s،:…(])((?:[وف]\\u064E)?)${from}(?=\\s+ال)`, 'g'), `$1$2${to}`);
  return cleanMarks(out);
}

// words that still have no shakl at all (1-letter words like و are fine)
export function lint(text) {
  return [...text.matchAll(WORD)].map(m => m[0]).filter(w => bare(w).length >= 2 && !/[ً-ْٰ]/.test(w));
}
