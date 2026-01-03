
export interface TranslationPair {
  english: string;
  arabic: string;
}

export interface ExamQuestion {
  question: string;
  answerHint: string;
}

export interface LectureSection {
  id: string;
  title: TranslationPair;
  content: string;
  keyPoints: TranslationPair[];
  definitions: Array<{ term: TranslationPair; explanation: string }>;
  examQuestions: ExamQuestion[];
  type: 'concept' | 'example' | 'summary';
}

export interface ProcessedLecture {
  mainTitle: TranslationPair;
  summary: string;
  sections: LectureSection[];
}

export enum ContentStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  ERROR = 'ERROR'
}
