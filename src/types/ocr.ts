export interface ImageInfo {
  file: File;
  name: string;
  size: number;
  type: string;
  url: string;
  width: number;
  height: number;
}

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
  script?: string;
  popular?: boolean;
}

export interface OcrProgress {
  status: string;
  progress: number; // 0 to 1
  message: string;
}

export interface OcrResult {
  text: string;
  confidence: number;
  linesCount: number;
  wordsCount: number;
  charactersCount: number;
  processingTimeMs: number;
  language: string;
}

export type AspectRatioType = 'free' | '1:1' | '4:3' | '16:9' | 'a4';

export interface TranslationLanguage {
  code: string;
  name: string;
  nativeName: string;
  regional?: boolean;
}

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  fromLang: string;
  toLang: string;
  translatedAt: number;
}
