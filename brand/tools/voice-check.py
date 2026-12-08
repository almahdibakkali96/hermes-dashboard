"""Listen to voice lines with a local Whisper model and report words the voice garbled.

Usage: voice-check.py <jobs.json>   where jobs.json = [{"file": "line-3.mp3", "text": "<the voweled line sent to TTS>"}, ...]
Prints JSON: [{"file", "heard", "issues": [{"kind", "expected", "heard"}]}].
Runs offline with the faster-whisper model cached by the Lemo-Opuscar setup (brand/Lemo/lemo-opuscar/.venv).
Whisper writes Arabic without short vowels, so this catches garbled or missing words (e.g. «الْمَدّ» read as
"al-mumundu" was heard as «المُمُندُ»), not a wrong short vowel inside a correct word: those still need the lexicon.
"""
import difflib, json, re, sys

HARAKAT = re.compile('[ً-ْٰـ]')
PUNCT = re.compile(r'[^ء-ي0-9٠-٩\s]')  # keep digits (Latin and Arabic-Indic): Whisper writes spoken numbers as digits


def norm(w):
    w = HARAKAT.sub('', w)
    w = PUNCT.sub('', w)
    w = re.sub('[أإآٱ]', 'ا', w)
    w = re.sub('[ؤئ]', 'ء', w)
    # Whisper often writes emphatic letters as their plain pair (يصطاد → يستاد, القاروص → القاروس): not a voice error
    w = w.translate(str.maketrans('صطضظ', 'ستدذ'))
    return w.replace('ة', 'ه').replace('ى', 'ي').strip()


LATIN = re.compile(r'[A-Za-z]')
LAT = '§'  # stands for a word Whisper wrote in Latin letters (آب ستور → "App Store", آيفون → "iPhone")


def words(text):
    # a Latin-script word becomes a placeholder instead of vanishing, so «آبْ سْتُور» heard as "App Store" isn't "missing"
    return [n for n in ((LAT if LATIN.search(w) else norm(w)) for w in text.split()) if n]


def latin(got):
    return bool(got) and all(g == LAT for g in got)


def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def compare(expected, heard):
    issues = []
    sm = difflib.SequenceMatcher(None, expected, heard, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == 'equal':
            continue
        exp, got = expected[i1:i2], heard[j1:j2]
        if latin(got):  # the voice said a foreign name and Whisper spelled it in Latin letters: not a voice error
            continue
        if op == 'replace' and len(exp) == len(got):
            for e, g in zip(exp, got):
                if any(ch.isdigit() for ch in g):  # whisper writes spoken numbers as digits (عشر → 10)
                    continue
                # one letter off is usually spelling (ظهرا / ظهره); two or more is a different or garbled word
                if lev(e, g) >= 2 and not (e.replace('ال', '', 1) == g or g.replace('ال', '', 1) == e):
                    issues.append({'kind': 'garbled', 'expected': e, 'heard': g})
        elif op in ('replace', 'delete'):
            if any(ch.isdigit() for g in got for ch in g):  # a spoken number written as digits (ألفين وسبعة وعشرين → ٢٠٢٧)
                continue
            # whisper sometimes splits or joins words: compare the joined strings before calling it garbled
            if lev(''.join(exp), ''.join(got)) >= 2:
                issues.append({'kind': 'garbled' if got else 'missing', 'expected': ' '.join(exp), 'heard': ' '.join(got)})
        elif op == 'insert' and sum(len(g) for g in got) >= 3:
            issues.append({'kind': 'extra', 'expected': '', 'heard': ' '.join(got)})
    return issues


def main():
    jobs = json.load(open(sys.argv[1], encoding='utf-8'))
    from faster_whisper import WhisperModel
    try:
        model = WhisperModel('medium', device='cpu', compute_type='int8')
    except RuntimeError as e:  # low memory on a busy PC (mkl_malloc): the small model still catches garbled words
        print(f'voice-check: medium model failed ({e}); using small', file=sys.stderr)
        model = WhisperModel('small', device='cpu', compute_type='int8')
    out = []
    for job in jobs:
        segs, _ = model.transcribe(job['file'], language='ar', beam_size=5, vad_filter=False)
        heard = ' '.join(s.text.strip() for s in segs)
        out.append({'file': job['file'], 'heard': heard, 'issues': compare(words(job['text']), words(heard))})
    print(json.dumps(out, ensure_ascii=False))


if __name__ == '__main__':
    main()
