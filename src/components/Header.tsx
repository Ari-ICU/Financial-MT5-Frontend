'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  const [status, setStatus] = useState('disconnected');

  useEffect(() => {
    let mounted = true;
    async function poll() {
      try {
        const res = await fetch('http://localhost:8001/mt5/status');
        if (!res.ok) return;
        const data = await res.json();
        if (mounted) setStatus(data.status || 'disconnected');
      } catch (e) {
        // ignore
      }
    }
    poll();
    const i = setInterval(poll, 5000);
    return () => { mounted = false; clearInterval(i); };
  }, []);

  const connected = status === 'connected';

  return (
    <header className="w-full border-b border-white/5 bg-white/5 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/" className="font-bold text-lg">Trading Bot</Link>
          <nav className="hidden md:flex space-x-3 text-sm text-slate-400">
            <Link href="/dashboard" className="hover:text-slate-200">Dashboard</Link>
            <Link href="/login" className="hover:text-slate-200">Connect</Link>
          </nav>
        </div>
        <div className="flex items-center space-x-4">
          <span className={`px-3 py-1 text-sm rounded-full ${connected ? 'bg-green-600/30 text-green-200' : 'bg-red-600/30 text-red-200'}`}>
            {status.toUpperCase()}
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
