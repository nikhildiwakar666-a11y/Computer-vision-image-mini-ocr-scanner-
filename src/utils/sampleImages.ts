/**
 * Generates sample test images with text using an HTML5 canvas.
 * Allows instant verification of OCR without needing an external image upload.
 */
export async function createSampleImage(type: 'english' | 'bilingual'): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas context could not be created');
  }

  // Background
  ctx.fillStyle = '#fdfdfd';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Decorative document border
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

  if (type === 'english') {
    // Header
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 38px "Segoe UI", Arial, sans-serif';
    ctx.fillText('INVOICE & SERVICE STATEMENT', 70, 100);

    ctx.fillStyle = '#64748b';
    ctx.font = '22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Document No: INV-2026-8849', 70, 145);
    ctx.fillText('Date: November 16, 2026', 70, 180);
    ctx.fillText('Billed To: Antigravity Systems Inc.', 70, 215);

    // Separator line
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(70, 245);
    ctx.lineTo(1130, 245);
    ctx.stroke();

    // Table Header
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Description', 70, 285);
    ctx.fillText('Qty', 700, 285);
    ctx.fillText('Unit Price', 830, 285);
    ctx.fillText('Total', 1030, 285);

    // Table rows
    const items = [
      { desc: 'Optical Character Recognition API Setup', qty: '1', price: '$250.00', total: '$250.00' },
      { desc: 'High-Resolution Document Pre-processing', qty: '4', price: '$85.00', total: '$340.00' },
      { desc: 'Client-side WebAssembly Engine Optimization', qty: '2', price: '$120.00', total: '$240.00' },
      { desc: 'Multilingual Language Pack Verification (EN / HI)', qty: '1', price: '$180.00', total: '$180.00' }
    ];

    let y = 340;
    ctx.font = '20px "Segoe UI", Arial, sans-serif';
    items.forEach((item) => {
      ctx.fillStyle = '#334155';
      ctx.fillText(item.desc, 70, y);
      ctx.fillText(item.qty, 715, y);
      ctx.fillText(item.price, 830, y);
      ctx.fillText(item.total, 1020, y);

      ctx.strokeStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.moveTo(70, y + 20);
      ctx.lineTo(1130, y + 20);
      ctx.stroke();

      y += 65;
    });

    // Subtotal & Total
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Subtotal: $1,010.00', 870, y + 40);
    ctx.fillText('Tax (0%): $0.00', 870, y + 80);
    ctx.fillStyle = '#4338ca';
    ctx.font = 'bold 30px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Grand Total: $1,010.00', 790, y + 130);

    // Footer note
    ctx.fillStyle = '#64748b';
    ctx.font = 'italic 18px "Segoe UI", Arial, sans-serif';
    ctx.fillText('Thank you for your business. Payment received with thanks.', 70, 830);
  } else {
    // Bilingual Sample: Hindi + English
    ctx.fillStyle = '#1e1b4b';
    ctx.font = 'bold 38px "Segoe UI", Arial, sans-serif';
    ctx.fillText('कार्यालय ज्ञापन / OFFICIAL MEMORANDUM', 70, 105);

    ctx.fillStyle = '#4338ca';
    ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText('सूचना एवं प्रौद्योगिकी अनुभाग / Information Technology Division', 70, 160);

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(70, 190);
    ctx.lineTo(1130, 190);
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.font = '22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('दिनांक / Date: 16 November 2026', 70, 240);
    ctx.fillText('विषय / Subject: डिजिटल दस्तावेज़ स्कैनर प्रणाली का उपयोग', 70, 285);
    ctx.fillText('Subject: Usage of Client-Side Optical Character Recognition', 70, 325);

    // Paragraphs
    ctx.fillStyle = '#334155';
    ctx.font = '20px "Segoe UI", Arial, sans-serif';
    ctx.fillText(
      'सभी सदस्यों को सूचित किया जाता है कि नया मिनी ओसीआर स्कैनर अब उपलब्ध है।',
      70,
      385
    );
    ctx.fillText(
      'All team members are informed that the new Mini OCR Scanner is now active.',
      70,
      425
    );

    ctx.fillText(
      'यह प्रणाली आपके ब्राउज़र में सीधे चलती है और किसी भी बाहरी सर्वर पर डेटा नहीं भेजती।',
      70,
      485
    );
    ctx.fillText(
      'This scanner operates locally in your browser and preserves privacy completely.',
      70,
      525
    );

    ctx.fillText(
      'कृपया हिंदी और अंग्रेजी दोनों भाषाओं में परीक्षण करें।',
      70,
      585
    );
    ctx.fillText(
      'Please test with both Hindi and English language settings.',
      70,
      625
    );

    // Sign off
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('हस्ताक्षर / Authorized Signatory', 70, 750);
    ctx.fillText('प्रधान समन्वयक / Lead Coordinator', 70, 785);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to create sample image blob'));
        return;
      }
      const fileName = type === 'english' ? 'sample_invoice_english.png' : 'sample_notice_hindi_english.png';
      const file = new File([blob], fileName, { type: 'image/png' });
      resolve(file);
    }, 'image/png');
  });
}

