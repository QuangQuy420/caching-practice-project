'use client';
import { Link2, MousePointerClick, Zap, Clock } from 'lucide-react';
import { URLResponse } from '@/lib/api';

interface StatsBarProps {
  urls: URLResponse[];
}

export function StatsBar({ urls }: StatsBarProps) {
  const totalClicks = urls.reduce((sum, u) => sum + u.click_count, 0);
  const activeUrls = urls.filter(u => !u.expires_at || new Date(u.expires_at) > new Date()).length;
  const expiredUrls = urls.length - activeUrls;

  const stats = [
    { label: 'Total Links', value: urls.length, icon: Link2, gradient: 'from-brand-purple to-brand-violet', glow: 'glow-purple' },
    { label: 'Total Clicks', value: totalClicks, icon: MousePointerClick, gradient: 'from-brand-cyan to-brand-teal', glow: 'glow-cyan' },
    { label: 'Active Links', value: activeUrls, icon: Zap, gradient: 'from-brand-green to-brand-mint', glow: '' },
    { label: 'Expired Links', value: expiredUrls, icon: Clock, gradient: 'from-brand-pink to-brand-red', glow: 'glow-pink' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map(stat => (
        <div key={stat.label} className={`glass rounded-xl p-4 ${stat.glow}`}>
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}>
              <stat.icon className="w-4 h-4 text-white" />
            </div>
            <span className="text-slate-400 text-sm">{stat.label}</span>
          </div>
          <div className={`text-3xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
            {stat.value.toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}
