import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const ChatbotContext = createContext(null);

export function ChatbotProvider({ children }) {
  const { token, userEmail } = useAuth();
  const [chatbots, setChatbots] = useState([]);
  const [activeBotId, setActiveBotId] = useState(null);

  // Load from local storage on mount or user change
  useEffect(() => {
    if (userEmail) {
      const storedBots = localStorage.getItem(`askit_bots_${userEmail}`);
      if (storedBots) {
        try {
          const parsed = JSON.parse(storedBots);
          setChatbots(parsed);
          if (parsed.length > 0 && !activeBotId) {
            setActiveBotId(parsed[0].id);
          }
        } catch (e) {
          console.error("Failed to parse chatbots from localStorage", e);
          setChatbots([]);
        }
      } else {
        setChatbots([]);
        setActiveBotId(null);
      }
    } else {
      setChatbots([]);
      setActiveBotId(null);
    }
  }, [userEmail]); // activeBotId intentionally omitted from deps to avoid overrides

  // Save to local storage whenever chatbots change
  useEffect(() => {
    if (userEmail) {
      localStorage.setItem(`askit_bots_${userEmail}`, JSON.stringify(chatbots));
    }
  }, [chatbots, userEmail]);

  const createChatbot = useCallback((name, description) => {
    const newBot = {
      id: `bot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      created_at: new Date().toISOString(),
      avatarColor: `hsl(${Math.random() * 360}, 70%, 50%)`, // Random pleasant color
    };
    
    setChatbots(prev => [newBot, ...prev]);
    setActiveBotId(newBot.id); // auto-select the new bot
    return newBot;
  }, []);

  const deleteChatbot = useCallback((botId) => {
    setChatbots(prev => {
      const filtered = prev.filter(b => b.id !== botId);
      // If we deleted the active bot, switch to another one if available
      if (botId === activeBotId) {
        setActiveBotId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  }, [activeBotId]);

  return (
    <ChatbotContext.Provider value={{
      chatbots,
      activeBotId,
      setActiveBotId,
      createChatbot,
      deleteChatbot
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
