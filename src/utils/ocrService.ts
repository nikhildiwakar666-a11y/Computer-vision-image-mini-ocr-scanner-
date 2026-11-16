import Tesseract from 'tesseract.js';
import { OcrProgress, OcrResult } from '../types/ocr';
import { SUPPORTED_LANGUAGES } from '../constants/languages';

function formatOcrStatus(rawStatus: string, languageName: string): string {
  switch (rawStatus) {
    case 'loading tesseract core':
      return 'Loading OCR WebAssembly core engine...';
    case 'initializing tesseract':
      return 'Initializing OCR environment...';
    case 'loading language traineddata':
      return `Downloading ${languageName} OCR data (cached locally)...`;
    case 'loaded language traineddata':
      return `${languageName} model ready`;
    case 'initializing api':
      return 'Configuring recognition model...';
    case 'recognizing text':
      return 'Scanning & extracting text...';
    default:
      if (rawStatus.includes('loading')) {
        return `Loading resources (${rawStatus})...`;
      }
      return rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
  }
}

export async function performOcr(
  imageSource: Blob | string,
  languageCode: string,
  onProgress?: (progress: OcrProgress) => void
): Promise<OcrResult> {
  const startTime = performance.now();
  const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === languageCode);
  const langName = langObj ? langObj.name : languageCode;

  try {
    const { data } = await Tesseract.recognize(
      imageSource,
      languageCode,
      {
        logger: (m) => {
          if (onProgress && m) {
            const rawProgress = typeof m.progress === 'number' ? m.progress : 0;
            // Clamped between 0 and 1
            const clampedProgress = Math.min(Math.max(rawProgress, 0), 1);
            onProgress({
              status: m.status || 'processing',
              progress: clampedProgress,
              message: formatOcrStatus(m.status || 'processing', langName)
            });
          }
        }
      }
    );

    const endTime = performance.now();
    const processingTimeMs = Math.round(endTime - startTime);

    const rawText = data.text || '';
    const cleanText = rawText.trim();

    // Compute lines, words, characters
    const lines = cleanText ? cleanText.split(/\r\n|\r|\n/).filter((l) => l.trim().length > 0) : [];
    const words = cleanText ? cleanText.split(/\s+/).filter(Boolean) : [];
    const charactersCount = cleanText.length;

    // Confidence: Tesseract provides data.confidence (0 - 100)
    const confidence = typeof data.confidence === 'number' ? Math.round(data.confidence) : 0;

    return {
      text: rawText,
      confidence,
      linesCount: lines.length,
      wordsCount: words.length,
      charactersCount,
      processingTimeMs,
      language: langName
    };
  } catch (error) {
    console.error('Tesseract OCR error:', error);
    const errMessage = error instanceof Error ? error.message : String(error);
    throw new Error(
      `OCR processing failed: ${errMessage}. Please verify your network connection (for initial language pack download) or try another image.`
    );
  }
}

