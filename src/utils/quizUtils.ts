import { BankMeta, QuestionCategory, QuestionItem, QuizHistoryEntry, ShuffledQuestion } from '../types';
import { DEFAULT_BANK_META, DEFAULT_CATEGORIES } from '../data/teamAndMeta';
import { DEFAULT_QUESTIONS } from '../data/defaultQuestions';

export const STORAGE_KEYS = {
  questions: 'ekonomi_kita_questions_v1',
  categories: 'ekonomi_kita_categories_v1',
  meta: 'ekonomi_kita_bank_meta_v1',
  history: 'ekonomi_kita_quiz_history_v1',
};

/** Fisher-Yates unbiased shuffle */
export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

/** Build randomized quiz session with optional option shuffling */
export function buildShuffledQuiz(
  pool: QuestionItem[],
  count: number,
  shuffleOptions: boolean
): ShuffledQuestion[] {
  const selected = shuffleArray(pool).slice(0, Math.min(count, pool.length));
  return selected.map((q) => {
    const indexed = q.options.map((text, originalIndex) => ({ text, originalIndex }));
    const displayOptions = shuffleOptions ? shuffleArray(indexed) : indexed;
    const correctDisplayIndex = displayOptions.findIndex(
      (opt) => opt.originalIndex === q.correctIndex
    );
    return {
      original: q,
      displayOptions,
      correctDisplayIndex: correctDisplayIndex >= 0 ? correctDisplayIndex : 0,
    };
  });
}

export function loadStoredQuestions(): QuestionItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.questions);
    if (!raw) return DEFAULT_QUESTIONS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback to defaults if corrupted
  }
  return DEFAULT_QUESTIONS;
}

export function saveStoredQuestions(questions: QuestionItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.questions, JSON.stringify(questions));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadStoredCategories(): QuestionCategory[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.categories);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback
  }
  return DEFAULT_CATEGORIES;
}

export function saveStoredCategories(categories: QuestionCategory[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  } catch {
    // Ignore
  }
}

export function loadStoredMeta(): BankMeta {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.meta);
    if (!raw) return DEFAULT_BANK_META;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.bankTitle === 'string') {
      return {
        bankTitle: parsed.bankTitle,
        bankSubtitle: typeof parsed.bankSubtitle === 'string' ? parsed.bankSubtitle : DEFAULT_BANK_META.bankSubtitle,
      };
    }
  } catch {
    // Fallback
  }
  return DEFAULT_BANK_META;
}

export function saveStoredMeta(meta: BankMeta): void {
  try {
    localStorage.setItem(STORAGE_KEYS.meta, JSON.stringify(meta));
  } catch {
    // Ignore
  }
}

export function loadQuizHistory(): QuizHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback
  }
  return [];
}

export function saveQuizHistory(history: QuizHistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history.slice(0, 30)));
  } catch {
    // Ignore
  }
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function generateNextCode(questions: QuestionItem[], prefix = 'KS'): string {
  let maxNum = 0;
  for (const q of questions) {
    if (q.code.startsWith(`${prefix}-`)) {
      const n = parseInt(q.code.slice(prefix.length + 1), 10);
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
