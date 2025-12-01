import React from 'react';
import { ContactProfile, ShareSettings } from '../types.ts';
import { Smartphone, Mail, Globe, Linkedin, Instagram, Twitter, MapPin, Youtube, Ghost, Music, MessageSquare } from 'lucide-react';

interface ProfileViewProps {
  profile: ContactProfile;
  settings: ShareSettings;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ profile, settings }) => {
  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto pt-8 px-4 pb-24 animate-fade-in">
      <div className="relative w-full glass-panel rounded-3xl p-6 overflow-hidden shadow-2xl border border-white/10 bg-gradient-to-b from-slate-800/50 to-slate-900/50">
        
        {/* Header / Avatar */}
        <div className="flex flex-col items-center z-10 relative">
          <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-sky-400 to-indigo-500 shadow-lg mb-4">
            <img 
              src={profile.avatarUrl || 'https://ui-avatars.com/api/?name=User'} 
              alt="Profile" 
              className="w-full h-full rounded-full object-cover border-4 border-slate-900 bg-slate-800"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                // Prevent infinite loop if fallback also fails
                if (target.src.includes('ui-avatars')) return;
                target.src = 'https://ui-avatars.com/api/?name=' + (profile.firstName || 'User') + '+' + (profile.lastName || '') + '&background=random';
              }}
            />
          </div>
          <h2 className="text-3xl font-bold text-white text-center">
            {profile.firstName} {profile.lastName}
          </h2>
          <p className="text-sky-400 font-medium text-lg mt-1">{profile.company}</p>
          <p className="text-slate-400 text-sm mt-2 text-center px-4">
            {profile.bio}
          </p>
        </div>

        {/* Contact Details */}
        <div className="mt-8 space-y-4">
          {settings.sharePhone && profile.phone && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition">
              <div className="p-2 rounded-full bg-green-500/20 text-green-400">
                <Smartphone size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Mobile</p>
                <p className="text-white font-mono">{profile.phone}</p>
              </div>
            </div>
          )}

          {settings.shareEmail && profile.email && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition">
              <div className="p-2 rounded-full bg-blue-500/20 text-blue-400">
                <Mail size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="text-white truncate max-w-[200px]">{profile.email}</p>
              </div>
            </div>
          )}
          
          {profile.website && (
             <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition">
              <div className="p-2 rounded-full bg-purple-500/20 text-purple-400">
                <Globe size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Website</p>
                <p className="text-white truncate max-w-[200px]">{profile.website}</p>
              </div>
            </div>
          )}
        </div>

        {/* Socials Grid */}
        {settings.shareSocials && (
          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-4 text-center">Socials</p>
            <div className="flex justify-center flex-wrap gap-4">
              {profile.instagram && (
                <div className="p-3 rounded-full bg-pink-500/10 text-pink-400 hover:bg-pink-500/20 transition">
                  <Instagram size={24} />
                </div>
              )}
              {profile.twitter && (
                <div className="p-3 rounded-full bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition">
                  <Twitter size={24} />
                </div>
              )}
              {profile.linkedin && (
                <div className="p-3 rounded-full bg-blue-700/10 text-blue-400 hover:bg-blue-700/20 transition">
                  <Linkedin size={24} />
                </div>
              )}
              {profile.snapchat && (
                <div className="p-3 rounded-full bg-yellow-400/10 text-yellow-400 hover:bg-yellow-400/20 transition">
                  <Ghost size={24} />
                </div>
              )}
              {profile.discord && (
                <div className="p-3 rounded-full bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition">
                  <MessageSquare size={24} />
                </div>
              )}
              {profile.tiktok && (
                <div className="p-3 rounded-full bg-pink-500/10 text-pink-400 hover:bg-pink-500/20 transition">
                  <Music size={24} />
                </div>
              )}
              {profile.youtube && (
                <div className="p-3 rounded-full bg-red-600/10 text-red-500 hover:bg-red-600/20 transition">
                  <Youtube size={24} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Decorative background glow */}
        <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-sky-500/10 to-transparent pointer-events-none" />
      </div>
    </div>
  );
};