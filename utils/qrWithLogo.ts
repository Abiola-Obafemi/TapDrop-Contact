import { APP_LOGO_URL } from '../constants.ts';

// Declare QRious global from library
declare const QRious: any;

export const generateQrWithLogo = (text: string, container: HTMLElement): void => {
  // Clear container first
  container.innerHTML = '';

  // Create a canvas for QRious to draw on
  const qrCanvas = document.createElement('canvas');
  const size = 300;
  
  try {
    // Generate QR code on the canvas
    new QRious({
      element: qrCanvas,
      value: text,
      size: size,
      level: 'H', // High error correction to allow for logo in middle
      background: 'white',
      foreground: 'black'
    });
  } catch (e) {
    console.error("QR Generation failed", e);
    container.innerText = "Error generating QR Code";
    return;
  }

  // Get context to draw the logo
  const ctx = qrCanvas.getContext('2d');
  if (!ctx) return;

  // Function to finalize and append the image
  const finalize = () => {
    try {
      const finalImg = document.createElement('img');
      finalImg.src = qrCanvas.toDataURL('image/png');
      finalImg.className = "rounded-xl shadow-lg border-4 border-white w-full h-full object-contain";
      container.appendChild(finalImg);
    } catch (e) {
      console.warn("Canvas tainted, falling back to basic QR without logo overlay", e);
      // If canvas is tainted (CORS), we can't export data URL. 
      // We just leave the canvas or regenerate a plain one without the logo logic.
      // But since we already drew on it, let's just make a new simple one to be safe.
       const simpleCanvas = document.createElement('canvas');
       new QRious({
          element: simpleCanvas,
          value: text,
          size: size,
          level: 'M'
       });
       const simpleImg = document.createElement('img');
       simpleImg.src = simpleCanvas.toDataURL();
       simpleImg.className = "rounded-xl shadow-lg border-4 border-white w-full h-full object-contain";
       container.appendChild(simpleImg);
    }
  };

  // Load Logo
  const logo = new Image();
  logo.crossOrigin = "anonymous"; // Important for canvas export
  logo.src = APP_LOGO_URL;

  logo.onload = () => {
    const logoSize = size * 0.22; // Logo is 22% of QR size
    const logoPos = (size - logoSize) / 2;
    const pad = 5;

    // Draw white background box for logo
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    // Round rect shim
    if (typeof (ctx as any).roundRect === 'function') {
        (ctx as any).roundRect(logoPos - pad, logoPos - pad, logoSize + (pad * 2), logoSize + (pad * 2), 10);
    } else {
        ctx.rect(logoPos - pad, logoPos - pad, logoSize + (pad * 2), logoSize + (pad * 2));
    }
    ctx.fill();

    // Draw the logo
    ctx.drawImage(logo, logoPos, logoPos, logoSize, logoSize);
    
    finalize();
  };

  logo.onerror = () => {
    console.warn("Logo failed to load, rendering plain QR");
    finalize();
  };
};