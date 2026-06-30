export interface AgentEvent {
  type: 'agent_start' | 'agent_done' | 'agent_error' | 'task_start' | 'task_done' | 'consensus_vote';
  agentName: string;
  message: string;
  data?: any;
  timestamp: string;
}

export interface AgentNode {
  id: string;
  name: string;
  status: 'idle' | 'active' | 'success' | 'error';
  lastMessage: string;
  position: [number, number, number];
}