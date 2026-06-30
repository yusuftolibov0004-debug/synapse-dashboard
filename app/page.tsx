'use client';

import dynamic from 'next/dynamic';
import { useEventBus } from '@/hooks/useEventBus';
import EventLog from '@/components/EventLog';

const AgentNetwork = dynamic(() => import('@/components/AgentNetwork'), { ssr: false });

export default function Home() {
  const { events, connected } = useEventBus();

  return (
    <main className="h-screen w-screen bg-black text-white flex flex-col overflow-hidden">
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div>
          <h1 className="text-xl font-medium tracking-tight">Synapse Core</h1>
          <p className="text-xs text-gray-500">Multi-agent operating runtime</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-500'}`} />
          {connected ? 'Kernel ulangan' : 'Kernel kutilmoqda...'}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 relative">
          <AgentNetwork events={events} />
        </div>
        <div className="w-80 border-l border-white/10 flex flex-col">
          <div className="px-4 py-3 border-b border-white/10 text-sm text-gray-400">
            Live hodisalar
          </div>
          <EventLog events={events} />
        </div>
      </div>
    </main>
  );
}