'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Scissors, Activity, Zap } from 'lucide-react';
import { api } from '@/lib/api';

export function Navbar() {
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    api.getHealth()
      .then(() => setOnline(true))
      .catch(() => setOnline(false));
  }, []);

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg btn-gradient-purple flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-bold text-gradient-purple">LinkSnip</span>
        </Link>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm">
            <Activity className="w-4 h-4 text-slate-400" />
            <span className="text-slate-400">API</span>
            <span className={`w-2 h-2 rounded-full ${
              online === null ? 'bg-yellow-400 animate-pulse' :
              online ? 'bg-green-400' : 'bg-red-400'
            }`} />
            <span className={`text-xs ${
              online === null ? 'text-yellow-400' :
              online ? 'text-green-400' : 'text-red-400'
            }`}>
              {online === null ? 'Checking...' : online ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm text-slate-400 glass px-3 py-1.5 rounded-full">
            <Zap className="w-3 h-3 text-yellow-400" />
            <span>Redis Cached</span>
          </div>
        </div>
      </div>
      {/* Colorful gradient border */}
      <div className="h-px bg-gradient-to-r from-brand-purple via-brand-pink to-brand-teal opacity-60" />
    </nav>
  );
}
