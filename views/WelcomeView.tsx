import React, { useState, useRef } from 'react';
import { ContactProfile, initialProfile } from '../types.ts';
import { processImage } from '../utils/image.ts';
import { Logo } from '../components/Logo.tsx';
import { Mail, Briefcase, ArrowRight, Camera, Upload, Smartphone } from 'lucide-react';

interface WelcomeViewProps {
  onComplete: (profile: ContactProfile) => void;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<ContactProfile>({
    ...initialProfile,
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    company: '',
    avatarUrl: 'https://ui-avatars.com/api/?background=0D8ABC&color=fff&name=User'
  });
  const [isProcessingImg, setIsProcessingImg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIsProcessingImg(true);
      try {
        const base64Image = await processImage(e.target.files[0]);
        setFormData({ ...formData, avatarUrl: base64Image });
      } catch (error) {
        console.error("Image upload failed", error);
        alert("Failed to process image. Please try a smaller file.");
      } finally {
        setIsProcessingImg(false);
      }
    }
  };

  const nextStep = () => {
    if (step < 3) setStep(step + 1);
    else onComplete(formData);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-20%] left-[-20%] w-[500px] h-[500px] bg-sky-600/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md z-10 animate-fade-in">
        
        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {[1, 2, 3].map((i) => (
            <div 
              key={i} 
              className={`h-2 rounded-full transition-all duration-500 ${step >= i ? 'w-8 bg-sky-500' : 'w-2 bg-slate-700'}`} 
            />
          ))}
        </div>

        <div className="glass-panel p-8 rounded-3xl shadow-2xl bg-gradient-to-b from-slate-800/80 to-slate-900/80 border border-white/10">
          
          {step === 1 && (
            <div className="text-center space-y-8 animate-fade-in">
              <div className="flex justify-center">
                 <Logo size="lg" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">TapDrop Contact</h1>
                <p className="text-slate-400">Instantly swap contacts with a tap. Professional, fast, and secure.</p>
              </div>
              <button 
                onClick={nextStep}
                className="w-full py-4 bg-white text-slate-900 rounded-xl font-bold hover:bg-slate-200 transition flex items-center justify-center gap-2"
              >
                Get Started <ArrowRight size={20} />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-white">Your Profile</h2>
                <p className="text-slate-400 text-sm">Upload a photo to look professional.</p>
              </div>

              {/* Avatar Upload */}
              <div className="flex justify-center">
                <div 
                  className="relative group cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                   <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-700 group-hover:border-sky-500 transition-colors bg-slate-800 relative shadow-xl">
                      <img 
                        src={formData.avatarUrl} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                      {isProcessingImg && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                           <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <Camera size={24} className="text-white" />
                      </div>
                   </div>
                   <div className="absolute bottom-0 right-0 bg-sky-500 p-2 rounded-full shadow-lg border-2 border-slate-900">
                      <Upload size={14} className="text-white" />
                   </div>
                   <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*"
                      onChange={handleFileSelect}
                   />
                </div>
              </div>

              <div className="space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-400 ml-1 mb-1 block">First Name</label>
                      <input 
                        name="firstName" 
                        value={formData.firstName} 
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl p-3 text-white focus:border-sky-500 outline-none placeholder-slate-600"
                        placeholder="Alex"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 ml-1 mb-1 block">Last Name</label>
                      <input 
                        name="lastName" 
                        value={formData.lastName} 
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl p-3 text-white focus:border-sky-500 outline-none placeholder-slate-600"
                        placeholder="Doe"
                      />
                    </div>
                 </div>
                 
                 <div>
                    <label className="text-xs text-slate-400 ml-1 mb-1 block">Job Title / Company</label>
                    <div className="relative">
                      <Briefcase size={18} className="absolute left-3 top-3.5 text-slate-500" />
                      <input 
                        name="company" 
                        value={formData.company} 
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl p-3 pl-10 text-white focus:border-sky-500 outline-none placeholder-slate-600"
                        placeholder="Designer @ Studio"
                      />
                    </div>
                 </div>
              </div>

              <button 
                onClick={nextStep}
                disabled={!formData.firstName}
                className="w-full py-4 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-600 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-sky-500/20"
              >
                Next Step
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-white">Contact Info</h2>
                <p className="text-slate-400 text-sm">How should people reach you?</p>
              </div>

              <div className="space-y-4">
                 <div>
                    <label className="text-xs text-slate-400 ml-1 mb-1 block">Phone Number</label>
                    <div className="relative">
                      <Smartphone size={18} className="absolute left-3 top-3.5 text-slate-500" />
                      <input 
                        name="phone" 
                        type="tel"
                        value={formData.phone} 
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl p-3 pl-10 text-white focus:border-sky-500 outline-none placeholder-slate-600"
                        placeholder="+1 555 000 0000"
                      />
                    </div>
                 </div>

                 <div>
                    <label className="text-xs text-slate-400 ml-1 mb-1 block">Email Address</label>
                    <div className="relative">
                      <Mail size={18} className="absolute left-3 top-3.5 text-slate-500" />
                      <input 
                        name="email" 
                        type="email"
                        value={formData.email} 
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl p-3 pl-10 text-white focus:border-sky-500 outline-none placeholder-slate-600"
                        placeholder="you@example.com"
                      />
                    </div>
                 </div>
              </div>

              <button 
                onClick={nextStep}
                className="w-full py-4 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-600 transition shadow-lg shadow-sky-500/25"
              >
                Finish Setup
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};