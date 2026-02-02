'use client';

import { useEffect, useState } from 'react';

type Action = 'buy' | 'sell' | 'close_profit' | 'close_loss' | 'close_all';

export default function TradePanel() {
  const [recent, setRecent] = useState<string[]>([]);
  const [account, setAccount] = useState('');
  const [volume, setVolume] = useState('0.01');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch('http://localhost:8001/mt5/status');
        if (!res.ok) return;
        const data = await res.json();
        if (mounted) {
          setRecent(data.recent_logins || []);
          if (data.recent_logins && data.recent_logins.length > 0) setAccount(prev => prev || data.recent_logins[0]);
        }
      } catch { }
    }
    load();
    const i = setInterval(load, 5000);
    return () => { mounted = false; clearInterval(i); };
  }, []);

  async function doAction(action: Action) {
    if (!account) return setMessage('Select account first');
    if ((action === 'close_all') && !confirm('Close ALL positions for ' + account + '?')) return;

    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('http://localhost:8001/mt5/trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: account, action, volume: parseFloat(volume) || 0.01 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.message || 'Error');
      setMessage(data.message || 'OK');
    } catch (err: unknown) {
      const msgVal = (err && typeof err === 'object' && 'message' in err) ? (err as { message?: unknown }).message : err;
      const msg = typeof msgVal === 'string' ? msgVal : String(msgVal);
      setMessage(msg || 'Request failed');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 4000);
    }
  }

  return (
    <div className="p-4 bg-white/5 border border-white/5 rounded-lg space-y-3">
      <h3 className="text-sm text-slate-400">Quick Trade</h3>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Account</label>
          <select value={account} onChange={(e) => setAccount(e.target.value)} className="w-full p-2 bg-slate-800/20 rounded">
            <option value="">— Select account —</option>
            {recent.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Volume</label>
          <input value={volume} onChange={e => setVolume(e.target.value)} className="w-full p-2 bg-slate-800/20 rounded" />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button disabled={loading} onClick={() => doAction('buy')} className="px-3 py-2 rounded bg-green-600 text-white">Buy</button>
        <button disabled={loading} onClick={() => doAction('sell')} className="px-3 py-2 rounded bg-red-600 text-white">Sell</button>
        <button disabled={loading} onClick={() => doAction('close_profit')} className="px-3 py-2 rounded bg-emerald-700 text-white">Close Profit</button>
        <button disabled={loading} onClick={() => doAction('close_loss')} className="px-3 py-2 rounded bg-orange-600 text-white">Close Loss</button>
        <button disabled={loading} onClick={() => doAction('close_all')} className="px-3 py-2 rounded bg-slate-700 text-white">Close All</button>
      </div>

      {message && <div className="text-sm text-cyan-200 mt-2">{message}</div>}
    </div>
  );
}
