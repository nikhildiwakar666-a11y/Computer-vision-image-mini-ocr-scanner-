import React, { useRef, useState, useEffect, ChangeEvent } from 'react';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import {
  RotateCw,
  RotateCcw,
  Crop as CropIcon,
  Maximize2,
  RefreshCw,
  FileImage,
  FolderSync,
  Trash2,
  Info,
  Download,
  ChevronDown,
  Check,
  FileText,
  Loader2
} from 'lucide-react';
import { ImageInfo, AspectRatioType } from '../types/ocr';
import { formatBytes, downloadImage, ImageDownloadFormat } from '../utils/imageUtils';

interface ImagePreviewProps {
  imageInfo: ImageInfo;
  crop: PixelCrop | null;
  onCropChange: (crop: PixelCrop | null) => void;
  rotation: number;
  onRotationChange: (rotation: number) => void;
  isCropMode: boolean;
  onToggleCropMode: (enabled: boolean) => void;
  onImageLoadRef: (img: HTMLImageElement) => void;
  onReplaceImage: (file: File) => void;
  onRemoveImage: () => void;
  disabled?: boolean;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({
  imageInfo,
  crop,
  onCropChange,
  rotation,
  onRotationChange,
  isCropMode,
  onToggleCropMode,
  onImageLoadRef,
  onReplaceImage,
  onRemoveImage,
  disabled = false
}) => {
  const [internalCrop, setInternalCrop] = useState<Crop>();
  const [aspectPreset, setAspectPreset] = useState<AspectRatioType>('free');
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);
  const downloadDropdownRef = useRef<HTMLDivElement>(null);

