import React, { useState } from 'react';
import {
  Play,
  Copy,
  Check,
  Download,
  Trash2,
  Sparkles,
  Search,
  AlertCircle,
  FileCheck,
  Languages,
  Clock,
  BarChart3,
  AlignLeft,
  Loader2,
  FileImage,
  Globe
} from 'lucide-react';
import { OcrProgress, OcrResult } from '../types/ocr';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { OcrProgressBar } from './OcrProgressBar';
import { TranslatePanel } from './TranslatePanel';
import { downloadTextAsPdf } from '../utils/pdfService';

interface OcrResultsProps {
  hasImage: boolean;
  selectedLanguage: string;
  onLanguageChange: (langCode: string) => void;
  onScanClick: () => void;
  isScanning: boolean;
  progress: OcrProgress | null;
  result: OcrResult | null;
  onTextChange: (newText: string) => void;
  onClearResult: () => void;
  isCropActive: boolean;
}

export const OcrResults: React.FC<OcrResultsProps> = ({
  hasImage,
  selectedLanguage,
  onLanguageChange,
  onScanClick,
  isScanning,
  progress,
  result,
  onTextChange,
  onClearResult,
  isCropActive
}) => {
  const [copied, setCopied] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showTranslate, setShowTranslate] = useState(true);

  const handleCopy = async () => {
    if (!result?.text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(result.text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = result.text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setCopyFeedback('Copied to clipboard');
      setTimeout(() => {
        setCopied(false);
        setCopyFeedback(null);
      }, 2500);
    } catch (err) {
      console.error('Failed to copy text: ', err);
      setCopyFeedback('Unable to copy automatically. Please select text manually.');
      setTimeout(() => setCopyFeedback(null), 3000);
    }
  };

  const handleDownload = () => {
    if (!result?.text) return;
    try {
      const blob = new Blob([result.text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `scanly-extracted-text-${dateStr}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download text: ', err);
      alert('Could not download file.');
    }
  };

  const handleDownloadPdf = () => {
    if (!result?.text) return;
    try {
      downloadTextAsPdf(
        result.text,
        `Scanly OCR Extracted Text (${result.language})`,
        'scanly-extracted-text'
      );
    } catch (err) {
      console.error('Failed to export text as PDF:', err);
      alert('Could not generate PDF.');
    }
  };

  const handleCleanWhitespace = () => {
    if (!result?.text) return;
    const cleaned = result.text
      .split('\n')
      .map((line) => line.trim())
      .filter((line, idx, arr) => line.length > 0 || (idx > 0 && arr[idx - 1].length > 0))
      .join('\n');
    onTextChange(cleaned);
  };

  const getConfidenceColor = (conf: number) => {
    if (conf >= 80) return 'confidence-high';
    if (conf >= 55) return 'confidence-medium';
    return 'confidence-low';
  };

  const currentWords = result?.text.trim() ? result.text.trim().split(/\s+/).length : 0;
  const currentChars = result?.text ? result.text.length : 0;
  const isEmptyResult = result ? !result.text || result.text.trim().length === 0 : false;

  return (
    <div className="ocr-panel">
      {/* Top Configuration & Scan Controls */}
      <div className="scan-config-card">
        <div className="scan-config-header">
          <div className="language-selector-wrap">
            <label htmlFor="ocr-lang-select" className="config-label">
              <Languages size={15} className="label-icon" />
              <span>Language</span>
            </label>
            <div className="select-container">
              <select
                id="ocr-lang-select"
                value={selectedLanguage}
                onChange={(e) => onLanguageChange(e.target.value)}
                disabled={isScanning}
                className="select-input"
                aria-describedby="lang-hint"
              >
                <optgroup label="Popular Languages">
                  {SUPPORTED_LANGUAGES.filter((l) => l.popular).map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} ({lang.nativeName})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="All Languages">
                  {SUPPORTED_LANGUAGES.filter((l) => !l.popular).map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} ({lang.nativeName})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          <div className="scan-action-wrap">
            <button
              type="button"
              className="btn-scan-primary"
              onClick={onScanClick}
              disabled={isScanning || !hasImage}
              aria-live="polite"
              title={
                !hasImage
                  ? 'Upload an image first to scan'
                  : isCropActive
                  ? 'Scan the selected cropped region'
                  : 'Scan the full image'
              }
            >
              {isScanning ? (
                <>
                  <Loader2 size={16} className="spinner" />
                  <span>Scanning…</span>
                </>
              ) : (
                <>
                  <Play size={16} fill="currentColor" />
                  <span>{isCropActive ? 'Scan crop area' : 'Scan image'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <p id="lang-hint" className="scan-config-note">
          Tesseract.js downloads language data on demand and caches it locally. Your image is never uploaded.
        </p>

        {/* Live Progress Bar during scanning */}
        {isScanning && progress && (
          <div className="scan-progress-wrapper">
            <OcrProgressBar progress={progress} />
          </div>
        )}
      </div>

      {/* Main Results Section */}
      <div className="results-container">
        {!hasImage && !result && (
          <div className="results-empty-state">
            <div className="empty-icon-wrap">
              <FileImage size={32} className="empty-icon" />
            </div>
            <h3 className="empty-title">No image selected</h3>
            <p className="empty-description">
              Upload a document, screenshot, or receipt on the left to extract its text.
            </p>
          </div>
        )}

        {hasImage && !result && !isScanning && (
          <div className="results-empty-state">
            <div className="empty-icon-wrap">
              <FileCheck size={32} className="empty-icon" />
            </div>
            <h3 className="empty-title">Ready to scan</h3>
            <p className="empty-description">
              Select your language and click <strong>{isCropActive ? 'Scan crop area' : 'Scan image'}</strong> above to recognize text.
            </p>
          </div>
        )}

        {result && (
          <div className="results-content-box">
            {/* Results Header Toolbar */}
            <div className="results-header">
              <div className="results-title-group">
                <span className="results-heading">Recognized text</span>
                <span className="language-badge">{result.language}</span>
              </div>

              <div className="results-actions">
                <button
                  type="button"
                  className={`btn-action btn-translate-toggle ${showTranslate ? 'btn-active-accent' : ''}`}
                  onClick={() => setShowTranslate(!showTranslate)}
                  disabled={isEmptyResult}
                  title="Translate extracted text into Hindi or your regional language"
                  aria-expanded={showTranslate}
                >
                  <Globe size={14} />
                  <span>{showTranslate ? 'Hide Translate' : 'Translate'}</span>
                </button>

                <button
                  type="button"
                  className="btn-action"
                  onClick={() => setShowSearch(!showSearch)}
                  title="Find within text"
                  aria-label="Toggle search bar"
                >
                  <Search size={14} />
                  <span>Find</span>
                </button>

                <button
                  type="button"
                  className="btn-action"
                  onClick={handleCleanWhitespace}
                  disabled={isEmptyResult}
                  title="Remove extra blank lines"
                >
                  <Sparkles size={14} />
                  <span>Clean</span>
                </button>

                <button
                  type="button"
                  className={`btn-action btn-copy ${copied ? 'btn-copied' : ''}`}
                  onClick={handleCopy}
                  disabled={isEmptyResult}
                  title="Copy text to clipboard"
                  aria-live="polite"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>

                <button
                  type="button"
                  className="btn-action"
                  onClick={handleDownload}
                  disabled={isEmptyResult}
                  title="Download as .txt file"
                >
                  <Download size={14} />
                  <span>TXT</span>
                </button>

                <button
                  type="button"
                  className="btn-action btn-primary-action"
                  onClick={handleDownloadPdf}
                  disabled={isEmptyResult}
                  title="Download as formatted PDF document"
                >
                  <Download size={14} />
                  <span>PDF</span>
                </button>

                <button
                  type="button"
                  className="btn-action btn-destructive"
                  onClick={onClearResult}
                  title="Clear recognized text"
                  aria-label="Clear extracted text"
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

            {/* Metrics Bar */}
            <div className="metrics-bar">
              <div className="metric-chip">
                <AlignLeft size={13} className="metric-icon" />
                <span>{currentWords} words</span>
              </div>
              <div className="metric-chip">
                <span>{currentChars} characters</span>
              </div>
              <div className={`metric-chip ${getConfidenceColor(result.confidence)}`}>
                <BarChart3 size={13} className="metric-icon" />
                <span>{result.confidence}% confidence</span>
              </div>
              <div className="metric-chip">
                <Clock size={13} className="metric-icon" />
                <span>{(result.processingTimeMs / 1000).toFixed(2)}s</span>
              </div>
            </div>

            {/* Search Input */}
            {showSearch && (
              <div className="search-bar-inline">
                <Search size={14} className="search-icon" />
                <input
                  type="text"
                  placeholder="Find text..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                  autoFocus
                />
                {searchQuery && (
                  <span className="search-count">
                    {
                      (result.text.match(new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')) || []).length
                    }{' '}
                    found
                  </span>
                )}
              </div>
            )}

            {/* Textarea or Empty Alert */}
            {isEmptyResult ? (
              <div className="empty-ocr-alert" role="alert">
                <AlertCircle size={18} className="alert-icon" />
                <div>
                  <strong>No text detected in this image.</strong>
                  <p className="empty-alert-hint">
                    Check that the text is upright (rotate if needed), high-contrast, and that the selected language matches the document.
                  </p>
                </div>
              </div>
            ) : (
              <div className="textarea-wrapper">
                <textarea
                  className="ocr-textarea"
                  value={result.text}
                  onChange={(e) => onTextChange(e.target.value)}
                  placeholder="Recognized text will appear here..."
                  rows={8}
                  aria-label="Editable recognized text"
                  spellCheck={false}
                />
              </div>
            )}

            {/* Translation Workspace Panel */}
            {showTranslate && !isEmptyResult && (
              <TranslatePanel
                sourceText={result.text}
                ocrLanguageCode={selectedLanguage}
                onClose={() => setShowTranslate(false)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
