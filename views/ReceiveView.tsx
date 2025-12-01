import React, { useState, useEffect, useRef } from 'react';
import { Download, UserPlus, Zap, ZapOff, RotateCcw } from 'lucide-react';
import { downloadVCard } from '../services/vcardGenerator.ts';
import { Logo } from '../components/Logo.tsx';

// Declare global for the script loaded in index.html
declare const Html5QrcodeScanner: any;
declare const Html5Qrcode: any;

export const ReceiveView: React.FC = () => {
  const [isScanning, setIsScanning] = useState(true);
  const [receivedCard, setReceivedCard] = useState<string | null>(null);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [flashOn, setFlashOn] = useState(false);
  const scannerRef = useRef<any>(null);

  // Initialize Scanner
  useEffect(() => {
    let html5QrCode: any;

    const startScanner = async () => {
      try {
        if (typeof Html5Qrcode === 'undefined') {
          setScannerError("Scanner resources loading...");
          return;
        }

        html5QrCode = new Html5Qrcode("reader");
        scannerRef.current = html5QrCode;

        const config = { 
          fps: 10, 
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0 
        };

        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          (decodedText: string) => {
             handleScanSuccess(decodedText);
          },
          (errorMessage: string) => {
             // ignore frame errors
          }
        );
      } catch (err) {
        console.error(err);
        setScannerError("Camera access required.");
      }
    };

    if (isScanning && !receivedCard) {
      setTimeout(startScanner, 100);
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch((e: any) => console.log("Stop failed", e));
      }
    };
  }, [isScanning, receivedCard]);

  const toggleFlash = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.applyVideoConstraints({
          advanced: [{ torch: !flashOn }]
        });
        setFlashOn(!flashOn);
      } catch (e) {
        console.log("Flash not supported", e);
      }
    }
  };

  const handleScanSuccess = (decodedText: string) => {
    let vCardData = decodedText;
    
    // Cleanup scanning artifact
    if (scannerRef.current) {
       scannerRef.current.stop().catch(() => {});
    }

    // Try to decode if it's a URL-encoded payload
    if (decodedText.startsWith("http")) {
       try {
           const url = new URL(decodedText);
           const data = url.searchParams.get('data');
           if (data) vCardData = decodeURIComponent(data);
       } catch (e) {}
    } else {
        try {
            // Basic URL decode check
            if (decodedText.includes('%')) vCardData = decodeURIComponent(decodedText);
        } catch (e) {}
    }

    setIsScanning(false);
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
    setReceivedCard(vCardData);
  };

  const handleSave = () => {
    if (receivedCard) {
      downloadVCard(receivedCard, 'contact.vcf');
      if (navigator.vibrate) navigator.vibrate(50);
      alert("Contact saved to device contacts.");
      setReceivedCard(null);
      setIsScanning(true);
    }
  };

  const extractName = (vcard: string) => {
      const match = vcard.match(/FN:(.*)/);
      return match ? match[1].trim() : "New Contact";
  };

  return (
    <div className="h-screen w-full bg-black relative flex flex-col pb-20">
      {isScanning ? (
        <div className="flex-1 flex flex-col relative overflow-hidden">
             
             {/* Camera Viewport Area */}
             <div className="absolute inset-0 bg-black">
                <div id="reader" className="w-full h-full object-cover"></div>
             </div>

             {/* UI Overlay */}
             <div className="absolute inset-0 z-10 flex flex-col">
                 
                 {/* Top Bar */}
                 <div className="p-6 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pb-12">
                     <Logo size="sm" />
                     <button 
                       onClick={toggleFlash}
                       className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white"
                     >
                       {flashOn ? <Zap size={20} className="text-yellow-400 fill-current" /> : <ZapOff size={20} />}
                     </button>
                 </div>

                 {/* Scanner Frame */}
                 <div className="flex-1 flex items-center justify-center p-8">
                     <div className="w-64 h-64 relative">
                        {/* Corners */}
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-sky-500 rounded-tl-xl shadow-[0_0_10px_rgba(14,165,233,0.5)]"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-sky-500 rounded-tr-xl shadow-[0_0_10px_rgba(14,165,233,0.5)]"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-sky-500 rounded-bl-xl shadow-[0_0_10px_rgba(14,165,233,0.5)]"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-sky-500 rounded-br-xl shadow-[0_0_10px_rgba(14,165,233,0.5)]"></div>
                        
                        {/* Laser Animation */}
                        <div className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,1)] animate-scan"></div>
                     </div>
                 </div>

                 {/* Bottom Bar */}
                 <div className="p-8 text-center bg-gradient-to-t from-black/90 to-transparent pt-12">
                     <p className="text-white font-bold text-lg">Scan QR Code</p>
                     <p className="text-slate-400 text-sm mt-1">Align the code within the frame</p>
                     
                     {scannerError && (
                         <div className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-xs">
                           {scannerError}
                         </div>
                     )}
                 </div>
             </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-6 bg-slate-900 animate-in fade-in duration-300">
          {receivedCard && (
             <div className="w-full max-w-sm glass-panel bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-3xl shadow-2xl border border-white/10 text-center">
                <div className="w-20 h-20 bg-gradient-to-tr from-green-400 to-emerald-600 rounded-full mx-auto flex items-center justify-center mb-6 shadow-lg">
                  <UserPlus size={40} className="text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">{extractName(receivedCard)}</h2>
                <p className="text-slate-400 mb-6 text-sm">TapDrop Contact Found</p>
                
                <div className="space-y-3">
                  <button 
                    onClick={handleSave}
                    className="w-full py-4 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-400 transition flex items-center justify-center gap-2 shadow-lg shadow-sky-900/20"
                  >
                    <Download size={20} />
                    Add to Contacts
                  </button>
                  <button 
                    onClick={() => { setReceivedCard(null); setIsScanning(true); }}
                    className="w-full py-4 bg-slate-800 text-slate-300 rounded-xl font-medium hover:bg-slate-700 transition flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={18} />
                    Scan Again
                  </button>
                </div>
             </div>
          )}
        </div>
      )}
    </div>
  );
};