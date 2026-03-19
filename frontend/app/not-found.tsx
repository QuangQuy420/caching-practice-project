import Link from 'next/link';
import { Scissors } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-purple to-brand-violet rounded-full blur-xl opacity-30" />
        <div className="relative w-20 h-20 rounded-2xl btn-gradient-purple flex items-center justify-center mx-auto">
          <Scissors className="w-10 h-10 text-white" />
        </div>
      </div>
      <h1 className="text-8xl font-black text-gradient-purple mb-4">404</h1>
      <h2 className="text-2xl font-semibold text-white mb-3">Link not found</h2>
      <p className="text-slate-400 mb-8 max-w-md">
        This short URL doesn't exist, has expired, or has been deleted.
      </p>
      <Link
        href="/"
        className="btn-gradient-purple px-6 py-3 rounded-xl text-white font-semibold hover:opacity-90 transition-opacity shadow-lg"
      >
        ← Create a new link
      </Link>
    </div>
  );
}
