import { ENGLISH_THEORY_PART_1, ENGLISH_IRREGULAR_VERBS } from './englishTheoryPart1.js';
import { ENGLISH_THEORY_PART_2, ENGLISH_PHRASAL_VERBS } from './englishTheoryPart2.js';
import { ENGLISH_THEORY_PART_3, ENGLISH_THEORY_QUIZ_BANK } from './englishTheoryPart3.js';
import { ENGLISH_THEORY_PART_4 } from './englishTheoryPart4.js';

export const ENGLISH_THEORY_DOMAINS = [
  ...ENGLISH_THEORY_PART_1,
  ...ENGLISH_THEORY_PART_2,
  ...ENGLISH_THEORY_PART_3,
  ...ENGLISH_THEORY_PART_4
];

export {
  ENGLISH_IRREGULAR_VERBS,
  ENGLISH_PHRASAL_VERBS,
  ENGLISH_THEORY_QUIZ_BANK
};

export const ENGLISH_THEORY_STATS = {
  totalDomains: ENGLISH_THEORY_DOMAINS.length,
  totalTopics: ENGLISH_THEORY_DOMAINS.reduce((acc, d) => acc + d.topics.length, 0),
  totalIrregularVerbs: ENGLISH_IRREGULAR_VERBS.length,
  totalPhrasalVerbs: ENGLISH_PHRASAL_VERBS.length,
  totalQuizzes: ENGLISH_THEORY_QUIZ_BANK.length,
  totalTables: ENGLISH_THEORY_DOMAINS.reduce(
    (acc, d) => acc + d.topics.filter((t) => Boolean(t.comparisonTable)).length,
    0
  ),
  totalQuickChecks: ENGLISH_THEORY_DOMAINS.reduce(
    (acc, d) => acc + d.topics.filter((t) => Boolean(t.quickCheck)).length,
    0
  )
};
