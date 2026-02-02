'use client';

import { useState } from 'react';

export default function AccountCard({ account, activeId, onSetActive }: { account: any; activeId?: string; onSetActive?: (id: string) => void }) {
  const [loading, setLoading] = useState(false);
  const isActive = (String(account.id || account.login || '') === String(activeId || ''));

  async function handleSetActive() {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8001/mt5/set-active', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id: String(account.id || account.login || '') })
      });
      if (res.ok) {
        onSetActive && onSetActive(String(account.id || account.login || ''));
      } else {
        console.error('Failed to set active');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 bg-white/5 border border-white/5 rounded-lg">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-slate-400">Account</div>
          <div className="font-medium">{account.name || account.id || '—'}</div>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-400">Balance</div>
          <div className="font-semibold">${account.balance?.toFixed(2) ?? '0.00'}</div>
        </div>
      </div>

      <div className="mt-3 text-sm text-slate-400">
        Equity: <span className="text-white">{account.equity?.toFixed(2) ?? '—'}</span> · Leverage: <span className="text-white">1:{account.leverage ?? '—'}</span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button onClick={handleSetActive} disabled={loading} className={`px-2 py-1 rounded text-sm ${isActive ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-white'}`}>
          {isActive ? 'Active' : 'Select'}
        </button>
        {isActive && <div className="text-xs text-slate-400">Selected on server</div>}
      </div>
    </div>
  );
}
