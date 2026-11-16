import React from 'react';
import { Cpu } from 'lucide-react';
import { OcrProgress } from '../types/ocr';

interface OcrProgressBarProps {
  progress: OcrProgress | null;
}

export const OcrProgressBar: React.FC<OcrProgressBarProps> = ({ progress }) => {
  if (!progress) return null;

  const pct = Math.round(progress.progress * 100);

  return (
    <div
      className="progress-card"
      role="status"
      aria-live="polite"
      aria-label={`OCR Processing: ${progress.message} (${pct}%)`}
    >
      <div className="progress-header">
        <div className="progress-status-text">
          <Cpu size={16} className="spinner-subtle" />
          <span className="status-label">{progress.message}</span>
        </div>
        <span className="percentage-badge">{pct}%</span>
      </div>

      <div className="progress-bar-track">
        <div
          className="progress-bar-fill"
          style={{ width: `${Math.max(5, pct)}%` }}
        />
      </div>

      <div className="progress-footer-info">
        <span>Processing client-side with WebAssembly</span>
        <span>Image stays local</span>
      </div>
    </div>
  );
};

