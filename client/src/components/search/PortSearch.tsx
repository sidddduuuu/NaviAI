import { useState, useRef, useEffect } from 'react';
import type { Port } from '../../types';
import { usePortSearch } from '../../hooks/usePortSearch';

interface Props {
  label: string;
  value: Port | null;
  onChange: (port: Port | null) => void;
  accentColor?: string;
}

export default function PortSearch({ label, value, onChange, accentColor = 'blue' }: Props) {
  const { query, setQuery, results, loading } = usePortSearch();
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (port: Port) => {
    onChange(port);
    setQuery('');
    setOpen(false);
    setFocusIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && focusIndex >= 0 && results[focusIndex]) {
      e.preventDefault();
      handleSelect(results[focusIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const borderColor = accentColor === 'green' ? 'border-emerald-500/50 focus-within:border-emerald-400' : 'border-blue-500/50 focus-within:border-blue-400';
  const dotColor = accentColor === 'green' ? 'bg-emerald-400' : 'bg-blue-400';

  return (
    <div ref={wrapperRef} className="relative">
      <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">
        {label}
      </label>
      {value ? (
        <div className={`flex items-center gap-2 bg-slate-800/80 border ${borderColor} rounded-lg px-3 py-2.5`}>
          <span className={`w-2.5 h-2.5 rounded-full ${dotColor} shrink-0`} />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-slate-100 truncate">{value.name}</div>
            <div className="text-xs text-slate-400">{value.country} &middot; {value.id}</div>
          </div>
          <button
            onClick={() => onChange(null)}
            className="text-slate-500 hover:text-slate-300 transition-colors p-0.5"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      ) : (
        <div>
          <input
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setOpen(true);
              setFocusIndex(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search port name or code..."
            className={`w-full bg-slate-800/80 border ${borderColor} rounded-lg px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors`}
          />
          {open && results.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-xl max-h-60 overflow-y-auto">
              {results.map((port, i) => (
                <button
                  key={port.id}
                  onClick={() => handleSelect(port)}
                  className={`w-full text-left px-3 py-2 flex items-center gap-2 transition-colors ${
                    i === focusIndex ? 'bg-slate-700' : 'hover:bg-slate-700/50'
                  }`}
                >
                  <span className="text-sm font-medium text-slate-200">{port.name}</span>
                  <span className="text-xs text-slate-400 ml-auto">{port.country}</span>
                  <span className="text-xs text-slate-500 font-mono">{port.id}</span>
                </button>
              ))}
            </div>
          )}
          {open && loading && (
            <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-xl px-3 py-3">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Searching ports...
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
