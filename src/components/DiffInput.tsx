'use client';

import React, { useState } from 'react';
import { Play, RotateCcw, Sparkles, Key, CheckCircle2, AlertCircle } from 'lucide-react';

interface DiffInputProps {
  diffText: string;
  setDiffText: (text: string) => void;
  onReview: () => void;
  isLoading: boolean;
  onLoadSample: () => void;
  apiKey: string;
  setApiKey: (key: string) => void;
}

export const DiffInput: React.FC<DiffInputProps> = ({
  diffText,
  setDiffText,
  onReview,
  isLoading,
  onLoadSample,
  apiKey,
  setApiKey,
}) => {
  const [showKeyInput, setShowKeyInput] = useState(false);

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 shadow-xl relative overflow-hidden">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-200">
            Paste Unified Git Diff
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onLoadSample}
            type="button"
            className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors flex items-center gap-1.5 border border-gray-700"
          >
            <RotateCcw className="h-3.5 w-3.5 text-cyan-400" />
            Reset Sample Diff
          </button>

          <button
            onClick={() => setShowKeyInput(!showKeyInput)}
            type="button"
            className={`text-xs px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 border ${
              apiKey
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-gray-200'
            }`}
          >
            <Key className="h-3.5 w-3.5" />
            {apiKey ? 'Live API Key Set' : 'Optional OpenAI Key'}
          </button>
        </div>
      </div>

      {/* Optional Live Key Drawer */}
      {showKeyInput && (
        <div className="mb-4 p-3 rounded-lg bg-gray-900 border border-gray-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="password"
            placeholder="sk-proj-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="flex-1 bg-black/50 border border-gray-700 rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-cyan-500 font-mono"
          />
          <span className="text-[11px] text-gray-400 self-center">
            {apiKey ? 'Client key will be sent server-side for Live OpenAI execution' : 'Empty = Demo Mode (No Key needed)'}
          </span>
        </div>
      )}

      {/* Diff Textarea */}
      <div className="relative">
        <textarea
          value={diffText}
          onChange={(e) => setDiffText(e.target.value)}
          placeholder="Paste git diff output here (e.g. git diff HEAD~1)..."
          rows={10}
          className="w-full bg-[#090d16] border border-gray-800 rounded-lg p-4 font-mono text-xs text-emerald-400 leading-relaxed focus:outline-none focus:border-cyan-500 transition-colors resize-y"
        />
        {!diffText.trim() && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-gray-600 text-xs font-mono">
            Paste a unified diff or click &quot;Reset Sample Diff&quot;
          </div>
        )}
      </div>

      {/* Bottom CTA Bar */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs text-gray-400 flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          Agent Pipeline: <span className="text-gray-300 font-medium">Plan → Analyse → Patch → Run Tests → Summarise</span>
        </div>

        <button
          onClick={onReview}
          disabled={isLoading || !diffText.trim()}
          type="button"
          className={`w-full sm:w-auto px-6 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
            isLoading || !diffText.trim()
              ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
              : 'bg-gradient-to-r from-cyan-500 via-indigo-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-white shadow-lg shadow-cyan-500/25 glow-cyan'
          }`}
        >
          {isLoading ? (
            <>
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Running Agent Execution...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>Review & Fix</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
