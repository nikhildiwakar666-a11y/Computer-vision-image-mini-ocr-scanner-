import React from 'react';
import { X, ShieldCheck, Database, CheckCircle2, AlertTriangle, Cpu, Lock, Globe } from 'lucide-react';
import { MAX_FILE_SIZE_BYTES } from '../constants/languages';
import { formatBytes } from '../utils/imageUtils';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <ShieldCheck size={20} className="modal-icon-shield" />
            <h2 id="modal-title" className="modal-title">
              About Scanly & Privacy
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Privacy Box */}
          <div className="info-box-highlight">
            <h3 className="info-box-title">
              <Lock size={16} />
              Private by Design — 100% In-Browser OCR
            </h3>
            <p>
              Your images, photos, and scanned documents <strong>never leave your device</strong>. No server, remote database, or third-party cloud ever receives your image data. Every pixel is processed locally in your browser’s memory via WebAssembly.
            </p>
          </div>

          <div className="info-section">
            <h4 className="info-section-title">
              <Globe size={16} />
              Regional Language Translation
            </h4>
            <p className="info-section-desc">
              Scanly allows you to understand any scanned document in your regional language (Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Urdu, etc.). When translating, only the extracted text string is sent to the free translation API; your original image stays strictly on your device.
            </p>
          </div>

          <div className="info-section">
            <h4 className="info-section-title">
              <Database size={16} />
              How Language Data Is Handled
            </h4>
            <p className="info-section-desc">
              When you first select an OCR language (e.g. English or Hindi), the OCR library (Tesseract.js) downloads the pre-trained language model file (<code>.traineddata</code>) from the public CDN. Once downloaded, your browser caches it locally so future scans can run without re-downloading.
            </p>
          </div>

          <div className="info-section">
            <h4 className="info-section-title">
              <Cpu size={16} />
              Tips for Best OCR Accuracy
            </h4>
            <ul className="info-tips-list">
              <li>
                <CheckCircle2 size={15} className="tip-bullet" />
                <span><strong>Orient upright:</strong> Use the 90° rotation buttons if the photo was taken sideways or upside-down.</span>
              </li>
              <li>
                <CheckCircle2 size={15} className="tip-bullet" />
                <span><strong>Crop out clutter:</strong> Switch to "Crop Area" to focus strictly on the text paragraph, receipt columns, or document body.</span>
              </li>
              <li>
                <CheckCircle2 size={15} className="tip-bullet" />
                <span><strong>Match the language:</strong> Select Hindi for Devanagari script, English for Latin script, etc., so the correct character glyphs are parsed.</span>
              </li>
              <li>
                <CheckCircle2 size={15} className="tip-bullet" />
                <span><strong>Sharp contrast:</strong> Clear, dark text on an even, light background delivers the highest confidence scores.</span>
              </li>
            </ul>
          </div>

          <div className="info-section">
            <h4 className="info-section-title">
              <AlertTriangle size={16} />
              Supported Specifications
            </h4>
            <p className="info-section-desc">
              • Supported formats: <strong>PNG, JPG, JPEG, and WebP</strong>
              <br />
              • File size limit: <strong>{formatBytes(MAX_FILE_SIZE_BYTES)}</strong>
              <br />
              • Architecture: <strong>React 18 + TypeScript + Vite + Tesseract.js v5 (Wasm)</strong>
            </p>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-modal-primary" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
