import React from 'react';
import { Play, Languages, RotateCcw, Loader2 } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../constants/languages';

interface ScanControlsProps {
  selectedLanguage: string;
  onLanguageChange: (langCode: string) => void;
  onScanClick: () => void;
  onClearClick: () => void;
  isScanning: boolean;
  hasImage: boolean;
  isCropActive: boolean;
}

export const ScanControls: React.FC<ScanControlsProps> = ({
  selectedLanguage,
  onLanguageChange,
  onScanClick,
  onClearClick,
  isScanning,
  hasImage,
  isCropActive
}) => {
  return (
    <div className="scan-controls-container">
      <div className="control-field language-field">
        <label htmlFor="ocr-language-select" className="field-label">
          <Languages size={16} className="label-icon" />
          <span>Recognition Language</span>
        </label>
        <div className="select-wrapper">
          <select
            id="ocr-language-select"
            value={selectedLanguage}
            onChange={(e) => onLanguageChange(e.target.value)}
            disabled={isScanning || !hasImage}
            className="select-input"
            aria-describedby="lang-help-text"
          >
            <optgroup label="Popular Languages">
              {SUPPORTED_LANGUAGES.filter((l) => l.popular).map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </optgroup>
            <optgroup label="More Languages">
              {SUPPORTED_LANGUAGES.filter((l) => !l.popular).map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </optgroup>
          </select>
        </div>
        <p id="lang-help-text" className="field-hint">
          Language data is downloaded directly into your browser cache. The image never leaves your device.
        </p>
      </div>

      <div className="action-buttons-group">
        <button
          type="button"
          className="btn-clear"
          onClick={onClearClick}
          disabled={isScanning || !hasImage}
          title="Clear current image and scan results"
        >
          <RotateCcw size={16} />
          <span>Clear / New</span>
        </button>

        <button
          type="button"
          className="btn-scan"
          onClick={onScanClick}
          disabled={isScanning || !hasImage}
          aria-live="polite"
        >
          {isScanning ? (
            <>
              <Loader2 size={18} className="spinner" />
              <span>Scanning Text...</span>
            </>
          ) : (
            <>
              <Play size={18} fill="currentColor" />
              <span>{isCropActive ? 'Scan Cropped Area' : 'Scan Full Image'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

