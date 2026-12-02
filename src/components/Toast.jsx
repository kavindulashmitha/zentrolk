import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const { notification, notify } = useApp();

  if (!notification) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm animate-in slide-in-from-bottom-5 duration-300">
      <div className={`p-4 rounded-2xl shadow-2xl border flex items-start gap-3 backdrop-blur-xl ${
        notification.type === 'success'
          ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
          : notification.type === 'info'
          ? 'bg-amber-950/90 border-amber-500/40 text-amber-200'
          : 'bg-red-950/90 border-red-500/40 text-red-200'
      }`}>
        {notification.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
        {notification.type === 'info' && <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />}
        {notification.type === 'error' && <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />}

        <div className="text-xs leading-relaxed font-medium">
          {notification.message}
        </div>

        <button
          onClick={() => notify(null)}
          className="text-slate-400 hover:text-white p-0.5 ml-auto"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
