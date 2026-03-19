'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Copy, Check, Trash2, BarChart2, ExternalLink, LinkIcon } from 'lucide-react';
import { URLResponse } from '@/lib/api';
import { timeAgo, truncate, cn } from '@/lib/utils';

const ROW_GRADIENTS = [
  'from-brand-purple to-brand-violet',
  'from-brand-cyan to-brand-teal',
  'from-brand-pink to-brand-red',
  'from-brand-green to-brand-mint',
];

interface UrlTableProps {
  urls: URLResponse[];
  onDelete: (code: string) => void;
}

export function UrlTable({ urls, onDelete }: UrlTableProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);

  const copyToClipboard = async (text: string, code: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleDelete = async (code: string) => {
    if (!confirm(`Delete short URL "${code}"?`)) return;
    setDeletingCode(code);
    try {
      onDelete(code);
    } finally {
      setDeletingCode(null);
    }
  };

  if (urls.length === 0) {
    return (
      <div className="glass rounded-2xl p-16 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl btn-gradient-purple flex items-center justify-center opacity-50">
          <LinkIcon className="w-8 h-8 text-white" />
        </div>
        <p className="text-slate-400 text-lg">No URLs shortened yet</p>
        <p className="text-slate-600 text-sm mt-1">Paste a URL above to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {urls.map((url, i) => (
        <div
          key={url.short_code}
          className="glass rounded-xl p-4 flex items-center gap-4 hover:bg-white/[0.07] transition-colors group"
        >
          {/* Color accent */}
          <div className={`w-1 h-12 rounded-full bg-gradient-to-b ${ROW_GRADIENTS[i % ROW_GRADIENTS.length]} flex-shrink-0`} />

          {/* URL info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-brand-cyan font-semibold">{url.short_code}</span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-500">{timeAgo(url.created_at)}</span>
              {url.expires_at && (
                <>
                  <span className="text-slate-600">·</span>
                  <span className="text-xs text-yellow-500/70">expires {timeAgo(url.expires_at)}</span>
                </>
              )}
            </div>
            <p className="text-slate-400 text-sm truncate mt-0.5">{truncate(url.original_url, 70)}</p>
          </div>

          {/* Click badge */}
          <div className="flex-shrink-0 text-center">
            <div className="btn-gradient-purple rounded-lg px-3 py-1.5 text-center min-w-[60px]">
              <div className="text-white font-bold text-sm">{url.click_count}</div>
              <div className="text-white/70 text-xs">clicks</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => copyToClipboard(url.short_url, url.short_code)}
              title="Copy short URL"
              className={cn(
                "p-2 rounded-lg transition-all",
                copiedCode === url.short_code
                  ? "bg-green-500/20 text-green-400"
                  : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
              )}
            >
              {copiedCode === url.short_code ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
            <a
              href={url.short_url}
              target="_blank"
              rel="noopener noreferrer"
              title="Visit URL"
              className="p-2 rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-all"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <Link
              href={`/analytics/${url.short_code}`}
              title="View analytics"
              className="p-2 rounded-lg bg-white/5 text-slate-400 hover:bg-brand-purple/30 hover:text-brand-purple transition-all"
            >
              <BarChart2 className="w-4 h-4" />
            </Link>
            <button
              onClick={() => handleDelete(url.short_code)}
              disabled={deletingCode === url.short_code}
              title="Delete URL"
              className="p-2 rounded-lg bg-white/5 text-slate-400 hover:bg-red-500/20 hover:text-red-400 transition-all disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