  // Close download dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        downloadDropdownRef.current &&
        !downloadDropdownRef.current.contains(event.target as Node)
      ) {
        setIsDownloadMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleRotate = (delta: number) => {
    if (disabled) return;
    const newRot = (rotation + delta + 360) % 360;
    onRotationChange(newRot);
  };

  const handleResetCropAndRotation = () => {
    if (disabled) return;
    onRotationChange(0);
    setInternalCrop(undefined);
    onCropChange(null);
    setAspectPreset('free');
  };

  const getAspectValue = (preset: AspectRatioType): number | undefined => {
    switch (preset) {
      case '1:1':
        return 1;
      case '4:3':
        return 4 / 3;
      case '16:9':
        return 16 / 9;
      case 'a4':
        return 1 / 1.414;
      default:
        return undefined;
    }
  };

  const handlePresetSelect = (preset: AspectRatioType) => {
    setAspectPreset(preset);
    if (!isCropMode) {
      onToggleCropMode(true);
    }
    const ratio = getAspectValue(preset);
    if (imgRef.current && ratio) {
      const width = Math.min(imgRef.current.width * 0.8, 280);
      const height = width / ratio;
      const initialCrop: Crop = {
        unit: 'px',
        width,
        height,
        x: (imgRef.current.width - width) / 2,
        y: (imgRef.current.height - height) / 2
      };
      setInternalCrop(initialCrop);
    }
  };

  const handleImageLoaded = (e: React.SyntheticEvent<HTMLImageElement>) => {
    imgRef.current = e.currentTarget;
    onImageLoadRef(e.currentTarget);
  };

  const handleReplaceFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onReplaceImage(e.target.files[0]);
    }
    e.target.value = '';
  };

  const handleDownload = async (format: ImageDownloadFormat) => {
    if (!imgRef.current || isDownloading) return;
    setIsDownloading(true);
    setIsDownloadMenuOpen(false);

    try {
      const activeCrop = isCropMode ? crop : null;
      await downloadImage(imgRef.current, activeCrop, rotation, format, imageInfo.name);

      const label = format === 'jpeg' ? 'JPG' : format.toUpperCase();
      setDownloadFeedback(`Saved as ${label}!`);
      setTimeout(() => setDownloadFeedback(null), 3000);
    } catch (err) {
      console.error('Failed to download image:', err);
      setDownloadFeedback('Download failed. Try again.');
      setTimeout(() => setDownloadFeedback(null), 3000);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="preview-container">
      {/* Hidden file input for Replace Image */}
      <input
        ref={replaceFileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/jpg, image/webp"
        onChange={handleReplaceFileChange}
        style={{ display: 'none' }}
        disabled={disabled}
      />

      {/* Top Toolbar */}
      <div className="preview-toolbar">
        <div className="toolbar-group">
          {/* Mode Switch: Full vs Crop */}
          <div className="segmented-control" role="tablist" aria-label="Scan area selection">
            <button
              type="button"
              role="tab"
              aria-selected={!isCropMode}
              className={`segment-btn ${!isCropMode ? 'segment-active' : ''}`}
              onClick={() => onToggleCropMode(false)}
              disabled={disabled}
              title="Scan the entire image"
            >
              <Maximize2 size={14} />
              <span>Full Image</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isCropMode}
              className={`segment-btn ${isCropMode ? 'segment-active' : ''}`}
              onClick={() => onToggleCropMode(true)}
              disabled={disabled}
              title="Crop to a specific text area"
            >
              <CropIcon size={14} />
              <span>Crop Area</span>
            </button>
          </div>

          {/* Aspect ratio presets if Crop Mode is active */}
          {isCropMode && (
            <div className="aspect-ratio-selector" aria-label="Crop aspect ratio presets">
              {(['free', '1:1', '4:3', '16:9', 'a4'] as AspectRatioType[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`btn-chip ${aspectPreset === preset ? 'btn-chip-active' : ''}`}
                  onClick={() => handlePresetSelect(preset)}
                  disabled={disabled}
                  title={`Set aspect ratio to ${preset.toUpperCase()}`}
                >
                  {preset.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Rotate, Download, and Replace/Remove Controls */}
        <div className="toolbar-group">
          <div className="button-group" role="group" aria-label="Image rotation controls">
            <button
              type="button"
              className="btn-tool"
              onClick={() => handleRotate(-90)}
              disabled={disabled}
              aria-label="Rotate 90 degrees counter-clockwise"
              title="Rotate Left 90°"
            >
              <RotateCcw size={15} />
            </button>
            <button
              type="button"
              className="btn-tool"
              onClick={() => handleRotate(90)}
              disabled={disabled}
              aria-label="Rotate 90 degrees clockwise"
              title="Rotate Right 90°"
            >
              <RotateCw size={15} />
            </button>
          </div>

          {(rotation !== 0 || crop !== null) && (
            <button
              type="button"
              className="btn-tool btn-tool-subtle"
              onClick={handleResetCropAndRotation}
              disabled={disabled}
              title="Reset orientation and crop"
            >
              <RefreshCw size={14} />
              <span>Reset</span>
            </button>
          )}

          {/* Download Image Dropdown */}
          <div className="download-dropdown-wrap" ref={downloadDropdownRef}>
            <button
              type="button"
              className="btn-tool btn-tool-download"
              onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)}
              disabled={disabled || isDownloading}
              title="Download image as PNG, JPG, or PDF"
              aria-expanded={isDownloadMenuOpen}
              aria-haspopup="menu"
            >
              {isDownloading ? (
                <Loader2 size={14} className="spinner" />
              ) : (
                <Download size={14} />
              )}
              <span>Download</span>
              <ChevronDown size={12} className={`chevron-indicator ${isDownloadMenuOpen ? 'chevron-open' : ''}`} />
            </button>

            {isDownloadMenuOpen && (
              <div className="download-menu" role="menu" aria-label="Download image formats">
                <div className="download-menu-header">Export Image As:</div>
                <button
                  type="button"
                  className="download-menu-item"
                  role="menuitem"
                  onClick={() => handleDownload('png')}
                >
                  <FileImage size={14} className="menu-item-icon" />
                  <div className="menu-item-text">
                    <span className="menu-item-title">PNG Image</span>
                    <span className="menu-item-sub">.png • Lossless high clarity</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="download-menu-item"
                  role="menuitem"
                  onClick={() => handleDownload('jpeg')}
                >
                  <FileImage size={14} className="menu-item-icon" />
                  <div className="menu-item-text">
                    <span className="menu-item-title">JPG / JPEG</span>
                    <span className="menu-item-sub">.jpg • Compact photo</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="download-menu-item"
                  role="menuitem"
                  onClick={() => handleDownload('pdf')}
                >
                  <FileText size={14} className="menu-item-icon menu-item-pdf" />
                  <div className="menu-item-text">
                    <span className="menu-item-title">PDF Document</span>
                    <span className="menu-item-sub">.pdf • Portable print format</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          <div className="preview-action-divider" />

          <button
            type="button"
            className="btn-tool btn-tool-subtle"
            onClick={() => replaceFileInputRef.current?.click()}
            disabled={disabled}
            title="Replace with another image"
          >
            <FolderSync size={14} />
            <span>Replace</span>
          </button>

          <button
            type="button"
            className="btn-tool btn-tool-danger"
            onClick={onRemoveImage}
            disabled={disabled}
            title="Remove image and reset"
            aria-label="Remove image"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Image Stage */}
      <div className="preview-stage-wrapper">
        <div className="preview-stage">
          {isCropMode ? (
            <ReactCrop
              crop={internalCrop}
              onChange={(_, percentCrop) => setInternalCrop(percentCrop)}
              onComplete={(c) => onCropChange(c)}
              aspect={getAspectValue(aspectPreset)}
              className="crop-component"
            >
              <img
                ref={imgRef}
                src={imageInfo.url}
                alt="Selected preview for text extraction"
                onLoad={handleImageLoaded}
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: 'transform 0.15s ease-out',
                  maxHeight: '420px',
                  objectFit: 'contain'
                }}
              />
            </ReactCrop>
          ) : (
            <div className="full-image-container">
              <img
                ref={imgRef}
                src={imageInfo.url}
                alt="Selected preview for text extraction"
                onLoad={handleImageLoaded}
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: 'transform 0.15s ease-out',
                  maxHeight: '420px',
                  objectFit: 'contain'
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Quick Download Strip — Directly accessible upon image upload */}
      <div className="image-quick-download-strip" role="region" aria-label="Direct image download options">
        <div className="quick-download-left">
          <Download size={14} className="quick-download-icon" />
          <span className="quick-download-title">Download image:</span>
          <div className="quick-download-buttons">
            <button
              type="button"
              className="btn-quick-download"
              onClick={() => handleDownload('png')}
              disabled={disabled || isDownloading}
              title="Download image as PNG format"
            >
              PNG
            </button>
            <button
              type="button"
              className="btn-quick-download"
              onClick={() => handleDownload('jpeg')}
              disabled={disabled || isDownloading}
              title="Download image as JPG format"
            >
              JPG
            </button>
            <button
              type="button"
              className="btn-quick-download btn-quick-pdf"
              onClick={() => handleDownload('pdf')}
              disabled={disabled || isDownloading}
              title="Download image converted to PDF document"
            >
              PDF
            </button>
          </div>
        </div>

        {downloadFeedback && (
          <div className="download-toast-pill" role="status" aria-live="polite">
            <Check size={13} className="pill-check-icon" />
            <span>{downloadFeedback}</span>
          </div>
        )}
      </div>

      {/* Metadata strip */}
      <div className="preview-metadata-strip">
        <div className="meta-item" title={imageInfo.name}>
          <FileImage size={14} className="meta-icon" />
          <span className="meta-value truncate">{imageInfo.name}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Format:</span>
          <span className="meta-value">{imageInfo.type.split('/')[1]?.toUpperCase() || 'IMAGE'}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Dimensions:</span>
          <span className="meta-value">{imageInfo.width} × {imageInfo.height} px</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Size:</span>
          <span className="meta-value">{formatBytes(imageInfo.size)}</span>
        </div>
        {rotation !== 0 && (
          <div className="meta-item meta-badge">
            <span className="meta-value">{rotation}° rotation</span>
          </div>
        )}
        {isCropMode && crop && crop.width > 0 && crop.height > 0 && (
          <div className="meta-item meta-badge-accent">
            <span className="meta-value">Crop active</span>
          </div>
        )}
      </div>

      {isCropMode && (
        <div className="crop-hint">
          <Info size={13} className="crop-hint-icon" />
          <span>Drag the handles to select the text region. Only the selected area will be scanned or exported.</span>
        </div>
      )}
    </div>
  );
};
