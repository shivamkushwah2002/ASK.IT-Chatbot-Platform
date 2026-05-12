import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { apiGetSessions, apiGetMessages, apiSendMessage } from '../api/client';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { token } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  // Fetch all sessions on mount / token change
  const fetchSessions = useCallback(async () => {
    if (!token) return;
    setLoadingSessions(true);
    try {
      const data = await apiGetSessions(token);
      setSessions(data);
    } catch (_) {
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchSessions();
    else {
      setSessions([]);
      setMessages([]);
      setCurrentSessionId(null);
    }
  }, [token, fetchSessions]);

  // Load messages for a session
  const loadSession = useCallback(async (sessionId) => {
    setCurrentSessionId(sessionId);
    setLoadingMessages(true);
    setMessages([]);
    try {
      const data = await apiGetMessages(token, sessionId);
      setMessages(data);
    } catch (_) {
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }, [token]);

  // Start a fresh session (no server call needed — first message creates it)
  const startNewChat = useCallback(() => {
    setCurrentSessionId(null);
    setMessages([]);
  }, []);

  // Send a message
  const sendMessage = useCallback(async (question) => {
    if (!question.trim() || sending) return;

    const userMsg = { role: 'user', content: question, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setSending(true);

    try {
      const data = await apiSendMessage(token, question, currentSessionId);
      const sessionId = data.session_id || currentSessionId;

      const botMsg = {
        role: 'assistant',
        content: data.answer || 'No response received.',
        id: Date.now() + 1,
      };

      setMessages(prev => [...prev, botMsg]);

      // Update or create session in sidebar
      if (sessionId) {
        setCurrentSessionId(sessionId);
        setSessions(prev => {
          const exists = prev.find(s => (s.id || s.session_id) === sessionId);
          if (exists) return prev;
          return [{ id: sessionId, session_id: sessionId, title: question.slice(0, 40) }, ...prev];
        });
      }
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
  }, [token, currentSessionId, sending]);

  return (
    <ChatContext.Provider value={{
      sessions, currentSessionId, messages,
      loadingSessions, loadingMessages, sending,
      fetchSessions, loadSession, startNewChat, sendMessage,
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
