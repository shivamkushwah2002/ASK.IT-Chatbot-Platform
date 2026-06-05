import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { apiGetChatHistory, apiSendMessage } from '../api/client';
import { useAuth } from './AuthContext';
import { useChatbots } from './ChatbotContext';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { token } = useAuth();
  const { chatbots, activeBotId } = useChatbots();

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

  const sendMessage = useCallback(async (question) => {
    if (!question.trim() || sending || !activeBotId) return;

    const currentBot = chatbots.find(b => b.id === activeBotId);

    const userMsg = { role: 'user', content: question, id: Date.now() };
    const botMsgId = Date.now() + 1;
    const botMsg = {
      role: 'assistant',
      content: '',
      id: botMsgId,
      sources: [],
      sourcesUsed: 0,
      isTest: true,
    };

    setMessages(prev => [...prev, userMsg, botMsg]);
    setSending(true);

    try {
      await apiSendMessage(
        token,
        activeBotId,
        question,
        (tokenChunk) => {
          // Append incoming token chunk to bot message
          setMessages(prev =>
            prev.map(msg =>
              msg.id === botMsgId
                ? { ...msg, content: msg.content + tokenChunk }
                : msg
            )
          );
        },
        (finalPayload) => {
          // Finalize content and load citations
          setMessages(prev =>
            prev.map(msg =>
              msg.id === botMsgId
                ? {
                    ...msg,
                    content: finalPayload.answer,
                    sources: finalPayload.sources || [],
                    sourcesUsed: finalPayload.sources_used || 0,
                  }
                : msg
            )
          );
          // Refresh history after a new message
          fetchHistory();
        },
        null,
        currentBot?.system_prompt || '',
        currentBot?.temperature ?? 0.3
      );
    } catch (err) {
      // Remove bot message and show error instead
      setMessages(prev => [
        ...prev.filter(m => m.id !== botMsgId),
        {
          role: 'assistant',
          content: `⚠️ ${err.message}`,
          id: Date.now() + 2,
          isError: true,
        }
      ]);
    } finally {
      setSending(false);
    }
  }, [token, activeBotId, sending, fetchHistory, chatbots]);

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
