import { CHINESE_THEORY_PART_1, CHINESE_MEASURE_WORDS } from './chineseTheoryPart1.js';
import { CHINESE_THEORY_PART_2 } from './chineseTheoryPart2.js';
import {
  CHINESE_THEORY_PART_3,
  CHINESE_CORE_RADICALS,
  CHINESE_CHENGYU_LIST,
  CHINESE_THEORY_QUIZ_BANK
} from './chineseTheoryPart3.js';
import { CHINESE_THEORY_PART_4 } from './chineseTheoryPart4.js';

export const CHINESE_THEORY_DOMAINS = [
  ...CHINESE_THEORY_PART_1,
  ...CHINESE_THEORY_PART_2,
  ...CHINESE_THEORY_PART_3,
  ...CHINESE_THEORY_PART_4
];

export {
  CHINESE_MEASURE_WORDS,
  CHINESE_CORE_RADICALS,
  CHINESE_CHENGYU_LIST,
  CHINESE_THEORY_QUIZ_BANK
};

export const CHINESE_THEORY_STATS = {
  totalDomains: CHINESE_THEORY_DOMAINS.length,
  totalTopics: CHINESE_THEORY_DOMAINS.reduce((acc, d) => acc + d.topics.length, 0),
  totalMeasureWords: CHINESE_MEASURE_WORDS.length,
  totalRadicals: CHINESE_CORE_RADICALS.length,
  totalChengyu: CHINESE_CHENGYU_LIST.length,
  totalQuizzes: CHINESE_THEORY_QUIZ_BANK.length,
  totalTables: CHINESE_THEORY_DOMAINS.reduce(
    (acc, d) => acc + d.topics.filter((t) => Boolean(t.comparisonTable)).length,
    0
  ),
  totalQuickChecks: CHINESE_THEORY_DOMAINS.reduce(
    (acc, d) => acc + d.topics.filter((t) => Boolean(t.quickCheck)).length,
    0
  )
};
