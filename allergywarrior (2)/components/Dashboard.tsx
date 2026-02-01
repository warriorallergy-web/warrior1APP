
import React, { useState } from 'react';
import { HistoryItem, AnalysisResult } from '../types';
import { analyzeProduct } from '../services/geminiService';

interface Props {
  history: HistoryItem[];
  onNavigate: () => void;
  activeAllergens: string[];
  onScanComplete: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
}

const Dashboard: React.FC<Props> = ({ history, onNavigate, activeAllergens, onScanComplete }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const safeHistory = history.filter(h => h.isSafe);
  const activeCount = activeAllergens.length;

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    if (activeAllergens.length === 0) {
      setError("אנא הגדר אלרגיות בפרופילים לפני החיפוש");
      return;
    }

    setIsSearching(true);
    setError(null);
    try {
      const result = await analyzeProduct({ text: searchQuery }, activeAllergens);
      setSearchResult(result);
      onScanComplete({
        productName: result.productName,
        isSafe: result.isSafe,
        allergensFound: result.allergensFound,
      });
    } catch (err) {
      setError("שגיאה בחיפוש המוצר. נסה שוב.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-8 py-6 animate-in slide-in-from-bottom duration-500">
      {/* Header Section */}
      <div className="px-1">
        <h2 className="text-3xl font-black text-dark tracking-tighter uppercase leading-[0.85] mb-2">My<br/><span className="text-warriorGreen">Products</span></h2>
        <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">חיפוש וסריקת מוצרים בטוחים</p>
      </div>

      {/* Search Bar */}
      <div className="px-1">
        <form onSubmit={handleSearch} className="relative group">
          <input
            type="text"
            className="w-full px-6 py-5 rounded-[2rem] bg-white border border-black/5 focus:border-warriorGreen focus:ring-4 focus:ring-warriorGreen/5 outline-none transition-all font-bold text-black placeholder-gray-300 premium-shadow pr-14"
            placeholder="חפש מוצר, מותג או רשימת רכיבים..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={isSearching}
          />
          <button
            type="submit"
            disabled={isSearching || !searchQuery.trim()}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-12 h-12 bg-dark text-white rounded-2xl flex items-center justify-center active:scale-90 transition-transform disabled:opacity-50"
          >
            {isSearching ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )}
          </button>
        </form>
      </div>

      {/* Search Result Modal */}
      {searchResult && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-dark/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in duration-300 border-b-8 border-warriorGreen">
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-start gap-4">
                <h3 className="text-2xl font-black text-dark uppercase tracking-tighter leading-none flex-1">
                  {searchResult.productName}
                </h3>
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shrink-0 ${searchResult.isSafe ? 'bg-warriorGreen text-white' : 'bg-red-500 text-white'}`}>
                  {searchResult.isSafe ? 'בטוח' : 'מסוכן'}
                </span>
              </div>

              {!searchResult.isSafe && (
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">רכיבים בעייתיים:</p>
                  <div className="flex flex-wrap gap-2">
                    {searchResult.allergensFound.map(a => (
                      <span key={a} className="px-3 py-1.5 bg-red-50 text-red-600 text-[10px] font-black uppercase rounded-xl border border-red-100">{a}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-gray-50 p-6 rounded-3xl border border-black/5">
                <p className="text-dark text-sm leading-relaxed font-bold">{searchResult.summary}</p>
              </div>

              <button
                onClick={() => setSearchResult(null)}
                className="w-full py-5 bg-dark text-white rounded-2xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all shadow-xl"
              >
                חזור לסריקה
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mx-1 px-4 py-4 bg-red-50 border border-red-100 text-red-600 rounded-[1.5rem] text-[12px] font-bold text-center animate-in shake duration-300">
          {error}
        </div>
      )}

      {/* Horizontal Slider for Safe Products */}
      <div className="relative">
        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 px-1">מוצרים בטוחים שסרקת</h3>
        {safeHistory.length === 0 ? (
          <div className="bg-white border border-black/5 rounded-[2.5rem] p-12 text-center space-y-4 mx-1 premium-shadow">
            <div className="w-16 h-16 bg-green-50 rounded-full mx-auto flex items-center justify-center">
              <svg className="w-8 h-8 text-warriorGreen" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            </div>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">הרשימה שלך עדיין ריקה</p>
            <button 
              onClick={onNavigate}
              className="bg-dark text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all"
            >
              התחל סריקה
            </button>
          </div>
        ) : (
          <div className="flex overflow-x-auto gap-4 px-1 pb-8 hide-scrollbar snap-x">
            {safeHistory.map((item) => (
              <div key={item.id} className="flex-shrink-0 w-44 snap-center">
                <div className="bg-warriorGreen rounded-[2.5rem] p-5 h-64 flex flex-col justify-between shadow-xl shadow-warriorGreen/20 relative group overflow-hidden">
                  <div className="absolute top-4 left-4 w-7 h-7 bg-white/30 rounded-full flex items-center justify-center backdrop-blur-md">
                     <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <div className="flex-1 flex items-center justify-center py-4">
                    <img 
                      src={`https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=400&auto=format&fit=crop`} 
                      className="max-h-28 w-auto object-contain drop-shadow-2xl group-hover:scale-110 transition-transform duration-500" 
                      alt={item.productName} 
                    />
                  </div>
                  <div className="text-white space-y-1">
                    <h4 className="font-black text-sm uppercase tracking-tight truncate pl-1">{item.productName}</h4>
                    <p className="text-[9px] font-bold text-white/60 uppercase tracking-widest">בטוח לשימוש</p>
                  </div>
                  <div className="absolute -right-4 -bottom-4 w-28 h-28 bg-white/10 rounded-full blur-3xl" />
                </div>
              </div>
            ))}
            <div className="flex-shrink-0 w-32 snap-center">
              <button 
                onClick={onNavigate}
                className="w-full h-full bg-white border-2 border-dashed border-gray-200 rounded-[2.5rem] flex flex-col items-center justify-center gap-3 active:scale-95 transition-all hover:border-warriorGreen/30"
              >
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                </div>
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">מוצר חדש</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Safety Summary Block */}
      <div className="px-1">
        <div className="bg-dark p-8 rounded-[2.5rem] text-white relative overflow-hidden group premium-shadow">
          <div className="relative z-10">
            <h3 className="text-2xl font-black uppercase tracking-tighter leading-none mb-1">Safety Monitor</h3>
            <p className="text-[10px] text-warriorGreen font-black tracking-widest uppercase mb-6 opacity-80">בדיקה אוטומטית פעילה</p>
            
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-warriorGreen rounded-2xl flex items-center justify-center text-dark font-black text-2xl shadow-lg shadow-warriorGreen/20">
                {activeCount}
              </div>
              <div className="flex-1">
                 <p className="text-[11px] font-black text-white/50 uppercase tracking-widest mb-1">אלרגיות במעקב</p>
                 <p className="text-xs font-bold leading-snug">מערכת ה-AI בודקת רכיבים עבור {activeCount} רגישויות שונות שהגדרת.</p>
              </div>
            </div>
          </div>
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-warriorGreen/5 rounded-full blur-3xl" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
