import React, { useState, useEffect } from 'react';
import { initialProfile, initialSettings, ContactProfile, ShareSettings } from './types';
import { Navigation } from './components/Navigation';
import { EditView } from './views/EditView';
import { ProfileView } from './views/ProfileView';
import { TapShareView } from './views/TapShareView';
import { ReceiveView } from './views/ReceiveView';
import { WelcomeView } from './views/WelcomeView';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [onboardingComplete, setOnboardingComplete] = useState<boolean>(() => {
    return localStorage.getItem('tapdrop_onboarded') === 'true';
  });
  
  // Initialize state from LocalStorage if available, else use defaults
  const [profile, setProfile] = useState<ContactProfile>(() => {
    const saved = localStorage.getItem('tapdrop_profile');
    return saved ? JSON.parse(saved) : initialProfile;
  });

  const [settings, setSettings] = useState<ShareSettings>(() => {
    const saved = localStorage.getItem('tapdrop_settings');
    return saved ? JSON.parse(saved) : initialSettings;
  });

  // Persist changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('tapdrop_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('tapdrop_settings', JSON.stringify(settings));
  }, [settings]);

  const handleOnboardingComplete = (newProfile: ContactProfile) => {
    setProfile(newProfile);
    setOnboardingComplete(true);
    localStorage.setItem('tapdrop_onboarded', 'true');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <TapShareView profile={profile} settings={settings} />;
      case 'receive':
        return <ReceiveView />;
      case 'profile':
        return <ProfileView profile={profile} settings={settings} />;
      case 'edit':
        return (
          <EditView 
            profile={profile} 
            setProfile={setProfile} 
            settings={settings}
            setSettings={setSettings}
          />
        );
      default:
        return <TapShareView profile={profile} settings={settings} />;
    }
  };

  if (!onboardingComplete) {
    return <WelcomeView onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen w-full bg-slate-900 text-white selection:bg-sky-500/30">
      <div className="mx-auto max-w-md h-full min-h-screen relative shadow-2xl overflow-hidden bg-slate-900">
        
        {/* Main Viewport */}
        <main className="h-full pb-20 overflow-y-auto scroll-smooth">
          {renderContent()}
        </main>

        {/* Global Navigation */}
        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
        
      </div>
    </div>
  );
}

export default App;