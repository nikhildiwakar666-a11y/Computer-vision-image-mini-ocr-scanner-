import { PixelCrop } from 'react-image-crop';
import { jsPDF } from 'jspdf';
import { MAX_FILE_SIZE_BYTES, ALLOWED_MIME_TYPES } from '../constants/languages';

export type ImageDownloadFormat = 'png' | 'jpeg' | 'pdf';

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
    return {
      valid: false,
      error: `Unsupported file type (${file.type || 'unknown'}). Please upload a PNG, JPG, or WebP image.`
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File is too large (${formatBytes(file.size)}). Maximum allowed size is ${formatBytes(MAX_FILE_SIZE_BYTES)}.`
    };
  }

  return { valid: true };
}

export function getImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      reject(new Error('Failed to load image to calculate dimensions.'));
    };
    img.src = url;
  });
}

/**
 * Renders the adjusted (rotated and/or cropped) image onto an HTML5 Canvas.
 * At 0 rotation and null crop, renders the full natural resolution image.
 */
export function getAdjustedCanvas(
  image: HTMLImageElement,
  crop: PixelCrop | null,
  rotation = 0
): HTMLCanvasElement {
  const rotRad = (rotation * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rotRad));
  const cos = Math.abs(Math.cos(rotRad));
  const naturalWidth = image.naturalWidth;
  const naturalHeight = image.naturalHeight;

  // Render full rotated image onto an intermediate canvas
  const rotCanvas = document.createElement('canvas');
  const rotCtx = rotCanvas.getContext('2d', { willReadFrequently: true });
  if (!rotCtx) {
    throw new Error('Rotated canvas 2D context not available');
  }

  const rotW = Math.round(naturalWidth * cos + naturalHeight * sin);
  const rotH = Math.round(naturalWidth * sin + naturalHeight * cos);

  rotCanvas.width = rotW;
  rotCanvas.height = rotH;

  rotCtx.translate(rotW / 2, rotH / 2);
  rotCtx.rotate(rotRad);
  rotCtx.drawImage(image, -naturalWidth / 2, -naturalHeight / 2);

  // If no crop or crop area is negligible, return the full rotated canvas
  if (!crop || crop.width <= 1 || crop.height <= 1) {
    return rotCanvas;
  }

  // Calculate scaling factor between displayed image dimensions and rotated canvas
  const scaleX = rotW / image.width;
  const scaleY = rotH / image.height;

  const cropX = Math.round(crop.x * scaleX);
  const cropY = Math.round(crop.y * scaleY);
  const cropW = Math.max(1, Math.round(crop.width * scaleX));
  const cropH = Math.max(1, Math.round(crop.height * scaleY));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  canvas.width = cropW;
  canvas.height = cropH;

  ctx.drawImage(rotCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
  return canvas;
}

/**
 * Creates a cropped and rotated blob from the source image.
 */
export async function getCroppedImg(
  image: HTMLImageElement,
  crop: PixelCrop | null,
  rotation = 0
): Promise<Blob> {
  const canvas = getAdjustedCanvas(image, crop, rotation);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to create cropped image blob'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

/**
 * Exports and downloads the current image as PNG, JPEG, or PDF.
 * Supports download immediately upon upload as well as after rotation/cropping.
 */
export async function downloadImage(
  image: HTMLImageElement,
  crop: PixelCrop | null,
  rotation: number,
  format: ImageDownloadFormat,
  originalFileName: string
): Promise<void> {
  const canvas = getAdjustedCanvas(image, crop, rotation);
  const baseName = originalFileName.replace(/\.[^/.]+$/, '') || 'scanly-image';

  if (format === 'pdf') {
    const width = canvas.width;
    const height = canvas.height;
    const orientation = width > height ? 'landscape' : 'portrait';

    const pdf = new jsPDF({
      orientation,
      unit: 'px',
      format: [width, height],
      hotfixes: ['px_scaling']
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    pdf.addImage(imgData, 'JPEG', 0, 0, width, height);
    pdf.save(`${baseName}-scanly.pdf`);
    return;
  }

  const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const ext = format === 'jpeg' ? 'jpg' : 'png';
  const quality = format === 'jpeg' ? 0.92 : undefined;

  return new Promise<void>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to generate image blob'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${baseName}-scanly.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      resolve();
    }, mimeType, quality);
  });
}

