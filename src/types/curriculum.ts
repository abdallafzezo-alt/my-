export type DiagramType =
  | 'erd-symbols'
  | 'erd-1to1-citizen'
  | 'erd-1to1-dept'
  | 'erd-1tom-eng'
  | 'erd-mtom-student'
  | 'palm-anatomy'
  | 'palm-fruit-stages'
  | 'citrus-fruit'
  | 'ai-steps'
  | 'semen-chart'
  | 'cotton-morphology'
  | 'flax-inflorescence'
  | 'crop-profit-calc'
  | 'agri-econ-calc'
  | 'stats-scatter-regression';

export interface ComparisonRow {
  aspect: string;
  leftValue: string;
  rightValue: string;
}

export interface ComparisonMultiColumn {
  label: string;
  tone: 'violet' | 'burgundy' | 'emerald';
}

export interface TextBlock {
  type: 'text';
  heading?: string;
  paragraphs: string[];
}

export interface CalloutBlock {
  type: 'callout';
  variant: 'info' | 'warning' | 'tip';
  title: string;
  content: string;
}

export interface BulletsBlock {
  type: 'bullets';
  heading?: string;
  items: Array<{
    label?: string;
    text: string;
  }>;
}

export interface ComparisonBlock {
  type: 'comparison';
  heading: string;
  leftTitle: string;
  rightTitle: string;
  rows: ComparisonRow[];
}

export interface MultiComparisonBlock {
  type: 'multi-comparison';
  heading: string;
  columns: ComparisonMultiColumn[];
  rows: Array<{
    aspect: string;
    values: string[];
  }>;
}

export interface KeyValueGridBlock {
  type: 'key-value';
  heading?: string;
  items: Array<{
    key: string;
    value: string;
    subtext?: string;
  }>;
}

export interface BilingualEntry {
  en: string;
  ar: string;
  labelEn?: string;
  labelAr?: string;
}

export interface BilingualBlock {
  type: 'bilingual';
  heading?: string;
  headingAr?: string;
  entries: BilingualEntry[];
}

export interface FormulaGridBlock {
  type: 'formulas';
  heading?: string;
  items: Array<{
    title: string;
    formula: string;
    note?: string;
  }>;
}

export interface DiagramBlock {
  type: 'diagram';
  diagramType: DiagramType;
  title: string;
  caption: string;
}

export type ContentBlock =
  | TextBlock
  | CalloutBlock
  | BulletsBlock
  | ComparisonBlock
  | MultiComparisonBlock
  | KeyValueGridBlock
  | BilingualBlock
  | FormulaGridBlock
  | DiagramBlock;

export interface StudyPage {
  id: string;
  pageNumber: number;
  chapterTitle: string;
  title: string;
  subtitle?: string;
  speechText: string;
  blocks: ContentBlock[];
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'tf';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SubjectData {
  id: string;
  title: string;
  englishTitle: string;
  sectionsLabel: string;
  description: string;
  accentColor: 'violet' | 'emerald' | 'burgundy' | 'teal';
  chapters: string[];
  pages: StudyPage[];
  quiz: QuizQuestion[];
}

export interface SubjectProgress {
  readPageIds: string[];
  lastPageId?: string;
  bestQuizScore?: number;
  bestQuizTotal?: number;
}

export type ProgressMap = Record<string, SubjectProgress>;
