import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { apiGetChatHistory, apiSendMessage } from '../api/client';
import { useAuth } from './AuthContext';
import { useChatbots } from './ChatbotContext';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { token } = useAuth();
  const { activeBotId } = useChatbots();

  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]); // raw ChatHistory records from backend
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [sending, setSending] = useState(false);

  // Fetch chat history for the active chatbot
  const fetchHistory = useCallback(async () => {
    if (!token || !activeBotId) return;
    setLoadingHistory(true);
    try {
      const data = await apiGetChatHistory(token, activeBotId);
      setHistory(data);
    } catch (_) {
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  }, [token, activeBotId]);

  // Re-fetch history whenever the active bot changes
  useEffect(() => {
    if (token && activeBotId) {
      fetchHistory();
    } else {
      setHistory([]);
      setMessages([]);
    }
  }, [token, activeBotId, fetchHistory]);

  // Reset messages when bot changes
  useEffect(() => {
    setMessages([]);
  }, [activeBotId]);

  const startNewChat = useCallback(() => {
    setMessages([]);
  }, []);

  /**
   * Send a message through the RAG pipeline.
   * Requires an active chatbot selected.
   */
  const sendMessage = useCallback(async (question) => {
    if (!question.trim() || sending || !activeBotId) return;

    const userMsg = { role: 'user', content: question, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setSending(true);

    try {
      const data = await apiSendMessage(token, activeBotId, question);

      const botMsg = {
        role: 'assistant',
        content: data.answer || 'No response received.',
        id: Date.now() + 1,
        sources: data.sources || [],
        sourcesUsed: data.sources_used || 0,
        isTest: data.mode === 'test',  // true when called from the dashboard
      };

      setMessages(prev => [...prev, botMsg]);

      // Refresh history after a new message
      fetchHistory();
    } catch (err) {
      const errMsg = {
        role: 'assistant',
        content: `⚠️ ${err.message}`,
        id: Date.now() + 1,
        isError: true,
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setSending(false);
    }
  }, [token, activeBotId, sending, fetchHistory]);

  return (
    <ChatContext.Provider value={{
      messages,
      history,
      loadingHistory,
      sending,
      fetchHistory,
      startNewChat,
      sendMessage,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
