import { jsPDF } from 'jspdf';

/**
 * Exports extracted or translated text as a neatly formatted A4 PDF document.
 */
export function downloadTextAsPdf(
  text: string,
  docTitle: string = 'Scanly Extracted Text',
  defaultFileName: string = 'scanly-document'
): void {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;

  // Header Title
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(16);
  pdf.setTextColor(15, 23, 42); // Navy primary
  pdf.text(docTitle, margin, 22);

  // Metadata subline
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(100, 116, 139); // Slate 500
  const dateStr = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  pdf.text(`Generated with Scanly • ${dateStr} • Client-Side OCR`, margin, 28);

  // Divider line
  pdf.setDrawColor(226, 232, 240); // Slate 200
  pdf.setLineWidth(0.4);
  pdf.line(margin, 32, pageWidth - margin, 32);

  // Content Body
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10.5);
  pdf.setTextColor(30, 41, 59); // Slate 800

  const lineHeight = 6.2;
  const paragraphs = text.split(/\r?\n/);
  let cursorY = 40;
  let currentPage = 1;

  for (const para of paragraphs) {
    if (!para.trim()) {
      cursorY += lineHeight * 0.7;
      if (cursorY > pageHeight - margin) {
        pdf.addPage();
        currentPage++;
        cursorY = margin;
      }
      continue;
    }

    const wrappedLines = pdf.splitTextToSize(para, contentWidth);
    for (const line of wrappedLines) {
      if (cursorY > pageHeight - margin) {
        pdf.addPage();
        currentPage++;
        cursorY = margin;
      }
      pdf.text(line, margin, cursorY);
      cursorY += lineHeight;
    }
    // Small gap between paragraphs
    cursorY += 2;
  }

  // Add footer page numbers to all pages
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(148, 163, 184); // Slate 400
    pdf.text(
      `Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  const dateFile = new Date().toISOString().slice(0, 10);
  pdf.save(`${defaultFileName}-${dateFile}.pdf`);
}
