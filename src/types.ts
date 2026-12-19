export type CategoryId = string;

export type Difficulty = 'Mudah' | 'Sedang' | 'Sulit';

export type QuestionSource = 'utama' | 'pg' | 'kustom';

export interface QuestionCategory {
  id: CategoryId;
  name: string;
  shortName: string;
  description: string;
}

export interface QuestionItem {
  id: string;
  code: string;
  title?: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  categoryId: CategoryId;
  difficulty: Difficulty;
  source: QuestionSource;
  updatedAt: string;
}

export interface ShuffledQuestion {
  original: QuestionItem;
  displayOptions: {
    text: string;
    originalIndex: number;
  }[];
  correctDisplayIndex: number;
}

export interface QuizHistoryEntry {
  id: string;
  date: string;
  totalQuestions: number;
  correctCount: number;
  score: number;
  durationSec: number;
  categoryLabel: string;
}

export interface TeamMember {
  id: string;
  number: string;
  name: string;
  nim: string;
  role: string;
  focus: string;
  avatarUrl?: string;
  avatarType: 'image' | 'svg-anastasya';
}

export interface BankMeta {
  bankTitle: string;
  bankSubtitle: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export type ActiveTab = 'beranda' | 'materi' | 'kuis' | 'bank';
