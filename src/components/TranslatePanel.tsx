import React, { useState } from 'react';
import {
  Globe,
  ArrowRight,
  Copy,
  Check,
  Download,
  Trash2,
  Loader2,
  AlertCircle,
  Shield,
  Sparkles
} from 'lucide-react';
import { TranslationResult } from '../types/ocr';
import { TRANSLATION_LANGUAGES, OCR_TO_TRANSLATE_CODE_MAP } from '../constants/translationLanguages';
import { translateText, getLanguageName } from '../utils/translationService';
import { downloadTextAsPdf } from '../utils/pdfService';

interface TranslatePanelProps {
  sourceText: string;
  ocrLanguageCode: string;
  onClose?: () => void;
}

export const TranslatePanel: React.FC<TranslatePanelProps> = ({
  sourceText,
  ocrLanguageCode,
  onClose
}) => {
  const defaultSourceIso = OCR_TO_TRANSLATE_CODE_MAP[ocrLanguageCode] || 'en';
  const [fromLang, setFromLang] = useState<string>(defaultSourceIso);
  const [toLang, setToLang] = useState<string>('hi'); // Hindi default
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translationResult, setTranslationResult] = useState<TranslationResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      setErrorMessage('No extracted text available to translate.');
      return;
    }

    setIsTranslating(true);
    setErrorMessage(null);

    try {
      const res = await translateText(sourceText, fromLang, toLang);
      setTranslationResult(res);
    } catch (err) {
      console.error('Translation error:', err);
      const msg = err instanceof Error ? err.message : 'Translation request failed.';
      setErrorMessage(
        `${msg}. Please verify your internet connection and try again.`
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const handleCopy = async () => {
    if (!translationResult?.translatedText) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(translationResult.translatedText);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = translationResult.translatedText;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setCopyFeedback('Translation copied to clipboard!');
      setTimeout(() => {
        setCopied(false);
        setCopyFeedback(null);
      }, 2500);
    } catch (err) {
      console.error('Copy translation failed:', err);
      setCopyFeedback('Failed to copy. Please select manually.');
      setTimeout(() => setCopyFeedback(null), 3000);
    }
  };

  const handleDownload = () => {
    if (!translationResult?.translatedText) return;
    try {
      const blob = new Blob([translationResult.translatedText], {
        type: 'text/plain;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `scanly-translation-${toLang}-${dateStr}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download translation failed:', err);
      alert('Could not download translated file.');
    }
  };

  const handleDownloadPdf = () => {
    if (!translationResult?.translatedText) return;
    try {
      const targetLangName = getLanguageName(toLang);
      downloadTextAsPdf(
        translationResult.translatedText,
        `Scanly Translation — ${targetLangName}`,
        `scanly-translation-${toLang}`
      );
    } catch (err) {
      console.error('Download translation as PDF failed:', err);
      alert('Could not generate translated PDF file.');
    }
  };

  const handleSwapLanguages = () => {
    setFromLang(toLang);
    setToLang(fromLang);
    setTranslationResult(null);
  };

  return (
    <div className="translate-panel-card" role="region" aria-label="Text Translation Workspace">
      {/* Header */}
      <div className="translate-card-header">
        <div className="translate-title-row">
          <Globe size={18} className="translate-globe-icon" />
          <h3 className="translate-panel-title">Translate Extracted Text</h3>
          <span className="badge-regional">Regional & World Languages</span>
        </div>
        {onClose && (
          <button
            type="button"
            className="btn-text-subtle"
            onClick={onClose}
            title="Close translation panel"
          >
            Hide
          </button>
        )}
      </div>

      {/* Language Pickers & Action Row */}
      <div className="translate-control-row">
        <div className="translate-lang-group">
          <label htmlFor="translate-from-select" className="translate-label">
            From:
          </label>
          <select
            id="translate-from-select"
            value={fromLang}
            onChange={(e) => {
              setFromLang(e.target.value);
              setTranslationResult(null);
            }}
            disabled={isTranslating}
            className="translate-select"
          >
            {TRANSLATION_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name} ({lang.nativeName})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn-swap-lang"
          onClick={handleSwapLanguages}
          disabled={isTranslating}
          title="Swap source and target languages"
          aria-label="Swap languages"
        >
          <ArrowRight size={15} />
        </button>

        <div className="translate-lang-group">
          <label htmlFor="translate-to-select" className="translate-label">
            To:
          </label>
          <select
            id="translate-to-select"
            value={toLang}
            onChange={(e) => {
              setToLang(e.target.value);
              setTranslationResult(null);
            }}
            disabled={isTranslating}
            className="translate-select"
          >
            <optgroup label="Regional Indian Languages">
              {TRANSLATION_LANGUAGES.filter((l) => l.regional).map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </optgroup>
            <optgroup label="International Languages">
              {TRANSLATION_LANGUAGES.filter((l) => !l.regional).map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <button
          type="button"
          className="btn-translate-cta"
          onClick={handleTranslate}
          disabled={isTranslating || !sourceText.trim()}
          title="Translate recognized text"
        >
          {isTranslating ? (
            <>
              <Loader2 size={15} className="spinner" />
              <span>Translating…</span>
            </>
          ) : (
            <>
              <Sparkles size={15} />
              <span>Translate</span>
            </>
          )}
        </button>
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div className="alert-box alert-error" role="alert">
          <AlertCircle size={16} className="alert-icon" />
          <div className="alert-content">
            <span className="alert-title">Translation Note: </span>
            {errorMessage}
          </div>
        </div>
      )}

      {/* Result Section */}
      {translationResult && (
        <div className="translation-output-box">
          <div className="translation-output-header">
            <span className="translation-target-badge">
              Translated into: {getLanguageName(translationResult.toLang)}
            </span>
            <div className="translation-actions">
              <button
                type="button"
                className={`btn-action btn-copy ${copied ? 'btn-copied' : ''}`}
                onClick={handleCopy}
                title="Copy translated text"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>

              <button
                type="button"
                className="btn-action"
                onClick={handleDownload}
                title="Download translation as .txt file"
              >
                <Download size={14} />
                <span>TXT</span>
              </button>

              <button
                type="button"
                className="btn-action btn-primary-action"
                onClick={handleDownloadPdf}
                title="Download translation as PDF document"
              >
                <Download size={14} />
                <span>PDF</span>
              </button>

              <button
                type="button"
                className="btn-action btn-destructive"
                onClick={() => setTranslationResult(null)}
                title="Clear translation"
                aria-label="Clear translation"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          {copyFeedback && (
            <div className="toast-notification" role="status" aria-live="polite">
              {copyFeedback}
            </div>
          )}

          <textarea
            className="translated-textarea"
            value={translationResult.translatedText}
            readOnly
            rows={6}
            aria-label="Translated text output"
            placeholder="Translation will appear here…"
          />
        </div>
      )}

      {/* Privacy note */}
      <div className="translate-privacy-strip">
        <Shield size={13} className="privacy-strip-icon" />
        <span>
          <strong>Privacy note:</strong> Extracted text string is sent to the free translation API. Your image never leaves your browser.
        </span>
      </div>
    </div>
  );
};
