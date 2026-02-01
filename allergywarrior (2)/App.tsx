import React, { useState, useEffect } from 'react';
import { User, Profile, Group, HistoryItem } from './types';
import { db } from './services/db';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ProfileManager from './components/ProfileManager';
import Scanner from './components/Scanner';
import History from './components/History';
import Account from './components/Account';
import Navigation from './components/Navigation';

type View = 'dashboard' | 'profiles' | 'scan' | 'history' | 'account';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<View>('dashboard');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // On Login: Load user-specific data
  useEffect(() => {
    const savedEmail = localStorage.getItem('current_warrior_email');
    if (savedEmail) {
      const userData = db.getUserData(savedEmail);
      setUser({ email: savedEmail });
      setProfiles(userData.profiles);
      setGroups(userData.groups);
      setHistory(userData.history);
    }
  }, []);

  // On any change: Save user-specific data to our "database"
  useEffect(() => {
    if (user) {
      db.saveUserData(user.email, { profiles, groups, history });
    }
  }, [user, profiles, groups, history]);

  const handleLogin = (email: string) => {
    const userData = db.getUserData(email);
    setUser({ email });
    setProfiles(userData.profiles);
    setGroups(userData.groups);
    setHistory(userData.history);
    localStorage.setItem('current_warrior_email', email);
  };

  const handleLogout = () => {
    setUser(null);
    setProfiles([]);
    setGroups([]);
    setHistory([]);
    localStorage.removeItem('current_warrior_email');
  };

  const addProfile = (name: string, allergies: string[], groupId?: string) => {
    const newProfile: Profile = {
      id: crypto.randomUUID(),
      name,
      allergies,
      enabled: true,
      groupId
    };
    setProfiles(prev => [...prev, newProfile]);
  };

  const toggleProfile = (id: string) => {
    setProfiles(prev => prev.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p));
  };

  const deleteProfile = (id: string) => {
    setProfiles(prev => prev.filter(p => p.id !== id));
  };

  const addGroup = (name: string) => {
    const newGroup: Group = { id: crypto.randomUUID(), name, enabled: true };
    setGroups(prev => [...prev, newGroup]);
  };

  const toggleGroup = (id: string) => {
    setGroups(prev => prev.map(g => g.id === id ? { ...g, enabled: !g.enabled } : g));
  };

  const deleteGroup = (id: string) => {
    setGroups(prev => prev.filter(g => g.id !== id));
    setProfiles(prev => prev.map(p => p.groupId === id ? { ...p, groupId: undefined } : p));
  };

  const addToHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    setHistory(prev => [newItem, ...prev].slice(0, 50));
  };

  const activeAllergens = Array.from(new Set(
    profiles
      .filter(p => {
        if (!p.enabled) return false;
        if (p.groupId) {
          const group = groups.find(g => g.id === p.groupId);
          return group?.enabled ?? true;
        }
        return true;
      })
      .flatMap(p => p.allergies)
  ));

  const activeCount = activeAllergens.length;

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-appBg pb-24 relative max-w-md mx-auto flex flex-col shadow-2xl overflow-x-hidden" dir="rtl">
      {/* Small Island Header */}
      <div className="fixed top-4 left-0 right-0 z-50 px-4 max-w-md mx-auto pointer-events-none">
        <div className="bg-white island-shadow border border-black/5 rounded-full py-2 px-4 flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-warriorGreen rounded-full flex items-center justify-center font-black text-white text-[10px]">W</div>
            <span className="text-xs font-black text-dark uppercase tracking-tighter">Allergy Warrior</span>
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold ${activeCount > 0 ? 'bg-warriorGreen/10 border-warriorGreen/20 text-warriorDarkGreen' : 'bg-gray-100 border-gray-200 text-gray-400'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${activeCount > 0 ? 'bg-warriorGreen animate-pulse' : 'bg-gray-400'}`} />
              <span>אלרגיות: {activeCount}</span>
            </div>
            <div className="w-8 h-8 bg-gray-50 border border-black/5 rounded-full flex items-center justify-center text-[10px] font-bold text-dark">
              {user.email[0].toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 mt-16 px-4 py-4 overflow-y-auto">
        {view === 'dashboard' && (
          <Dashboard 
            history={history} 
            onNavigate={() => setView('scan')} 
            activeAllergens={activeAllergens}
            onScanComplete={addToHistory}
          />
        )}
        {view === 'profiles' && (
          <ProfileManager 
            profiles={profiles} 
            groups={groups} 
            onAddProfile={addProfile}
            onToggleProfile={toggleProfile}
            onDeleteProfile={deleteProfile}
            onAddGroup={addGroup}
            onToggleGroup={toggleGroup}
            onDeleteGroup={deleteGroup}
          />
        )}
        {view === 'scan' && (
          <Scanner 
            activeAllergens={activeAllergens.length > 0 ? activeAllergens : []} 
            onScanComplete={addToHistory}
            onClose={() => setView('dashboard')}
          />
        )}
        {view === 'history' && (
          <History history={history} />
        )}
        {view === 'account' && (
          <Account user={user} onLogout={handleLogout} profilesCount={profiles.length} historyCount={history.length} />
        )}
      </main>

      <Navigation currentView={view} setView={setView} />
    </div>
  );
}