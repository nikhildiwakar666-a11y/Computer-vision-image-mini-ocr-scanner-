import React, { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { UploadCloud, Camera, FolderOpen, Image as ImageIcon, AlertCircle, Sparkles, Lock } from 'lucide-react';
import { validateImageFile, formatBytes } from '../utils/imageUtils';
import { MAX_FILE_SIZE_BYTES } from '../constants/languages';

interface UploadDropzoneProps {
  onImageSelected: (file: File) => void;
  onSampleRequested: (type: 'english' | 'bilingual') => void;
  disabled?: boolean;
}

export const UploadDropzone: React.FC<UploadDropzoneProps> = ({
  onImageSelected,
  onSampleRequested,
  disabled = false
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleProcessFile = (file: File) => {
    setErrorMessage(null);
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Invalid file');
      return;
    }
    onImageSelected(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFile(e.target.files[0]);
    }
    // Reset file input so user can pick the same file again if desired
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const triggerCameraInput = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    cameraInputRef.current?.click();
  };

  return (
    <div className="upload-container">
      <div
        className={`dropzone ${isDragOver ? 'dropzone-active' : ''} ${disabled ? 'dropzone-disabled' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerFileInput();
          }
        }}
        tabIndex={disabled ? -1 : 0}
        role="button"
        aria-label="Upload an image to scan. Click or drag and drop a file."
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png, image/jpeg, image/jpg, image/webp"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          disabled={disabled}
        />

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          disabled={disabled}
        />

        <div className="dropzone-icon-bubble">
          <UploadCloud className="dropzone-main-icon" size={32} />
        </div>

        <div className="dropzone-text-group">
          <p className="dropzone-heading">
            Drag and drop an image, or click to upload
          </p>
          <p className="dropzone-subtext">
            Supports PNG, JPG, JPEG, and WebP (up to {formatBytes(MAX_FILE_SIZE_BYTES)})
          </p>
        </div>

        <div className="dropzone-actions" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="btn-browse-primary"
            onClick={triggerFileInput}
            disabled={disabled}
          >
            <FolderOpen size={16} />
            <span>Browse images</span>
          </button>

          <button
            type="button"
            className="btn-camera"
            onClick={triggerCameraInput}
            disabled={disabled}
            title="Take a photo directly with your camera"
          >
            <Camera size={16} />
            <span>Take photo</span>
          </button>
        </div>

        <div className="dropzone-privacy-note">
          <Lock size={12} className="privacy-lock-icon" />
          <span>Images stay in your browser and are never uploaded to a server</span>
        </div>
      </div>

      {errorMessage && (
        <div className="alert-box alert-error" role="alert">
          <AlertCircle size={18} className="alert-icon" />
          <div className="alert-content">
            <span className="alert-title">Cannot use image: </span>
            {errorMessage}
          </div>
        </div>
      )}

      {/* Quick Sample Selector */}
      <div className="sample-presets">
        <span className="sample-label">
          <Sparkles size={14} className="sample-sparkle" />
          Or try a sample document:
        </span>
        <div className="sample-buttons">
          <button
            type="button"
            className="btn-sample"
            onClick={() => onSampleRequested('english')}
            disabled={disabled}
          >
            <ImageIcon size={14} />
            English Receipt
          </button>
          <button
            type="button"
            className="btn-sample"
            onClick={() => onSampleRequested('bilingual')}
            disabled={disabled}
          >
            <ImageIcon size={14} />
            Hindi & English Notice
          </button>
        </div>
      </div>
    </div>
  );
};
