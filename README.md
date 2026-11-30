# Scanly — Mini Computer-Vision OCR Scanner

> **Image to text, made simple.** Fast, client-side optical character recognition web application that extracts editable text from images directly in your browser without uploading to any remote server.

---

## 🚀 Key Features

* **100% In-Browser Privacy**: All image processing, rotation, cropping, and optical character recognition run locally on your device via WebAssembly (Tesseract.js). Your images and documents are never sent to a cloud or server.
* **Flexible Input Methods**:
  * Drag-and-drop or file browsing (PNG, JPG/JPEG, WebP up to 15 MB).
  * Direct camera capture support for mobile and laptops.
  * 1-click built-in test samples (English Invoice and Hindi/English Memorandum).
* **Interactive Image Adjustments**:
  * 90° rotation (clockwise & counter-clockwise) with coordinate transform mapping.
  * Crop area selection with aspect ratio presets (`Free`, `1:1`, `4:3`, `16:9`, `A4 Document`).
  * Instant switch between "Full Image" and "Crop Area" modes.
* **Multilingual OCR Engine**:
  * Default English language pack with Latin alphanumeric dictionary.
  * High-accuracy Hindi language support (Devanagari script).
  * Additional languages: Spanish, French, German, Chinese (Simplified), Japanese, Italian, Portuguese, Russian, and Arabic.
* **Editable Results & Utilities**:
  * Monospace editable text area.
  * Real-time metrics: word count, character count, confidence score %, and scan duration (s).
  * 1-click clipboard copy with animated visual confirmation.
  * Plain-text `.txt` export with automatic timestamped filenames.
  * Quick whitespace cleaner and in-text search filter.

---

## 🛠️ Tech Stack

* **Framework**: React 18 + TypeScript + Vite
* **OCR Engine**: [Tesseract.js v5](https://github.com/naptha/tesseract.js) (WebAssembly / Wasm)
* **Cropping**: [react-image-crop](https://github.com/DominicTobias/react-image-crop)
* **Icons**: [Lucide React](https://lucide.dev)
* **Styling**: Modern, responsive CSS design system with light neutral canvas and dark navy typography

---

## 📦 Getting Started

### Prerequisites

* Node.js (v18 or higher)
* npm (v9 or higher)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/nikhildiwakar666-a11y/Computer-vision-image-mini-ocr-scanner-.git
   cd Computer-vision-image-mini-ocr-scanner-
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

4. Build for production:
   ```bash
   npm run build
   ```

---

## 🔒 Privacy & Architecture

* **Zero Server Uploads**: Images are read into client memory using the HTML5 File and Canvas APIs.
* **Language Data Downloads**: Tesseract.js fetches pre-trained language weights (`.traineddata`) on the first run of a selected language from the public CDN and caches them in your browser (IndexedDB/CacheStorage). The images themselves never leave your machine.
* **Memory Management**: Object URLs are tracked and revoked (`URL.revokeObjectURL`) when images are replaced or cleared.

---

## 📄 License

MIT License. Free for personal and commercial use.

