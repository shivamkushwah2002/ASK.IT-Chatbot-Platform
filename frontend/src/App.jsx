import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import { ChatbotProvider } from './context/ChatbotContext';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Embed from './pages/Embed';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <ChatbotProvider>
            <ChatProvider>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/embed"
                  element={
                    <ProtectedRoute>
                      <Embed />
                    </ProtectedRoute>
                  }
                />
                {/* Fallback */}
                <Route path="*" element={<Landing />} />
              </Routes>
            </ChatProvider>
          </ChatbotProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
