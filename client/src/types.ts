// Re-export shared domain types
export * from '../../shared/types.js';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  suggestedWorkflow?: any;
}
