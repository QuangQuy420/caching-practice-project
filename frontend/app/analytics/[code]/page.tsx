'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import {
  ArrowLeft, MousePointerClick, TrendingUp, Clock,
  Globe, Smartphone, Monitor, Activity, ExternalLink
} from 'lucide-react';
import { api, URLStats } from '@/lib/api';
import { formatDate, timeAgo, truncate } from '@/lib/utils';
import { Navbar } from '@/components/Navbar';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-strong rounded-xl p-3 border border-white/20">
        <p className="text-slate-400 text-xs mb-1">{label}</p>
        <p className="text-brand-cyan font-bold">{payload[0].value} clicks</p>
      </div>
    );
  }
  return null;
};

function StatCard({ icon: Icon, label, value, gradient, sub }: {
  icon: any; label: string; value: string | number; gradient: string; sub?: string;
}) {
  return (
    <div className="glass rounded-xl p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <span className="text-slate-400 text-sm">{label}</span>
      </div>
      <div className={`text-3xl font-black bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
        {value}
      </div>
      {sub && <p className="text-slate-600 text-xs mt-1">{sub}</p>}
    </div>
  );
}

function getBrowserIcon(userAgent: string | null) {
  if (!userAgent) return <Globe className="w-4 h-4" />;
  if (/mobile/i.test(userAgent)) return <Smartphone className="w-4 h-4" />;
  return <Monitor className="w-4 h-4" />;
}

export default function AnalyticsPage() {
  const params = useParams();
  const code = params.code as string;
  const [stats, setStats] = useState<URLStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!code) return;
    api.getAnalytics(code)
      .then(setStats)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [code]);

  const avgPerDay = stats && stats.clicks_by_day.length > 0
    ? Math.round(stats.total_clicks / stats.clicks_by_day.length)
    : 0;

  const peakDay = stats?.clicks_by_day.reduce(
    (max, d) => d.count > max.count ? d : max,
    { date: '', count: 0 }
  );

  const chartData = stats?.clicks_by_day.map(d => ({
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    clicks: d.count,
  })) ?? [];

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full btn-gradient-purple flex items-center justify-center">
              <Activity className="w-8 h-8 text-white animate-pulse" />
            </div>
            <p className="text-slate-400">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="glass rounded-2xl p-12">
            <p className="text-red-400 text-lg mb-4">{error || 'URL not found'}</p>
            <Link href="/" className="text-brand-cyan hover:underline">← Back to home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        {/* Header */}
        <div className="flex items-start gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mt-1"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <span className="font-mono text-brand-cyan text-2xl font-bold">{stats.short_code}</span>
              <span className="glass px-2 py-0.5 rounded text-xs text-slate-400">Analytics</span>
            </div>
            <p className="text-slate-500 text-sm truncate max-w-xl">
              {truncate(stats.original_url, 80)}
            </p>
            <a
              href={stats.original_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-brand-cyan/70 hover:text-brand-cyan mt-1 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Visit original URL
            </a>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            icon={MousePointerClick}
            label="Total Clicks"
            value={stats.total_clicks.toLocaleString()}
            gradient="from-brand-purple to-brand-violet"
            sub="all time"
          />
          <StatCard
            icon={TrendingUp}
            label="Avg / Day"
            value={avgPerDay}
            gradient="from-brand-cyan to-brand-teal"
            sub="click average"
          />
          <StatCard
            icon={Activity}
            label="Active Days"
            value={stats.clicks_by_day.filter(d => d.count > 0).length}
            gradient="from-brand-green to-brand-mint"
            sub="with clicks"
          />
          <StatCard
            icon={Clock}
            label="Peak Day"
            value={peakDay?.count ?? 0}
            gradient="from-brand-pink to-brand-red"
            sub={peakDay?.date ? formatDate(peakDay.date) : 'No data'}
          />
        </div>

        {/* Area Chart */}
        {chartData.length > 0 && (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-purple to-brand-violet flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-white font-semibold">Click Trend</h2>
              <span className="text-slate-500 text-sm">daily breakdown</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="clickGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#667eea" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#667eea" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="clicks"
                  stroke="#667eea"
                  strokeWidth={2}
                  fill="url(#clickGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Bar chart */}
        {chartData.length > 0 && (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-cyan to-brand-teal flex items-center justify-center">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-white font-semibold">Daily Clicks</h2>
              <span className="text-slate-500 text-sm">bar view</span>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4facfe" />
                    <stop offset="100%" stopColor="#00f2fe" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="clicks" fill="url(#barGradient)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent clicks */}
        {stats.recent_clicks.length > 0 && (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-pink to-brand-red flex items-center justify-center">
                <MousePointerClick className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-white font-semibold">Recent Clicks</h2>
              <span className="text-slate-500 text-sm">last {stats.recent_clicks.length}</span>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {stats.recent_clicks.map((click, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
                  <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-slate-400 flex-shrink-0">
                    {getBrowserIcon(click.user_agent)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-white text-sm font-medium">
                        {click.ip_address || 'Anonymous'}
                      </span>
                      {click.referrer && (
                        <span className="text-xs text-slate-500 truncate max-w-[200px]">
                          via {click.referrer}
                        </span>
                      )}
                    </div>
                    {click.user_agent && (
                      <p className="text-slate-600 text-xs truncate">{truncate(click.user_agent, 60)}</p>
                    )}
                  </div>
                  <span className="text-slate-500 text-xs flex-shrink-0">
                    {timeAgo(click.clicked_at)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {stats.recent_clicks.length === 0 && stats.total_clicks === 0 && (
          <div className="glass rounded-2xl p-12 text-center">
            <MousePointerClick className="w-12 h-12 mx-auto mb-4 text-slate-600" />
            <p className="text-slate-400">No clicks yet. Share your link to start tracking!</p>
          </div>
        )}
      </div>
    </div>
  );
}
