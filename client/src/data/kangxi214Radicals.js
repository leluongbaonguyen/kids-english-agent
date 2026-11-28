import { KANGXI_214_PART_1 } from './kangxi214RadicalsPart1.js';
import { KANGXI_214_PART_2 } from './kangxi214RadicalsPart2.js';

export const ALL_214_KANGXI_RADICALS = [
  ...KANGXI_214_PART_1,
  ...KANGXI_214_PART_2
];

export const KANGXI_STROKE_GROUPS = [...new Set(ALL_214_KANGXI_RADICALS.map((r) => r.strokes))].sort((a, b) => a - b);
