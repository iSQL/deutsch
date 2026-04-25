export type QuestionType = 'mcq' | 'fill' | 'match' | 'build';

interface QuestionBase {
  prompt: string;
  hint?: string;
  rule?: string;
}

export interface MCQQuestion extends QuestionBase {
  type: 'mcq';
  options: string[];
  answer: string;
}

export interface FillQuestion extends QuestionBase {
  type: 'fill';
  answer: string;
  accept?: string[];
}

export interface MatchQuestion extends QuestionBase {
  type: 'match';
  pairs: { left: string; right: string }[];
}

export interface BuildQuestion extends QuestionBase {
  type: 'build';
  words: string[];
  answer: string[];
}

export type Question = MCQQuestion | FillQuestion | MatchQuestion | BuildQuestion;

export interface CategoryMeta {
  id: string;
  title: string;
  subtitle: string;
  file: string;
}

export interface Level {
  id: string;
  title: string;
  categories: CategoryMeta[];
}

export interface CategoriesIndex {
  levels: Level[];
}

export interface CategoryBank {
  category: string;
  title: string;
  intro: string;
  questions: Question[];
}

export type LoadedCategory = CategoryMeta & CategoryBank;

export interface MistakeRef {
  prompt: string;
  type: QuestionType;
}

export interface CategoryStats {
  best: number;
  total: number;
}

export interface AppState {
  mistakes: Record<string, MistakeRef[]>;
  stats: Record<string, CategoryStats>;
}

export type MatchAnswer = Record<string, string>;

export type AnswerPayload = string | string[] | MatchAnswer;

export interface ResultEntry {
  question: Question;
  correct: boolean;
  userAnswer: AnswerPayload;
  attempts: number;
}
