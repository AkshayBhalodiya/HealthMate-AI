import { apiClient } from './api-client';

export interface AssistantMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
  safetyFlagged?: boolean;
}

export interface AssistantConversation {
  _id: string;
  title: string;
  language: 'en' | 'hi' | 'gu';
  authorizedReportIds: string[];
  messages: AssistantMessage[];
  updatedAt: string;
}

export const assistantService = {
  async sendMessage(payload: {
    message: string;
    conversationId?: string;
    language?: 'en' | 'hi' | 'gu';
    authorizedReportIds?: string[];
  }): Promise<AssistantConversation> {
    const res = await apiClient.post('/ai/chat', payload);
    return res.data.data;
  },

  async listHistory(): Promise<AssistantConversation[]> {
    const res = await apiClient.get('/ai/chat/history');
    return res.data.data;
  },

  async getConversation(id: string): Promise<AssistantConversation> {
    const res = await apiClient.get(`/ai/chat/${id}`);
    return res.data.data;
  },

  async deleteConversation(id: string): Promise<void> {
    await apiClient.delete(`/ai/chat/${id}`);
  },
};
