import React, { useRef, useState } from 'react';
import { ContactProfile, ShareSettings, ShareMode } from '../types.ts';
import { Toggle } from '../components/Toggle.tsx';
import { Settings, Save, Upload, Camera } from 'lucide-react';
import { processImage } from '../utils/image.ts';
import { Logo } from '../components/Logo.tsx';

interface EditViewProps {
  profile: ContactProfile;
  setProfile: (p: ContactProfile) => void;
  settings: ShareSettings;
  setSettings: (s: ShareSettings) => void;
}

// FIX: Define this OUTSIDE the main component
const InputGroup = ({ label, name, type = "text", placeholder, value, onChange }: any) => (
  <div className="mb-4">
    <label className="block text-xs font-medium text-slate-400 mb-1 ml-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all placeholder-slate-600"
    />
  </div>
);

export const EditView: React.FC<EditViewProps> = ({ profile, setProfile, settings, setSettings }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessingImg, setIsProcessingImg] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIsProcessingImg(true);
      try {
        const base64Image = await processImage(e.target.files[0]);
        setProfile({ ...profile, avatarUrl: base64Image });
      } catch (error) {
        console.error("Image upload failed", error);
        alert("Failed to upload image.");
      } finally {
        setIsProcessingImg(false);
      }
    }
  };

  const handleModeChange = (mode: ShareMode) => {
    let newSettings = { ...settings, shareMode: mode };
    
    switch (mode) {
      case 'everything':
        newSettings = { ...newSettings, sharePhone: true, shareEmail: true, shareSocials: true };
        break;
      case 'contact':
        newSettings = { ...newSettings, sharePhone: true, shareEmail: false, shareSocials: false };
        break;
      case 'socials':
        newSettings = { ...newSettings, sharePhone: false, shareEmail: false, shareSocials: true };
        break;
      case 'custom':
        // Keep current states
        break;
    }
    setSettings(newSettings);
  };

  const handleToggleChange = (key: keyof ShareSettings, value: boolean) => {
    setSettings({
      ...settings,
      shareMode: 'custom',
      [key]: value
    });
  };

  return (
    <div className="w-full max-w-lg mx-auto pt-4 px-6 pb-28 animate-fade-in">
      
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
           <Logo size="sm" /> 
           <span>My Profile</span>
        </h1>
        <div className="flex items-center gap-2 text-green-400 text-xs bg-green-900/20 px-3 py-1 rounded-full border border-green-500/10">
            <Save size={12} /> Auto-saving
        </div>
      </div>

      {/* Share Presets */}
      <div className="mb-6 glass-panel p-4 rounded-2xl">
        <h3 className="text-sm font-bold text-sky-400 uppercase tracking-wider mb-4">Sharing Mode</h3>
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button 
            onClick={() => handleModeChange('everything')}
            className={`p-3 rounded-xl text-sm font-medium transition-all ${settings.shareMode === 'everything' ? 'bg-sky-500 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            Share Everything
          </button>
          <button 
             onClick={() => handleModeChange('contact')}
             className={`p-3 rounded-xl text-sm font-medium transition-all ${settings.shareMode === 'contact' ? 'bg-sky-500 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            Phone + Name
          </button>
          <button 
             onClick={() => handleModeChange('socials')}
             className={`p-3 rounded-xl text-sm font-medium transition-all ${settings.shareMode === 'socials' ? 'bg-sky-500 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            Socials Only
          </button>
          <button 
             onClick={() => handleModeChange('custom')}
             className={`p-3 rounded-xl text-sm font-medium transition-all ${settings.shareMode === 'custom' ? 'bg-sky-500 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            Custom
          </button>
        </div>

        <div className="border-t border-white/10 pt-2">
          <Toggle 
            label="Share Phone Number" 
            checked={settings.sharePhone} 
            onChange={(v) => handleToggleChange('sharePhone', v)} 
          />
          <Toggle 
            label="Share Email" 
            checked={settings.shareEmail} 
            onChange={(v) => handleToggleChange('shareEmail', v)} 
          />
          <Toggle 
            label="Share Social Media" 
            checked={settings.shareSocials} 
            onChange={(v) => handleToggleChange('shareSocials', v)} 
          />
        </div>
      </div>

      {/* Profile Info Section */}
      <div className="glass-panel p-4 rounded-2xl space-y-2 mb-6">
        <h3 className="text-sm font-bold text-sky-400 uppercase tracking-wider mb-4">Personal Info</h3>
        
        {/* Profile Pic Editor */}
        <div className="flex items-center gap-4 mb-4 pb-4 border-b border-white/5">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-16 h-16 rounded-full bg-slate-700 relative overflow-hidden group cursor-pointer border-2 border-slate-600 hover:border-sky-500 transition-colors"
          >
            <img src={profile.avatarUrl} className="w-full h-full object-cover" alt="Avatar" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <Camera size={20} className="text-white" />
            </div>
            {isProcessingImg && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-100">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>
          <div>
             <p className="text-sm font-medium text-white">Profile Photo</p>
             <button 
               onClick={() => fileInputRef.current?.click()}
               className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 mt-1"
             >
               <Upload size={12} /> Upload New
             </button>
             <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleImageUpload} 
             />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <InputGroup label="First Name" name="firstName" value={profile.firstName} onChange={handleChange} />
          <InputGroup label="Last Name" name="lastName" value={profile.lastName} onChange={handleChange} />
        </div>
        <InputGroup label="Job Title / Company" name="company" value={profile.company} onChange={handleChange} placeholder="e.g. Designer @ Google" />
        <InputGroup label="Phone" name="phone" type="tel" value={profile.phone} onChange={handleChange} />
        <InputGroup label="Email" name="email" type="email" value={profile.email} onChange={handleChange} />
        
        <div className="mb-4">
           <label className="block text-xs font-medium text-slate-400 mb-1 ml-1">Bio</label>
           <textarea
             name="bio"
             value={profile.bio}
             onChange={handleChange}
             rows={3}
             className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-sky-500 transition-all"
           />
        </div>
      </div>

      {/* Socials Section */}
      <div className="glass-panel p-4 rounded-2xl space-y-2">
        <h3 className="text-sm font-bold text-sky-400 uppercase tracking-wider mb-4">Social Links</h3>
        <InputGroup label="Website URL" name="website" value={profile.website} onChange={handleChange} placeholder="https://..." />
        <InputGroup label="Instagram Handle" name="instagram" value={profile.instagram} onChange={handleChange} placeholder="@username" />
        <InputGroup label="Twitter / X Handle" name="twitter" value={profile.twitter} onChange={handleChange} placeholder="@username" />
        <InputGroup label="LinkedIn" name="linkedin" value={profile.linkedin} onChange={handleChange} />
        <InputGroup label="Snapchat" name="snapchat" value={profile.snapchat} onChange={handleChange} placeholder="username" />
        <InputGroup label="Discord" name="discord" value={profile.discord} onChange={handleChange} placeholder="username#0000" />
        <InputGroup label="TikTok" name="tiktok" value={profile.tiktok} onChange={handleChange} placeholder="@username" />
        <InputGroup label="YouTube" name="youtube" value={profile.youtube} onChange={handleChange} placeholder="Channel Name" />
      </div>
    </div>
  );
};