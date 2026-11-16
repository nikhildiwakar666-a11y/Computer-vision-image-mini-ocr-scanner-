import React, { useState, useEffect, useRef } from 'react';
import { PixelCrop } from 'react-image-crop';
import { Header } from './components/Header';
import { UploadDropzone } from './components/UploadDropzone';
import { ImagePreview } from './components/ImagePreview';
import { OcrResults } from './components/OcrResults';
import { InfoModal } from './components/InfoModal';
import { ImageInfo, OcrProgress, OcrResult } from './types/ocr';
import { getImageDimensions, getCroppedImg } from './utils/imageUtils';
import { performOcr } from './utils/ocrService';
import { createSampleImage } from './utils/sampleImages';
import { AlertCircle, RotateCcw } from 'lucide-react';

export const App: React.FC = () => {
  const [imageInfo, setImageInfo] = useState<ImageInfo | null>(null);
  const [crop, setCrop] = useState<PixelCrop | null>(null);
  const [rotation, setRotation] = useState<number>(0);
  const [isCropMode, setIsCropMode] = useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('eng');

  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [progress, setProgress] = useState<OcrProgress | null>(null);
  const [ocrResult, setOcrResult] = useState<OcrResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);

  const imgElementRef = useRef<HTMLImageElement | null>(null);

  // Clean up object URL when component unmounts or image changes
  useEffect(() => {
    return () => {
      if (imageInfo?.url) {
        URL.revokeObjectURL(imageInfo.url);
      }
    };
  }, [imageInfo]);

  const handleSetNewImage = async (file: File) => {
    // Revoke previous URL if any
    if (imageInfo?.url) {
      URL.revokeObjectURL(imageInfo.url);
    }

    const objectUrl = URL.createObjectURL(file);
    try {
      const dimensions = await getImageDimensions(objectUrl);
      setImageInfo({
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        url: objectUrl,
        width: dimensions.width,
        height: dimensions.height
      });
      // Reset cropping and rotation for new image
      setCrop(null);
      setRotation(0);
      setIsCropMode(false);
      setErrorMessage(null);
      // Retain previous OCR result until user scans or clears
      setProgress(null);
    } catch (err) {
      URL.revokeObjectURL(objectUrl);
      console.error('Error loading image dimensions:', err);
      setErrorMessage('Could not load image preview. Please try a different file.');
    }
  };

  const handleSampleRequested = async (type: 'english' | 'bilingual') => {
    try {
      const sampleFile = await createSampleImage(type);
      await handleSetNewImage(sampleFile);
      if (type === 'bilingual') {
        setSelectedLanguage('hin');
      } else {
        setSelectedLanguage('eng');
      }
    } catch (err) {
      console.error('Failed to create sample image:', err);
      setErrorMessage('Could not generate sample image. Please try uploading an image.');
    }
  };

  const handleRemoveImage = () => {
    if (imageInfo?.url) {
      URL.revokeObjectURL(imageInfo.url);
    }
    setImageInfo(null);
    setCrop(null);
    setRotation(0);
    setIsCropMode(false);
    setProgress(null);
    setErrorMessage(null);
  };

  const handleClearAll = () => {
    handleRemoveImage();
    setOcrResult(null);
  };

  const handleScan = async () => {
    if (!imageInfo) return;

    setIsScanning(true);
    setErrorMessage(null);
    setProgress({
      status: 'init',
      progress: 0.05,
      message: 'Preparing image for recognition…'
    });

    try {
      let imageToProcess: Blob | string = imageInfo.file;

      // If rotation is applied or crop is active, generate canvas blob
      if (imgElementRef.current && (rotation !== 0 || (isCropMode && crop && crop.width > 0))) {
        setProgress({
          status: 'preprocessing',
          progress: 0.1,
          message: 'Applying orientation and crop adjustments…'
        });
        const activeCrop = isCropMode ? crop : null;
        imageToProcess = await getCroppedImg(imgElementRef.current, activeCrop, rotation);
      }

      // Execute OCR via Tesseract.js
      const result = await performOcr(imageToProcess, selectedLanguage, (p) => {
        setProgress(p);
      });

      setOcrResult(result);
      setProgress(null);
    } catch (err) {
      console.error('Scan error:', err);
      const msg = err instanceof Error ? err.message : 'Unknown OCR error occurred';
      setErrorMessage(msg);
      setProgress(null);
    } finally {
      setIsScanning(false);
    }
  };

  const handleTextChange = (newText: string) => {
    if (ocrResult) {
      setOcrResult({
        ...ocrResult,
        text: newText
      });
    }
  };

  return (
    <div className="app-shell">
      <Header onOpenInfo={() => setIsInfoModalOpen(true)} />

      <main className="main-content">
        <div className="layout-container">
          {/* Main Headline & Context */}
          <section className="hero-section" aria-labelledby="hero-title">
            <div className="hero-header-row">
              <div>
                <h1 id="hero-title" className="hero-title">
                  Turn images into editable text
                </h1>
                <p className="hero-subtitle">
                  Fast, client-side optical character recognition. All image processing stays right in your browser.
                </p>
              </div>
              {(imageInfo || ocrResult) && (
                <button
                  type="button"
                  className="btn-reset-workspace"
                  onClick={handleClearAll}
                  disabled={isScanning}
                  title="Clear workspace and start over"
                >
                  <RotateCcw size={14} />
                  <span>Reset workspace</span>
                </button>
              )}
            </div>
          </section>

          {/* Global Error Banner */}
          {errorMessage && (
            <div className="alert-box alert-error" role="alert">
              <AlertCircle size={18} className="alert-icon" />
              <div className="alert-content">
                <span className="alert-title">Notice: </span>
                {errorMessage}
              </div>
            </div>
          )}

          {/* Two-Column Workspace */}
          <div className="workspace-grid">
            {/* Left Column: Image Workstation */}
            <div className="workspace-column left-column">
              <section
                aria-label="Image Source and Adjustment"
                className="workspace-card image-workstation-card"
              >
                <div className="card-header-bar">
                  <h2 className="card-section-title">Image Source</h2>
                  {imageInfo && (
                    <button
                      type="button"
                      className="btn-text-subtle"
                      onClick={handleRemoveImage}
                      disabled={isScanning}
                      title="Clear image"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {!imageInfo ? (
                  <UploadDropzone
                    onImageSelected={handleSetNewImage}
                    onSampleRequested={handleSampleRequested}
                    disabled={isScanning}
                  />
                ) : (
                  <ImagePreview
                    imageInfo={imageInfo}
                    crop={crop}
                    onCropChange={setCrop}
                    rotation={rotation}
                    onRotationChange={setRotation}
                    isCropMode={isCropMode}
                    onToggleCropMode={setIsCropMode}
                    onImageLoadRef={(img) => {
                      imgElementRef.current = img;
                    }}
                    onReplaceImage={handleSetNewImage}
                    onRemoveImage={handleRemoveImage}
                    disabled={isScanning}
                  />
                )}
              </section>
            </div>

            {/* Right Column: OCR Configuration & Extraction Results */}
            <div className="workspace-column right-column">
              <section
                aria-label="OCR Configuration and Extracted Results"
                className="workspace-card ocr-workstation-card"
              >
                <div className="card-header-bar">
                  <h2 className="card-section-title">OCR Text Workspace</h2>
                  {ocrResult && (
                    <button
                      type="button"
                      className="btn-text-subtle"
                      onClick={() => setOcrResult(null)}
                      title="Clear text result"
                    >
                      Clear text
                    </button>
                  )}
                </div>

                <OcrResults
                  hasImage={!!imageInfo}
                  selectedLanguage={selectedLanguage}
                  onLanguageChange={setSelectedLanguage}
                  onScanClick={handleScan}
                  isScanning={isScanning}
                  progress={progress}
                  result={ocrResult}
                  onTextChange={handleTextChange}
                  onClearResult={() => setOcrResult(null)}
                  isCropActive={isCropMode && !!crop && crop.width > 0}
                />
              </section>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-content">
          <p>
            <strong>Scanly</strong> — Image to text, made simple. Powered locally by Tesseract.js (WebAssembly).
          </p>
          <p className="footer-subtext">
            No image data is stored or transmitted. All optical recognition runs locally on your machine.
          </p>
        </div>
      </footer>

      {/* Privacy & Information Modal */}
      <InfoModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
      />
    </div>
  );
};
export default App;
