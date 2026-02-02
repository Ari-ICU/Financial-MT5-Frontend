'use client';

import { useEffect, useState, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

export default function DashboardChart({ accountId }: { accountId?: string }) {
  const [data, setData] = useState<Array<{ name: string; value: number }>>([]);
  const [pnl, setPnl] = useState<number | null>(null);
  const mounted = useRef(true);
  const MAX_POINTS = 60; // keep last 60 seconds by default

  useEffect(() => {
    mounted.current = true;
    async function fetchOnceAndContinue() {
      try {
        // determine which account to use
        let id = accountId;
        if (!id) {
          const s = await fetch('http://localhost:8001/mt5/status');
          if (!s.ok) return;
          const sd = await s.json();
          id = sd.active_account_id || (sd.recent_logins && sd.recent_logins[0]);
        }

        if (!id) return; // nothing to show yet

        async function tick() {
          try {
            const res = await fetch(`http://localhost:8001/mt5/account?account_id=${encodeURIComponent(id)}`);
            if (!res.ok) return;
            const d = await res.json();
            // compute pnl: prefer equity - balance, fallback to profit or 0
            let val = 0;
            if (typeof d.equity === 'number' && typeof d.balance === 'number') {
              val = d.equity - d.balance;
            } else if (typeof d.profit === 'number') {
              val = d.profit;
            }
            const now = new Date();
            const point = { name: now.toLocaleTimeString(), value: Math.round(val * 100) / 100 };

            setPnl(point.value);
            setData((prev) => {
              const next = [...prev, point];
              if (next.length > MAX_POINTS) next.splice(0, next.length - MAX_POINTS);
              return next;
            });
          } catch (e) {
            // ignore per-tick errors
            // console.debug(e);
          }
        }

        // initial fetch
        tick();
        const idInterval = setInterval(tick, 1000);
        return () => clearInterval(idInterval);
      } catch (e) {
        // ignore
      }
    }

    const stopPromise = fetchOnceAndContinue();

    return () => {
      mounted.current = false;
    };
  }, [accountId]);

  const color = pnl === null ? '#60a5fa' : (pnl >= 0 ? '#34d399' : '#fb7185');
  const displayPnl = pnl === null ? '—' : (pnl >= 0 ? `+${pnl.toFixed(2)}` : pnl.toFixed(2));

  return (
    <div className="w-full h-60 p-4 bg-white/5 border border-white/5 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm text-slate-400">P&L (real-time)</h3>
        <div className="text-sm">
          <span className="text-slate-400 mr-2">Current</span>
          <span style={{ color }} className="font-semibold">{displayPnl}</span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" hide />
          <YAxis />
          <Tooltip formatter={(value: number) => value.toFixed(2)} />
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
