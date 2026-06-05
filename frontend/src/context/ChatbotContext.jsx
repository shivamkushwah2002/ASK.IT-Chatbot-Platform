import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { apiGetChatbot, apiCreateChatbot, apiUpdateChatbot, apiDeleteChatbot } from '../api/client';

const ChatbotContext = createContext(null);

export function ChatbotProvider({ children }) {
  const { token } = useAuth();

  // The single chatbot for this user (backend MVP: one per user)
  const [chatbot, setChatbot] = useState(null);
  const [activeBotId, setActiveBotId] = useState(null);
  const [loadingChatbot, setLoadingChatbot] = useState(false);
  const [chatbotError, setChatbotError] = useState(null);

  // Fetch the user's chatbot from the DB whenever token changes
  const fetchChatbot = useCallback(async () => {
    if (!token) return;
    setLoadingChatbot(true);
    setChatbotError(null);
    try {
      const data = await apiGetChatbot(token);
      setChatbot(data);
      if (data) setActiveBotId(data.id);
    } catch (err) {
      setChatbotError(err.message);
    } finally {
      setLoadingChatbot(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchChatbot();
    } else {
      setChatbot(null);
      setActiveBotId(null);
    }
  }, [token, fetchChatbot]);

  /**
   * Create a new chatbot via the API.
   * Backend is idempotent — returns existing one if already created.
   */
  const createChatbot = useCallback(async (nameOrPayload, description = '') => {
    const data = await apiCreateChatbot(token, nameOrPayload, description);
    setChatbot(data);
    setActiveBotId(data.id);
    return data;
  }, [token]);

  /**
   * Update an existing chatbot.
   */
  const updateChatbot = useCallback(async (id, nameOrPayload, description = '') => {
    const data = await apiUpdateChatbot(token, id, nameOrPayload, description);
    setChatbot(data);
    return data;
  }, [token]);

  /**
   * Delete an existing chatbot.
   */
  const deleteChatbot = useCallback(async (id) => {
    await apiDeleteChatbot(token, id);
    setChatbot(null);
    setActiveBotId(null);
  }, [token]);

  // Expose chatbots as an array for components that iterate (e.g. FileUpload selector)
  const chatbots = chatbot ? [chatbot] : [];

  return (
    <ChatbotContext.Provider value={{
      chatbot,
      chatbots,
      activeBotId,
      setActiveBotId,
      createChatbot,
      updateChatbot,
      deleteChatbot,
      fetchChatbot,
      loadingChatbot,
      chatbotError,
    }}>

      {children}
    </ChatbotContext.Provider>
  );
}

export function useChatbots() {
  const ctx = useContext(ChatbotContext);
  if (!ctx) throw new Error('useChatbots must be used within ChatbotProvider');
  return ctx;
}
