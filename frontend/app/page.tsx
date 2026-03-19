'use client';
import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { UrlForm } from '@/components/UrlForm';
import { UrlTable } from '@/components/UrlTable';
import { StatsBar } from '@/components/StatsBar';
import { api, URLResponse } from '@/lib/api';
import { Scissors, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [urls, setUrls] = useState<URLResponse[]>([]);

  const handleCreated = (url: URLResponse) => {
    setUrls(prev => [url, ...prev]);
  };

  const handleDelete = async (code: string) => {
    try {
      await api.deleteUrl(code);
      setUrls(prev => prev.filter(u => u.short_code !== code));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative py-20 px-6 text-center overflow-hidden">
        {/* Decorative rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] rounded-full border border-brand-purple/10 absolute" />
          <div className="w-[800px] h-[800px] rounded-full border border-brand-cyan/5 absolute" />
        </div>

        <div className="relative max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8 text-sm">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span className="text-slate-300">Redis-powered caching · Real-time analytics</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            <span className="text-white">Shorten.</span>{' '}
            <span className="text-gradient-purple">Track.</span>{' '}
            <span className="text-gradient-cyan">Analyze.</span>
          </h1>
          <p className="text-slate-400 text-xl mb-12 max-w-2xl mx-auto">
            Transform long URLs into snappy links. Get real-time click analytics, custom codes, and expiry controls.
          </p>

          {/* Form */}
          <UrlForm onCreated={handleCreated} />
        </div>
      </section>

      {/* Stats + Table */}
      {urls.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 pb-20 space-y-8">
          <StatsBar urls={urls} />

          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-6 rounded btn-gradient-purple flex items-center justify-center">
                <Scissors className="w-3 h-3 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-white">Your Links</h2>
              <span className="text-slate-500 text-sm">this session</span>
            </div>
            <UrlTable urls={urls} onDelete={handleDelete} />
          </div>
        </section>
      )}

      {/* Features section - always shown */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: '⚡',
              title: 'Redis Cached',
              desc: 'Sub-millisecond redirects with Redis cache-aside pattern',
              gradient: 'from-yellow-500/20 to-orange-500/20',
              border: 'border-yellow-500/20',
            },
            {
              icon: '📊',
              title: 'Live Analytics',
              desc: 'Real-time click tracking, daily trends, and referrer data',
              gradient: 'from-brand-purple/20 to-brand-violet/20',
              border: 'border-brand-purple/20',
            },
            {
              icon: '🔒',
              title: 'Rate Limited',
              desc: 'Redis sliding window rate limiting keeps your links safe',
              gradient: 'from-brand-cyan/20 to-brand-teal/20',
              border: 'border-brand-cyan/20',
            },
          ].map(f => (
            <div key={f.title} className={`glass rounded-2xl p-6 border ${f.border} bg-gradient-to-br ${f.gradient}`}>
              <div className="text-4xl mb-3">{f.icon}</div>
              <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
