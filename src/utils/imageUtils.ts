import { PixelCrop } from 'react-image-crop';
import { MAX_FILE_SIZE_BYTES, ALLOWED_MIME_TYPES } from '../constants/languages';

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
 * Creates a cropped and rotated canvas or blob from the source image.
 * If crop is null or zero-sized, returns the full (rotated) image.
 */
export async function getCroppedImg(
  image: HTMLImageElement,
  crop: PixelCrop | null,
  rotation = 0
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  const rotRad = (rotation * Math.PI) / 180;

  // Calculate bounding box of the rotated image
  const sin = Math.abs(Math.sin(rotRad));
  const cos = Math.abs(Math.cos(rotRad));
  const naturalWidth = image.naturalWidth;
  const naturalHeight = image.naturalHeight;

  // Render full rotated image onto an intermediate canvas first to make cropping accurate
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
    return new Promise((resolve, reject) => {
      rotCanvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to convert canvas to blob'));
          return;
        }
        resolve(blob);
      }, 'image/png');
    });
  }

  // Calculate scaling factor between rendered image on screen and natural dimensions
  // react-image-crop provides crop in displayed pixels on the <img> element.
  const scaleX = naturalWidth / image.width;
  const scaleY = naturalHeight / image.height;
  const scale = (scaleX + scaleY) / 2;

  // Crop dimensions scaled to rotated canvas
  const cropX = Math.round(crop.x * scale);
  const cropY = Math.round(crop.y * scale);
  const cropW = Math.max(1, Math.round(crop.width * scale));
  const cropH = Math.max(1, Math.round(crop.height * scale));

  canvas.width = cropW;
  canvas.height = cropH;

  ctx.drawImage(
    rotCanvas,
    cropX,
    cropY,
    cropW,
    cropH,
    0,
    0,
    cropW,
    cropH
  );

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

