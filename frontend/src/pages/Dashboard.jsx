import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useChat } from '../context/ChatContext';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import FileUpload from '../components/FileUpload';
import DashboardHome from './DashboardHome';
import CreateBotModal from '../components/CreateBotModal';
import './Dashboard.css';

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loadSession } = useChat();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Derive current tab: no search → home, ?tab=chat → chat, ?tab=upload → upload
  const tab = searchParams.get('tab') || 'home';

  // Called from DashboardHome to switch to chat (and optionally load a session)
  const handleStartChat = (sessionId = null) => {
    if (sessionId) {
      loadSession(sessionId);
    }
    navigate('/dashboard?tab=chat');
  };

  return (
    <div className="app-layout">
      <Sidebar onOpenCreateBot={() => setIsModalOpen(true)} />

      <div className="main-content">
        {tab === 'home' && (
          <DashboardHome onStartChat={handleStartChat} onOpenCreateBot={() => setIsModalOpen(true)} />
        )}

        {tab === 'chat' && (
          <div className="dashboard-panel">
            <ChatWindow />
          </div>
        )}

        {tab === 'upload' && (
          <div className="dashboard-panel">
            <div className="upload-panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Knowledge Base</h2>
                  <p className="panel-desc">Upload PDFs to let your AI answer questions from them.</p>
                </div>
                <span className="badge badge-primary">RAG Powered</span>
              </div>
              <FileUpload />
            </div>
          </div>
        )}
      </div>

      <CreateBotModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
