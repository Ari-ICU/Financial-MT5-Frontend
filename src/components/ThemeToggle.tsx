'use client';

import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  // Start as null to render the same on server and client during hydration
  const [theme, setTheme] = useState<'light'|'dark'|null>(null);

  useEffect(() => {
    // detect saved preference or system setting only on client
    const saved = localStorage.getItem('theme') as 'light'|'dark' | null;
    const prefersDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const t = saved || (prefersDark ? 'dark' : 'light');
    setTheme(t);
  }, []);

  useEffect(() => {
    if (theme === null) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const display = theme === null ? ' ' : (theme === 'dark' ? '🌙' : '☀️');

  return (
    <button aria-label="Toggle theme" onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))} className="p-2 rounded-md bg-slate-800/20" suppressHydrationWarning>
      {display}
    </button>
  );
}
