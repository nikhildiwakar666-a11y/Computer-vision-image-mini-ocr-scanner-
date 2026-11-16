import { SupportedLanguage } from '../types/ocr';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'eng', name: 'English', nativeName: 'English', popular: true },
  { code: 'hin', name: 'Hindi', nativeName: 'हिन्दी', popular: true },
  { code: 'spa', name: 'Spanish', nativeName: 'Español', popular: true },
  { code: 'fra', name: 'French', nativeName: 'Français', popular: true },
  { code: 'deu', name: 'German', nativeName: 'Deutsch', popular: true },
  { code: 'chi_sim', name: 'Chinese (Simplified)', nativeName: '简体中文', popular: true },
  { code: 'jpn', name: 'Japanese', nativeName: '日本語', popular: true },
  { code: 'ita', name: 'Italian', nativeName: 'Italiano' },
  { code: 'por', name: 'Portuguese', nativeName: 'Português' },
  { code: 'rus', name: 'Russian', nativeName: 'Русский' },
  { code: 'ara', name: 'Arabic', nativeName: 'العربية' }
];

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB limit
export const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
export const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];
