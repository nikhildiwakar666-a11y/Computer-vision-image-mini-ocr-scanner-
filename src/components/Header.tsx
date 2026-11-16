import React from 'react';
import { Scan, ShieldCheck, HelpCircle } from 'lucide-react';

interface HeaderProps {
  onOpenInfo: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenInfo }) => {
  return (
    <header className="app-header">
      <div className="header-container">
        <div className="brand-group">
          <div className="logo-badge" aria-hidden="true">
            <Scan className="logo-icon" size={22} strokeWidth={2.2} />
          </div>
          <div className="brand-text">
            <div className="title-row">
              <span className="brand-title">Scanly</span>
              <span className="privacy-pill" title="All image processing occurs strictly on your device">
                <ShieldCheck size={13} className="privacy-pill-icon" />
                Private by design
              </span>
            </div>
            <span className="brand-descriptor">Image to text, made simple</span>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn-info"
            onClick={onOpenInfo}
            aria-label="How Scanly works and privacy information"
            title="How Scanly works & Privacy"
          >
            <HelpCircle size={16} />
            <span className="btn-info-text">How It Works</span>
          </button>
        </div>
      </div>
    </header>
  );
};
