'use client';

import AccountCard from '@/src/components/AccountCard';
import DashboardChart from '@/src/components/DashboardChart';
import TradePanel from '@/src/components/TradePanel';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [accounts, setAccounts] = useState<Array<any>>([]);
  const [activeId, setActiveId] = useState<string | undefined>(undefined);

  async function fetchData() {
    try {
      const res = await fetch('http://localhost:8001/mt5/status');
      if (!res.ok) return;
      const data = await res.json();
      const recents = data.recent_logins || [];
      setActiveId(data.active_account_id);

      const accountsData = await Promise.all(recents.slice(0, 3).map(async (id: string) => {
        try {
          const r = await fetch(`http://localhost:8001/mt5/account?account_id=${id}`);
          if (!r.ok) return { id };
          return await r.json();
        } catch {
          return { id };
        }
      }));
      setAccounts(accountsData);
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    fetchData();
    const i = setInterval(fetchData, 5000);
    return () => clearInterval(i);
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {accounts.length === 0 ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 bg-slate-800/20 rounded-lg animate-fade-in" />
          ))
        ) : (
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          accounts.map((a: any) => <AccountCard key={a.id || a.name} account={a} activeId={activeId} onSetActive={(id: string) => { setActiveId(id); fetchData(); }} />)
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <DashboardChart accountId={activeId || (accounts[0] && (accounts[0].id || accounts[0].login))} />
        </div>
        <div>
          <TradePanel />
        </div>
      </div>
    </div>
  );
}
