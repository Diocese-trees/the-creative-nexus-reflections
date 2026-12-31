import wordBank from '../data/words.json';

export function pickRandomWord(previous = '') {
  const pool = wordBank.words.filter((w) => w !== previous);
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

export const ALL_REFLECTION_WORDS = wordBank.words;
export const SEED_NOUNS = wordBank.seedNouns;
