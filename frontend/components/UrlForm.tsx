'use client';
import { useState } from 'react';
import { Link2, Scissors, Copy, Check, ChevronDown, ChevronUp, Clock, Tag, ExternalLink } from 'lucide-react';
import { api, URLResponse } from '@/lib/api';
import { cn } from '@/lib/utils';

interface UrlFormProps {
  onCreated: (url: URLResponse) => void;
}

export function UrlForm({ onCreated }: UrlFormProps) {
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [expiry, setExpiry] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<URLResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const created = await api.createUrl({
        original_url: url.trim(),
        custom_code: customCode.trim() || undefined,
        expires_in_seconds: expiry ? parseInt(expiry) * 3600 : undefined,
      });
      setResult(created);
      onCreated(created);
      setUrl('');
      setCustomCode('');
      setExpiry('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to shorten URL');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const expiryOptions = [
    { label: '1 hour', value: '1' },
    { label: '24 hours', value: '24' },
    { label: '7 days', value: '168' },
    { label: '30 days', value: '720' },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Main URL input */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-purple via-brand-pink to-brand-teal rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition-opacity" />
          <div className="relative glass-strong rounded-2xl p-1">
            <div className="flex items-center gap-3 px-4 py-3">
              <Link2 className="w-5 h-5 text-brand-purple flex-shrink-0" />
              <input
                type="url"
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="Paste your long URL here..."
                required
                className="flex-1 bg-transparent text-white placeholder-slate-500 outline-none text-lg"
              />
              <button
                type="submit"
                disabled={loading || !url.trim()}
                className={cn(
                  "flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-white transition-all",
                  "btn-gradient-purple shadow-lg hover:shadow-purple-500/30 hover:scale-105",
                  "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                )}
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Scissors className="w-4 h-4" />
                )}
                {loading ? 'Snipping...' : 'Snip!'}
              </button>
            </div>
          </div>
        </div>

        {/* Advanced options toggle */}
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mx-auto"
        >
          {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          Advanced options
        </button>

        {showAdvanced && (
          <div className="glass rounded-xl p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-slate-400">
                  <Tag className="w-4 h-4 text-brand-cyan" />
                  Custom code
                </label>
                <input
                  type="text"
                  value={customCode}
                  onChange={e => setCustomCode(e.target.value)}
                  placeholder="e.g. my-link"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 outline-none focus:border-brand-purple transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-slate-400">
                  <Clock className="w-4 h-4 text-brand-pink" />
                  Expires in
                </label>
                <select
                  value={expiry}
                  onChange={e => setExpiry(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:border-brand-purple transition-colors"
                >
                  <option value="" className="bg-[#1a1a2e]">Never</option>
                  {expiryOptions.map(o => (
                    <option key={o.value} value={o.value} className="bg-[#1a1a2e]">{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="glass border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
            {error}
          </div>
        )}
      </form>

      {/* Success result */}
      {result && (
        <div className="mt-6 relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-green to-brand-teal rounded-2xl blur opacity-20" />
          <div className="relative glass-strong rounded-2xl p-5 border border-green-500/20">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-green-400 text-sm font-medium">URL shortened successfully!</span>
            </div>
            <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
              <span className="text-brand-cyan font-mono text-lg flex-1 truncate">{result.short_url}</span>
              <button
                onClick={() => copyToClipboard(result.short_url)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                  copied
                    ? "bg-green-500/20 text-green-400"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                )}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <a
                href={result.short_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-white/10 text-slate-300 hover:bg-white/20 transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                Visit
              </a>
            </div>
            <p className="text-slate-500 text-xs mt-2 truncate">
              Original: {result.original_url}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
