// frontend/src/services/pdfService.js
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function generatePdf(elementId = 'invoice-preview-capture', rawFileName = 'invoice.pdf', options = {}) {
  const element = document.getElementById(elementId);
  if (!element) {
    console.warn('Invoice element not found, falling back to print:', elementId);
    printInvoice(elementId);
    return false;
  }

  // Ensure safe file name ending with .pdf
  let cleanName = (rawFileName || 'invoice.pdf')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_');
  
  if (!cleanName.toLowerCase().endsWith('.pdf')) {
    cleanName += '.pdf';
  }

  // Create offscreen container with standard A4 desktop width (800px)
  // This prevents the split-screen editor column from squishing the invoice items!
  const offscreen = document.createElement('div');
  offscreen.style.position = 'fixed';
  offscreen.style.top = '-99999px';
  offscreen.style.left = '0';
  offscreen.style.width = '800px';
  offscreen.style.minWidth = '800px';
  offscreen.style.maxWidth = '800px';
  offscreen.style.background = '#ffffff';
  offscreen.style.zIndex = '-99999';
  offscreen.style.opacity = '1';

  const clone = element.cloneNode(true);
  clone.id = 'invoice-pdf-render-clone';
  clone.style.width = '800px';
  clone.style.maxWidth = '800px';
  clone.style.minHeight = 'auto';
  clone.style.margin = '0';
  clone.style.boxShadow = 'none';
  clone.style.borderRadius = '0';

  // Also style any inner .invoice-paper elements
  const papers = clone.querySelectorAll('.invoice-paper');
  papers.forEach(p => {
    p.style.width = '800px';
    p.style.maxWidth = '800px';
    p.style.minHeight = 'auto';
    p.style.boxShadow = 'none';
    p.style.borderRadius = '0';
  });
  if (clone.classList.contains('invoice-paper')) {
    clone.style.width = '800px';
    clone.style.maxWidth = '800px';
    clone.style.minHeight = 'auto';
    clone.style.boxShadow = 'none';
    clone.style.borderRadius = '0';
  }

  offscreen.appendChild(clone);
  document.body.appendChild(offscreen);

  try {
    // Convert every non-data <img> in the clone into an inline data URL so html2canvas
    // always renders uploaded logos reliably with zero CORS / timing issues.
    const imgs = Array.from(clone.querySelectorAll('img'));
    await Promise.all(
      imgs.map(async (img) => {
        const src = img.getAttribute('src');
        if (!src || src.startsWith('data:')) {
          if (img.decode) await img.decode().catch(() => {});
          return;
        }
        try {
          const resp = await fetch(src, { credentials: 'same-origin' });
          if (resp.ok) {
            const blob = await resp.blob();
            const dataUrl = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
            if (typeof dataUrl === 'string') {
              img.setAttribute('src', dataUrl);
            }
          }
        } catch {
          // If cross-origin fetch fails, still attempt crossOrigin load
          img.crossOrigin = 'anonymous';
        }
        if (img.decode) {
          await img.decode().catch(() => {});
        }
      })
    );

    // Wait briefly for layout to settle
    await new Promise(resolve => setTimeout(resolve, 80));

    // 1. Capture high-res canvas at exactly 800px standard width (2x retina DPI)
    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      width: 800,
      windowWidth: 800
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.98);

    // 2. Setup A4 document in jsPDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pageWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const margin = 6;
    const printableWidth = pageWidth - (margin * 2);   // 198 mm
    const printableHeight = pageHeight - (margin * 2); // 285 mm

    const imgWidth = printableWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    // If height is within 1.35x of one page, scale it down to fit on ONE SINGLE CLEAN SHEET!
    if (imgHeight <= printableHeight * 1.35) {
      const scale = Math.min(1, printableHeight / imgHeight);
      const finalWidth = imgWidth * scale;
      const finalHeight = imgHeight * scale;
      const xOffset = margin + (printableWidth - finalWidth) / 2;
      const yOffset = margin;

      pdf.addImage(imgData, 'JPEG', xOffset, yOffset, finalWidth, finalHeight, undefined, 'FAST');
    } else {
      // Clean multi-page pagination for very large itemized invoices (e.g. 10+ items)
      let heightLeft = imgHeight;
      let position = margin;

      pdf.addImage(imgData, 'JPEG', margin, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= printableHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + margin;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', margin, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= printableHeight;
      }
    }

    // 3. Create PDF Blob and Object URL with explicit application/pdf MIME type
    const rawArrayBuffer = pdf.output('arraybuffer');
    const pdfBlob = new Blob([rawArrayBuffer], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(pdfBlob);

    if (options.openInTab) {
      window.open(blobUrl, '_blank');
      return { success: true, blobUrl };
    }

    // Trigger download using jsPDF built-in save with robust fallback
    try {
      pdf.save(cleanName);
    } catch {
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = cleanName;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        if (document.body.contains(link)) {
          document.body.removeChild(link);
        }
      }, 1000);
    }

    return { success: true, blobUrl };
  } catch (error) {
    console.warn('Canvas PDF generation issue, opening clean print dialog:', error);
    printInvoice(elementId);
    return false;
  } finally {
    if (document.body.contains(offscreen)) {
      document.body.removeChild(offscreen);
    }
  }
}

/**
 * Open PDF in a new browser tab directly
 */
export async function viewPdfInTab(elementId = 'invoice-preview-capture', rawFileName = 'invoice.pdf') {
  return generatePdf(elementId, rawFileName, { openInTab: true });
}

/**
 * Isolated Native Print / Save as PDF
 */
export function printInvoice(elementId = 'invoice-preview-capture') {
  const element = document.getElementById(elementId);
  if (!element) {
    window.print();
    return;
  }

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { 
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; 
            background: #ffffff; 
            color: #1e293b; 
            padding: 0; 
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .invoice-paper { 
            width: 100% !important; 
            max-width: 800px; 
            margin: 0 auto; 
            box-shadow: none !important; 
            border: none !important;
            padding: 10mm !important;
          }
          @page { size: A4 portrait; margin: 0; }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        ${element.innerHTML}
      </body>
    </html>
  `);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 1500);
  }, 400);
}

export function shareViaWhatsApp(invoice, publicUrl) {
  const currency = invoice.currency_symbol || '$';
  const text = `Hello ${invoice.client_name || 'Valued Client'},\n\nHere is your invoice *#${invoice.invoice_number}* from *${invoice.business_name || 'Our Company'}*.\n\n*Total Due:* ${currency}${Number(invoice.balance_due || invoice.total || 0).toFixed(2)}\n*Due Date:* ${invoice.due_date || 'Due upon receipt'}\n\nYou can view and download your full invoice here:\n${publicUrl}\n\nThank you for your business!`;
  const url = `https://wa.me/${(invoice.client_phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

export function shareViaEmail(invoice, publicUrl) {
  const subject = `Invoice #${invoice.invoice_number} from ${invoice.business_name || 'Our Company'}`;
  const body = `Hello ${invoice.client_name || 'Valued Client'},\n\nPlease find the invoice #${invoice.invoice_number} from ${invoice.business_name || 'Our Company'}.\nTotal: ${invoice.currency_symbol || '$'}${Number(invoice.total || 0).toFixed(2)}\n\nView and download online:\n${publicUrl}\n\nThank you!`;
  window.location.href = `mailto:${invoice.client_email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
