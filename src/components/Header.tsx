'use client';

import React from 'react';
import { ShieldAlert, Zap, Cpu, Key, FileCode } from 'lucide-react';

interface HeaderProps {
  isLiveMode: boolean;
  modelName: string;
}

export const Header: React.FC<HeaderProps> = ({ isLiveMode, modelName }) => {
  return (
    <header className="border-b border-gray-800 bg-[#0d1322]/80 backdrop-blur sticky top-0 z-50 px-4 lg:px-8 py-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/20">
            <div className="h-full w-full bg-[#090d16] rounded-[10px] flex items-center justify-center">
              <Zap className="h-5 w-5 text-cyan-400 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white font-mono">Fix-It</h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/50 font-medium">
                v1.0 Agentic
              </span>
            </div>
            <p className="text-xs text-gray-400">AI Git Diff Reviewer & Automated Patch Engine</p>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full border font-medium transition-colors ${
              isLiveMode
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60 glow-emerald'
                : 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60'
            }`}
          >
            <Cpu className="h-3.5 w-3.5 text-current" />
            <span>{isLiveMode ? `Live Mode (${modelName})` : 'Demo Mode (Keyless)'}</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-900 text-gray-300 border border-gray-800">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
            <span>Heuristic Test Engine</span>
          </div>

          <a
            href="#prerequisites"
            className="flex items-center gap-1 text-gray-400 hover:text-cyan-400 transition-colors ml-1"
          >
            <FileCode className="h-3.5 w-3.5" />
            <span className="underline underline-offset-2">Docs</span>
          </a>
        </div>
      </div>
    </header>
  );
};
