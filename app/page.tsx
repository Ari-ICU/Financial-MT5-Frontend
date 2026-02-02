import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 font-sans dark:bg-black p-6">
      <div className="max-w-2xl text-center p-8 bg-white/5 border border-white/10 rounded-2xl">
        <h1 className="text-2xl font-bold mb-4">Trading Bot</h1>
        <p className="text-slate-400 mb-6">Monitor your MT5 terminal and manage trades from the dashboard.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/dashboard" className="px-4 py-2 rounded-md bg-blue-600 text-white">Open Dashboard</Link>
          <Link href="/login" className="px-4 py-2 rounded-md bg-slate-800 text-white">Connect Terminal</Link>
        </div>
      </div>
    </div>
  );
}
