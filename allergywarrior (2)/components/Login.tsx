
import React, { useState } from 'react';

interface Props {
  onLogin: (email: string) => void;
}

const Login: React.FC<Props> = ({ onLogin }) => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) onLogin(email);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-appBg" dir="rtl">
      <div className="w-full max-w-sm space-y-12 animate-in fade-in zoom-in duration-700">
        <div className="text-center">
          <div className="w-20 h-20 bg-dark rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl -rotate-3 hover:rotate-0 transition-transform">
             <span className="text-4xl font-black text-warriorGreen">W</span>
          </div>
          <h1 className="text-5xl font-black text-dark tracking-tighter uppercase leading-[0.8]">Allergy<br/><span className="text-warriorGreen">Warrior</span></h1>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-6">Safety First • Ingredient Intelligence</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-dark uppercase tracking-widest px-1">Warrior Identity</label>
            <input
              type="email"
              required
              className="w-full px-6 py-5 rounded-[1.5rem] bg-white border border-black/5 focus:border-warriorGreen focus:ring-4 focus:ring-warriorGreen/10 outline-none transition-all font-bold text-black placeholder-gray-300"
              placeholder="name@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full py-5 rounded-[1.5rem] bg-dark text-white font-black text-sm uppercase tracking-widest hover:bg-warriorGreen hover:text-dark active:scale-95 transition-all shadow-xl shadow-dark/10"
          >
            Sign Up
          </button>
        </form>

        <p className="text-center text-[9px] text-gray-400 font-bold uppercase tracking-widest opacity-60">
          Clean Ingredients • Safety Assistant
        </p>
      </div>
    </div>
  );
};

export default Login;
