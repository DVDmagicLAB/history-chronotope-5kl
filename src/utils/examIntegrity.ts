const CYRILLIC_LETTERS = ['А', 'Б', 'В', 'Г', 'Д', 'Е'];

function fnv1aHash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computeShuffleSeed(uid?: string): string {
  if (!uid) return 'STANDARD';
  const hashHex = fnv1aHash(`chronotope_2026_${uid}`).toString(16).toUpperCase().padStart(8, '0');
  return `V-${hashHex}`;
}

export function seededShuffle<T>(items: readonly T[], seedKey: string): T[] {
  const result = [...items];
  const rand = mulberry32(fnv1aHash(seedKey));
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function stripLeadingCyrillicPrefix(text: string): string {
  return text.replace(/^[АБВГДЕ]\)\s+/u, '');
}

export function stripQ2LeadingLetter(text: string): string {
  return text.replace(/^[АБВГ]\.\s+/u, '');
}

export function shuffleLabeledChoices(
  options: readonly { val: string; label: string }[],
  uid: string | undefined,
  questionKey: string
): { val: string; label: string }[] {
  if (!uid) return [...options];
  const shuffled = seededShuffle(options, `${uid}:${questionKey}`);
  return shuffled.map((opt, idx) => {
    const letter = CYRILLIC_LETTERS[idx] || String(idx + 1);
    return {
      val: opt.val,
      label: `${letter}) ${stripLeadingCyrillicPrefix(opt.label)}`,
    };
  });
}

export function shuffleSelectOptions(
  options: readonly { val: string; text: string }[],
  uid: string | undefined,
  questionKey: string,
  relabelCyrillic = false
): { val: string; text: string }[] {
  if (!uid || options.length <= 2) return [...options];
  const placeholder = options.find((o) => o.val === '');
  const choices = options.filter((o) => o.val !== '');
  const shuffled = seededShuffle(choices, `${uid}:${questionKey}`).map((opt, idx) => {
    if (!relabelCyrillic) return opt;
    const letter = CYRILLIC_LETTERS[idx] || String(idx + 1);
    return {
      val: opt.val,
      text: `${letter}) ${stripLeadingCyrillicPrefix(opt.text)}`,
    };
  });
  return placeholder ? [placeholder, ...shuffled] : shuffled;
}

export function getInitialQ2Order(uid?: string): string[] {
  const base = ['A', 'B', 'C', 'D'];
  if (!uid) return base;
  const shuffled = seededShuffle(base, `${uid}:q2_init`);
  // Guarantee an untouched empty exam always scores 0 auto-points on Q2 (neither first === 'C' nor last === 'A')
  if (shuffled[0] === 'C') {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }
  if (shuffled[3] === 'A') {
    [shuffled[2], shuffled[3]] = [shuffled[3], shuffled[2]];
  }
  return shuffled;
}

export function formatAwayDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  if (safe < 60) return `${safe} с`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem > 0 ? `${mins} хв ${rem} с` : `${mins} хв`;
}
