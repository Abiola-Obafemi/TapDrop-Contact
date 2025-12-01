import React from 'react';
import { User, Share2, Scan, Edit3 } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'home', icon: Share2, label: 'Tap' },
    { id: 'receive', icon: Scan, label: 'Scan' },
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'edit', icon: Edit3, label: 'Edit' },
  ];

  return (
    <div className="fixed bottom-0 left-0 w-full glass-panel border-t border-white/10 pb-6 pt-2 px-6 flex justify-between items-center z-50">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${
              isActive ? 'text-sky-400 scale-110' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon size={24} />
            <span className="text-xs font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};