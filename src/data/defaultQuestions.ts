import { QuestionItem } from '../types';
import { QUESTIONS_PG_PART1 } from './questionsPgPart1';
import { QUESTIONS_PG_PART2 } from './questionsPgPart2';
import { QUESTIONS_UTAMA } from './questionsUtama';

export const DEFAULT_QUESTIONS: QuestionItem[] = [
  ...QUESTIONS_UTAMA,
  ...QUESTIONS_PG_PART1,
  ...QUESTIONS_PG_PART2,
];
