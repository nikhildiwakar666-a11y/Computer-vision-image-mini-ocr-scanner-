import { TranslationLanguage } from '../types/ocr';

export const TRANSLATION_LANGUAGES: TranslationLanguage[] = [
  // Regional Indian Languages
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', regional: true },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', regional: true },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', regional: true },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', regional: true },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', regional: true },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', regional: true },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', regional: true },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', regional: true },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', regional: true },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', regional: true },

  // Major International Languages
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' }
];

export const OCR_TO_TRANSLATE_CODE_MAP: Record<string, string> = {
  eng: 'en',
  hin: 'hi',
  spa: 'es',
  fra: 'fr',
  deu: 'de',
  chi_sim: 'zh',
  jpn: 'ja',
  ita: 'it',
  por: 'pt',
  rus: 'ru',
  ara: 'ar'
};
