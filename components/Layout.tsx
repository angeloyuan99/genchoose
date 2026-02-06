
import React from 'react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-[#020617]">
      <header className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center z-50 glass">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-sm rotate-45"></div>
          <span className="text-lg font-light tracking-[0.2em] text-slate-100 uppercase">Style Oracle</span>
        </div>
        <div className="text-[10px] font-bold tracking-widest text-emerald-500/60 uppercase">
          Find Your Vibe
        </div>
      </header>
      <main className="w-full max-w-6xl mt-20 flex-1 flex flex-col items-center justify-center">
        {children}
      </main>
      <footer className="fixed bottom-0 left-0 right-0 p-4 text-center text-[9px] uppercase tracking-[0.3em] text-slate-600 bg-slate-950/20 backdrop-blur-sm border-t border-white/5">
        AI Style Discovery • Made with Gemini
      </footer>
    </div>
  );
};
