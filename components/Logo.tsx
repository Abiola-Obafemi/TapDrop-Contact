import React, { useState } from 'react';
import { APP_LOGO_URL } from '../constants.ts';
import { Smartphone, Zap, Wifi } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  withText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', className = '', withText = false }) => {
  const [imgError, setImgError] = useState(false);

  let dim = 'w-12 h-12';
  let textClass = 'text-xl';
  let iconSize = 24;
  
  if (size === 'sm') { dim = 'w-8 h-8'; textClass = 'text-lg'; iconSize = 16; }
  if (size === 'lg') { dim = 'w-24 h-24'; textClass = 'text-3xl'; iconSize = 48; }
  if (size === 'xl') { dim = 'w-32 h-32'; textClass = 'text-4xl'; iconSize = 64; }

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className={`${dim} rounded-2xl overflow-hidden shadow-lg bg-gradient-to-br from-sky-500 to-indigo-600 border border-white/10 relative flex items-center justify-center shrink-0`}>
        {!imgError ? (
          <img 
            src={APP_LOGO_URL} 
            alt="TapDrop Logo" 
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          /* Fallback Vector Logo */
          <div className="relative w-full h-full flex items-center justify-center bg-sky-600">
             <Smartphone size={iconSize} className="text-white absolute -ml-1 opacity-90" strokeWidth={2.5} />
             <Smartphone size={iconSize} className="text-sky-200 absolute ml-2 mt-1 opacity-90" strokeWidth={2.5} />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/20 p-1 rounded-full backdrop-blur-sm">
                <Wifi size={iconSize/2} className="text-white" />
             </div>
          </div>
        )}
      </div>
      {withText && (
        <h1 className={`${textClass} font-bold text-white tracking-tight`}>
          TapDrop <span className="text-sky-400">Contact</span>
        </h1>
      )}
    </div>
  );
};