'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Bot, Plus, Send, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/components/providers/auth-provider';
import { useLanguage } from '@/components/providers/language-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { assistantService } from '@/services/assistant.service';
import { reportsService } from '@/services/reports.service';

const QUICK_PROMPTS = [
  'Explain my latest blood report in simple words.',
  'What are the important observations in my report?',
  'What questions should I ask my doctor?',
  'What foods support a balanced diet?',
];

export default function AiAssistantPage() {
  const { user, signOut } = useAuth();
  const { language } = useLanguage();

  const [selectedConversationId, setSelectedConversationId] = useState<
    string | undefined
  >(undefined);
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'hi' | 'gu'>(
    language,
  );
  const [selectedReportIds, setSelectedReportIds] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: history, refetch: refetchHistory } = useQuery({
    queryKey: ['assistant-history'],
    queryFn: () => assistantService.listHistory(),
    enabled: Boolean(user),
  });

  const { data: reportsData } = useQuery({
    queryKey: ['assistant-reports'],
    queryFn: () => reportsService.listReports({ page: 1, limit: 20 }),
    enabled: Boolean(user),
  });

  const activeConversation = history?.find(
    (c) => c._id === selectedConversationId,
  );

  const toggleReport = (id: string) => {
    setSelectedReportIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSend = async (text?: string) => {
    const messageToSend = (text ?? input).trim();
    if (!messageToSend || sending) return;

    setSending(true);
    setError(null);
    try {
      const updated = await assistantService.sendMessage({
        message: messageToSend,
        conversationId: selectedConversationId,
        language: selectedLanguage,
        authorizedReportIds: selectedReportIds,
      });
      setSelectedConversationId(updated._id);
      if (!text) setInput('');
      await refetchHistory();
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      setError(
        typeof msg === 'string'
          ? msg
          : 'Could not reach AI Assistant. Ensure OPENAI_API_KEY is configured.',
      );
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    await assistantService.deleteConversation(id);
    if (selectedConversationId === id) {
      setSelectedConversationId(undefined);
    }
    await refetchHistory();
  };

  return (
    <AppShell
      userName={user?.fullName}
      userEmail={user?.email}
      onSignOut={signOut}
    >
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Conversations</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedConversationId(undefined)}
              >
                <Plus className="h-3.5 w-3.5" />
                New
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {!history || history.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  No conversations yet. Start by asking a question.
                </p>
              ) : (
                history.map((conv) => (
                  <div
                    key={conv._id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                      conv._id === selectedConversationId
                        ? 'border-[#2563EB] bg-blue-50/60 text-[#0F172A]'
                        : 'border-slate-200 bg-white text-[#64748B]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedConversationId(conv._id)}
                      className="flex-1 truncate text-left font-medium"
                    >
                      {conv.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(conv._id)}
                      className="ml-2 text-slate-400 hover:text-[#DC2626]"
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Authorized Reports</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {!reportsData || reportsData.items.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  Upload reports to include them as context.
                </p>
              ) : (
                reportsData.items.map((rep) => (
                  <label
                    key={rep._id}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-100 px-2.5 py-2 text-xs hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedReportIds.includes(rep._id)}
                      onChange={() => toggleReport(rep._id)}
                    />
                    <span className="truncate font-medium text-[#0F172A]">
                      {rep.originalFileName}
                    </span>
                  </label>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="flex flex-col lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <Bot className="h-4 w-4" />
              </div>
              <CardTitle className="text-base">
                AI Health Assistant
              </CardTitle>
            </div>
            <select
              value={selectedLanguage}
              onChange={(e) =>
                setSelectedLanguage(e.target.value as 'en' | 'hi' | 'gu')
              }
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-[#0F172A]"
              aria-label="Assistant language"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="gu">Gujarati (ગુજરાતી)</option>
            </select>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between p-5">
            <div className="min-h-[320px] space-y-4 overflow-y-auto pr-1">
              {!activeConversation ? (
                <div className="space-y-4 py-6">
                  <p className="text-sm text-[#64748B]">
                    Ask questions about your medical reports, lab terminology,
                    or general lifestyle education in English, Hindi, or
                    Gujarati.
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSend(q)}
                        className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-left text-xs font-medium text-[#0F172A] hover:border-[#2563EB]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                activeConversation.messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      m.role === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-slate-200 bg-[#F8FAFC] text-[#0F172A]'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-[#DC2626]"
                >
                  {error}
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex gap-2"
              >
                <Input
                  placeholder="Ask a health or report question..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={sending || !user}
                />
                <Button type="submit" disabled={sending || !user || !input.trim()}>
                  <Send className="h-4 w-4" />
                  {sending ? 'Sending...' : 'Send'}
                </Button>
              </form>
              <p className="text-[11px] text-[#64748B]">
                Educational guidance only — not a medical diagnosis or
                prescription. Consult a qualified doctor for medical advice.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
