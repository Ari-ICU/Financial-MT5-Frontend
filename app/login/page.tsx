'use client';

import { useState, FormEvent, useEffect, useCallback } from 'react';

interface AccountInfo {
    balance?: number;
    equity?: number;
    leverage?: number;
    name?: string;
    [key: string]: any;
}

export default function MT5LoginPage() {
    const [accountID, setAccountID] = useState('');
    const [currentActiveID, setCurrentActiveID] = useState<string | null>(null);
    const [recentLogins, setRecentLogins] = useState<string[]>([]);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true); // Initial loading state
    const [connecting, setConnecting] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState('disconnected');
    const [accountInfo, setAccountInfo] = useState<AccountInfo | null>(null);

    // ─── Poll core data ────────────────────────────────────────
    const fetchCoreData = useCallback(async () => {
        let active: string | null = null;
        try {
            const activeRes = await fetch('http://localhost:8001/mt5/active-id');
            if (activeRes.ok) {
                const data = await activeRes.json();
                active = data.active_account_id ? String(data.active_account_id) : null;
                setCurrentActiveID(active);
            }

            const statusRes = await fetch('http://localhost:8001/mt5/status');
            if (statusRes.ok) {
                const data = await statusRes.json();
                setConnectionStatus(data.status || 'disconnected');
                const recents = data.recent_logins || [];
                setRecentLogins(recents);

                // Auto-select first recent if nothing is active yet
                if (!active && recents.length > 0 && !accountID) {
                    setAccountID(recents[0]);
                }
            }
        } catch (err) {
            console.error('Polling error:', err);
        } finally {
            setLoading(false); // Ensure loading stops even on error
        }
    }, [accountID]);

    const loadAccountInfo = useCallback(async (id: string) => {
        try {
            const res = await fetch(`http://localhost:8001/mt5/account?account_id=${id}`);
            if (!res.ok) return;
            const data = await res.json();
            if (data.status !== 'error') {
                setAccountInfo(data);
                setConnectionStatus('connected');
            }
        } catch { }
    }, []);

    useEffect(() => {
        fetchCoreData();
        const interval = setInterval(fetchCoreData, 4000);
        return () => clearInterval(interval);
    }, [fetchCoreData]);

    useEffect(() => {
        if (currentActiveID) {
            loadAccountInfo(currentActiveID);
            const infoInt = setInterval(() => loadAccountInfo(currentActiveID), 5000);
            return () => clearInterval(infoInt);
        }
    }, [currentActiveID, loadAccountInfo]);

    // ─── Connect / switch ──────────────────────────────────────
    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const id = accountID.trim();
        if (!id) return setError('Select or enter an account');

        if (id === currentActiveID) {
            return setMessage(`Already monitoring ${id}`);
        }

        setConnecting(true);
        setMessage('Switching to ' + id + '...');

        try {
            const res = await fetch('http://localhost:8001/mt5/set-active', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ account_id: id }),
            });

            if (!res.ok) throw new Error('Failed to set active');

            setCurrentActiveID(id);
            setMessage(`Selected ${id} — waiting for data...`);
            await new Promise(r => setTimeout(r, 2000));
            await loadAccountInfo(id);
        } catch (err: any) {
            setError(err.message || 'Connection failed');
        } finally {
            setConnecting(false);
        }
    };

    const isSame = accountID === currentActiveID && currentActiveID !== null;

    // ─── UI ────────────────────────────────────────────────────
    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">Loading...</div>;

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-6">
            <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-2xl">
                <h1 className="text-2xl font-bold text-center mb-6">MT5 Terminal Connector</h1>

                <div className="mb-6 text-center">
                    <span className={`px-5 py-1.5 rounded-full text-sm font-semibold ${connectionStatus === 'connected' ? 'bg-green-600/40' : 'bg-red-600/40'
                        }`}>
                        {connectionStatus.toUpperCase()}
                    </span>
                </div>

                {currentActiveID && (
                    <p className="text-center text-cyan-300 mb-4">
                        Active: <strong>{currentActiveID}</strong>
                    </p>
                )}

                {accountInfo ? (
                    <div className="mb-6 p-5 bg-blue-950/30 border border-blue-500/30 rounded-xl">
                        <p>Balance: <strong>${accountInfo.balance?.toFixed(2)}</strong></p>
                        <p>Equity: <strong>${accountInfo.equity?.toFixed(2)}</strong></p>
                        <p>Leverage: <strong>1:{accountInfo.leverage}</strong></p>
                        {accountInfo.name && <p>Name: <strong>{accountInfo.name}</strong></p>}
                    </div>
                ) : currentActiveID ? (
                    <p className="text-yellow-300 text-center mb-4">
                        Waiting for heartbeat from {currentActiveID}...
                    </p>
                ) : null}

                {message && <p className="text-cyan-300 text-center mb-4">{message}</p>}
                {error && <p className="text-red-400 text-center mb-4">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">
                            Connected / Recent Accounts
                        </label>
                        <select
                            value={accountID}
                            onChange={e => setAccountID(e.target.value)}
                            className="w-full p-3 bg-slate-800 border border-slate-600 rounded-xl"
                            disabled={recentLogins.length === 0}
                        >
                            <option value="">— Select connected terminal —</option>
                            {recentLogins.map(id => (
                                <option key={id} value={id}>
                                    Account {id} {id === currentActiveID ? '(active)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Or enter manually</label>
                        <input
                            type="text"
                            value={accountID}
                            onChange={e => setAccountID(e.target.value.trim())}
                            placeholder="e.g. 270716956"
                            className="w-full p-3 bg-slate-800 border border-slate-600 rounded-xl"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={connecting || !accountID.trim() || isSame}
                        className={`w-full py-3 rounded-xl font-semibold ${isSame ? 'bg-green-700' : 'bg-blue-600 hover:bg-blue-500'
                            }`}
                    >
                        {connecting ? 'Switching...' : isSame ? 'Active' : 'Select & Connect'}
                    </button>
                </form>
            </div>
        </div>
    );
}