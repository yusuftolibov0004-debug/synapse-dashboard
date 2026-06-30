'use client';

import { AgentEvent } from '@/types/events';

const TYPE_STYLES: Record<string, string> = {
  agent_start: 'border-blue-500 text-blue-300',
  agent_done: 'border-green-500 text-green-300',
  agent_error: 'border-red-500 text-red-300',
  task_start: 'border-purple-500 text-purple-300',
  task_done: 'border-purple-400 text-purple-200',
  consensus_vote: 'border-amber-500 text-amber-300',
};

export default function EventLog({ events }: { events: AgentEvent[] }) {
  return (
    <div className="h-full overflow-y-auto flex flex-col-reverse gap-2 p-4">
      {[...events].reverse().map((e, i) => (
        <div
          key={i}
          className={`border-l-2 pl-3 py-1 text-sm bg-white/5 rounded-r ${TYPE_STYLES[e.type] || 'border-gray-500 text-gray-300'}`}
        >
          <div className="flex justify-between items-center">
            <span className="font-medium">{e.agentName}</span>
            <span className="text-[10px] text-gray-500">
              {new Date(e.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <div className="text-xs text-gray-400 truncate">{e.message}</div>
        </div>
      ))}
      {events.length === 0 && (
        <div className="text-center text-gray-600 mt-10 text-sm">
          Hodisalar kutilmoqda... Backend&apos;ni ishga tushiring.
        </div>
      )}
    </div>
  );
}