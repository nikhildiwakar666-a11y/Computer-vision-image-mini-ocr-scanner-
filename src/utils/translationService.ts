import { TranslationResult } from '../types/ocr';
import { OCR_TO_TRANSLATE_CODE_MAP, TRANSLATION_LANGUAGES } from '../constants/translationLanguages';

const MAX_CACHE_SIZE = 100;
const translationCache = new Map<string, string>();

/** Evict oldest entries when cache exceeds the limit */
function trimCache() {
  while (translationCache.size > MAX_CACHE_SIZE) {
    const firstKey = translationCache.keys().next().value;
    if (firstKey !== undefined) {
      translationCache.delete(firstKey);
    } else {
      break;
    }
  }
}

/**
 * Decodes HTML entities commonly returned by translation APIs
 */
function decodeHtmlEntities(str: string): string {
  const doc = new DOMParser().parseFromString(str, 'text/html');
  return doc.body.textContent || str;
}

/**
 * Maps an OCR language code (e.g., 'eng', 'hin') to an ISO 639-1 code ('en', 'hi')
 */
export function mapOcrCodeToIso(ocrCode: string): string {
  return OCR_TO_TRANSLATE_CODE_MAP[ocrCode] || 'en';
}

/**
 * Splits text into chunks of roughly ~350-400 characters without breaking words
 */
function chunkText(text: string, maxChunkLength = 380): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= maxChunkLength) return [trimmed];

  const paragraphs = trimmed.split('\n');
  const chunks: string[] = [];
  let currentChunk = '';

  for (const para of paragraphs) {
    if (para.length > maxChunkLength) {
      // Split large paragraph by sentences or words
      const words = para.split(' ');
      for (const word of words) {
        if ((currentChunk + ' ' + word).length > maxChunkLength) {
          if (currentChunk.trim()) chunks.push(currentChunk.trim());
          currentChunk = word;
        } else {
          currentChunk = currentChunk ? `${currentChunk} ${word}` : word;
        }
      }
    } else {
      if ((currentChunk + '\n' + para).length > maxChunkLength) {
        if (currentChunk.trim()) chunks.push(currentChunk.trim());
        currentChunk = para;
      } else {
        currentChunk = currentChunk ? `${currentChunk}\n${para}` : para;
      }
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

/**
 * Translates a single text chunk via the MyMemory free API
 */
async function translateChunk(
  chunk: string,
  fromLang: string,
  toLang: string
): Promise<string> {
  const cacheKey = `${fromLang}:${toLang}:${chunk}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!;
  }

  const endpoint = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    chunk
  )}&langpair=${encodeURIComponent(fromLang)}|${encodeURIComponent(toLang)}`;

  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`Translation network error: HTTP ${response.status}`);
  }

  const data = await response.json();

  if (data.responseStatus !== 200 && data.responseStatus !== '200') {
    const detail = data.responseDetails || 'Translation service limit reached';
    throw new Error(detail);
  }

  const rawTranslated = data.responseData?.translatedText || '';
  const decoded = decodeHtmlEntities(rawTranslated);

  translationCache.set(cacheKey, decoded);
  trimCache();
  return decoded;
}

/**
 * Main translation function with text chunking, caching, and error resilience
 */
export async function translateText(
  text: string,
  fromLangIso: string,
  toLangIso: string
): Promise<TranslationResult> {
  const cleanInput = text.trim();
  if (!cleanInput) {
    throw new Error('No text provided to translate.');
  }

  if (fromLangIso === toLangIso) {
    return {
      originalText: cleanInput,
      translatedText: cleanInput,
      fromLang: fromLangIso,
      toLang: toLangIso,
      translatedAt: Date.now()
    };
  }

  const chunks = chunkText(cleanInput);
  const translatedChunks: string[] = [];

  for (const chunk of chunks) {
    if (!chunk.trim()) continue;
    const translated = await translateChunk(chunk, fromLangIso, toLangIso);
    translatedChunks.push(translated);
  }

  const fullTranslation = translatedChunks.join('\n\n');

  return {
    originalText: cleanInput,
    translatedText: fullTranslation,
    fromLang: fromLangIso,
    toLang: toLangIso,
    translatedAt: Date.now()
  };
}

export function getLanguageName(code: string): string {
  const lang = TRANSLATION_LANGUAGES.find((l) => l.code === code);
  return lang ? `${lang.name} (${lang.nativeName})` : code.toUpperCase();
}
