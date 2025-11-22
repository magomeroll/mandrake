import React from 'react';
import { PhotoIcon } from '@heroicons/react/24/outline';

const Header: React.FC = () => {
  return (
    <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-brand-600 p-2 rounded-lg shadow-lg shadow-brand-500/20">
            <PhotoIcon className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            ConvertiPro
          </h1>
        </div>
        <div className="text-sm text-slate-400 hidden sm:block">
          Conversione Locale e Sicura
        </div>
      </div>
    </header>
  );
};

export default Header;
