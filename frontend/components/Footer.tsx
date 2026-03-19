export function Footer() {
  return (
    <footer className="border-t border-white/5 py-8 px-6 mt-auto">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-slate-600 text-sm">Built with</span>
          <span className="text-red-400 text-sm">♥</span>
          <span className="text-slate-600 text-sm">·</span>
          <span className="text-slate-600 text-sm">FastAPI + Redis + Next.js</span>
        </div>
        <div className="flex items-center gap-6 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500 inline-block"></span>
            Cache-aside reads
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 inline-block"></span>
            Write-through on create
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500 inline-block"></span>
            Sliding window rate limit
          </span>
        </div>
      </div>
    </footer>
  );
}
