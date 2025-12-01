import React, { useState, useEffect, useRef } from 'react';
import { ContactProfile, ShareSettings } from '../types.ts';
import { generateLightVCard, generateFullVCard } from '../services/vcardGenerator.ts';
import { Wifi, AlertCircle, Share, X, QrCode, Smartphone } from 'lucide-react';
import { Logo } from '../components/Logo.tsx';
import { generateQrWithLogo } from '../utils/qrWithLogo.ts';
import { APP_LOGO_URL } from '../constants.ts';

interface TapShareViewProps {
  profile: ContactProfile;
  settings: ShareSettings;
}

export const TapShareView: React.FC<TapShareViewProps> = ({ profile, settings }) => {
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [nfcStatus, setNfcStatus] = useState<string>('Tap to Share');
  const [showQR, setShowQR] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);
  
  // Web NFC requires HTTPS or localhost.
  const isSecureContext = window.location.protocol === 'https:' || window.location.hostname === 'localhost';
  
  // 1. Light vCard: For QR Codes and NFC (Small size, high compatibility)
  const lightVCard = generateLightVCard(profile, settings);
  
  // 2. Full vCard: For Manual File Share (Includes Photo)
  const fullVCard = generateFullVCard(profile, settings);

  // Generate QR Code when modal opens
  useEffect(() => {
    if (showQR && qrRef.current) {
      const timer = setTimeout(() => {
          // Use Light vCard for QR to ensure it scans on native cameras
          if (qrRef.current) generateQrWithLogo(lightVCard, qrRef.current);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [showQR, lightVCard]);

  const vibrateSuccess = () => {
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  };

  const handleManualShare = async () => {
    if (navigator.share) {
      try {
        const file = new File([fullVCard], `${profile.firstName}_${profile.lastName}.vcf`, { type: 'text/vcard' });
        await navigator.share({
          files: [file],
          title: 'TapDrop Contact',
          text: `Contact info for ${profile.firstName} ${profile.lastName}`
        });
      } catch (err) {
        console.log("Share canceled", err);
        setShowQR(true);
      }
    } else {
      setShowQR(true);
    }
  };

  const runSimulation = () => {
    setTimeout(() => {
      setNfcStatus('Sharing...');
      if (navigator.vibrate) navigator.vibrate(200);
      
      setTimeout(() => {
        setIsTransmitting(false);
        setNfcStatus('Ready');
        vibrateSuccess();
        // Don't auto-open share sheet in simulation, just show success
        setTimeout(() => setNfcStatus('Tap to Share'), 3000);
      }, 1000);
    }, 1500);
  };

  const startShare = async () => {
    setIsTransmitting(true);
    setNfcStatus('Broadcasting...');

    if ('NDEFReader' in window && isSecureContext) {
      try {
        const ndef = new (window as any).NDEFReader();
        
        // IMPORTANT: writing a MIME type record (text/vcard) allows 
        // Android phones WITHOUT the app to automatically open "Contacts"
        // when they tap this phone.
        const encoder = new TextEncoder();
        await ndef.write({
          records: [
            { 
              recordType: "mime", 
              mediaType: "text/vcard", 
              data: encoder.encode(lightVCard) 
            }
          ]
        });

        setNfcStatus('NFC Transmitted!');
        vibrateSuccess();
        
        setTimeout(() => {
           setIsTransmitting(false);
           setNfcStatus('Tap to Share');
        }, 3000);

      } catch (error: any) {
        console.warn("NFC Error", error);
        runSimulation();
      }
    } else {
      runSimulation();
    }
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center relative overflow-hidden bg-slate-900 pb-20">
      
      {/* Background Pulse Effects */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
         <div className={`w-64 h-64 rounded-full border-2 border-sky-500/30 ${isTransmitting ? 'animate-ping' : ''}`} />
         <div className={`absolute w-96 h-96 rounded-full border border-indigo-500/20 ${isTransmitting ? 'animate-pulse' : ''}`} />
      </div>

      <div className="z-10 flex flex-col items-center text-center space-y-10 px-6 w-full max-w-sm">
        
        <div className="animate-fade-in-down flex flex-col items-center">
           <Logo size="lg" withText />
           <p className="font-medium text-sky-400 min-h-[24px] mt-2 animate-pulse">
             {nfcStatus}
           </p>
        </div>

        <button 
          onClick={startShare}
          disabled={isTransmitting}
          className={`relative w-48 h-48 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(14,165,233,0.3)] transition-all active:scale-95 group bg-gradient-to-tr from-slate-800 to-slate-900 border border-slate-700`}
        >
          {isTransmitting ? (
             <Wifi size={64} className="text-sky-400 animate-bounce" />
          ) : (
             <div className="relative flex items-center justify-center">
                <div className="w-20 h-20 rounded-xl overflow-hidden opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500">
                    <img src={APP_LOGO_URL} className="w-full h-full object-cover" alt="Tap" />
                </div>
                <div className="ripple top-1/2 left-1/2 -ml-[1px] -mt-[1px]"></div>
             </div>
          )}
        </button>

        {!isSecureContext && (
          <div className="flex items-center gap-2 text-amber-500 text-xs bg-amber-900/20 px-3 py-1 rounded-full border border-amber-500/20">
            <AlertCircle size={12} />
            <span>NFC requires HTTPS</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 w-full">
          <button 
            onClick={() => setShowQR(!showQR)}
            className="flex items-center justify-center gap-2 py-4 bg-white/5 hover:bg-white/10 rounded-2xl backdrop-blur-md transition border border-white/5 font-bold text-sm text-slate-200"
          >
            <QrCode size={18} />
            QR Code
          </button>
          <button 
             onClick={handleManualShare}
             className="flex items-center justify-center gap-2 py-4 bg-sky-600 hover:bg-sky-500 rounded-2xl shadow-lg shadow-sky-900/20 transition font-bold text-sm text-white"
          >
            <Share size={18} />
            Share File
          </button>
        </div>
      </div>

      {showQR && (
        <div className="absolute inset-0 z-30 bg-slate-900/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-in fade-in zoom-in duration-300">
           <button 
             onClick={() => setShowQR(false)}
             className="absolute top-6 right-6 p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition z-50"
           >
             <X size={24} />
           </button>
           
           <div className="bg-white p-6 rounded-3xl shadow-2xl text-center w-full max-w-sm relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-sky-400 to-indigo-500" />
             
             <div className="mb-4 mt-2 flex justify-center h-64 items-center" ref={qrRef}>
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs">Generating...</span>
                </div>
             </div>
             
             <div className="flex items-center justify-center gap-3 mb-2">
                <img 
                  src={profile.avatarUrl} 
                  className="w-10 h-10 rounded-full border-2 border-slate-200 object-cover bg-slate-100"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${profile.firstName}+${profile.lastName}&background=random`;
                  }}
                />
                <div className="text-left">
                    <p className="text-slate-900 font-bold text-lg leading-tight">{profile.firstName}</p>
                    <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">TapDrop Contact</p>
                </div>
             </div>
           </div>
           
           <div className="mt-8 text-center space-y-2">
             <p className="text-white font-medium">Universal Scan</p>
             <p className="text-slate-400 text-sm max-w-xs mx-auto">
               Works with any phone camera or contact app. No app required to receive.
             </p>
           </div>
        </div>
      )}

      <div className="absolute top-6 right-6 flex items-center gap-2 px-3 py-1 bg-black/40 rounded-full backdrop-blur border border-white/5">
        <div className={`w-2 h-2 rounded-full ${isTransmitting ? 'bg-amber-400 animate-pulse' : 'bg-green-500'}`} />
        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
          {isTransmitting ? 'Sending' : 'Online'}
        </span>
      </div>
    </div>
  );
};