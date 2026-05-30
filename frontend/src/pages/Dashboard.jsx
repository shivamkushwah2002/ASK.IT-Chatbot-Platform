import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import FileUpload from '../components/FileUpload';
import DashboardHome from './DashboardHome';
import ChatAnalysis from './ChatAnalysis';
import CreateBotModal from '../components/CreateBotModal';
import './Dashboard.css';

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [botToEdit, setBotToEdit] = useState(null);

  // Derive current tab: no search → home, ?tab=chat → chat, ?tab=upload → upload, ?tab=analytics → analytics
  const tab = searchParams.get('tab') || 'home';

  const handleStartChat = () => {
    navigate('/dashboard?tab=chat');
  };

  const handleOpenCreateBot = (bot = null) => {
    setBotToEdit(bot);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setBotToEdit(null);
  };

  return (
    <div className="app-layout">
      <Sidebar onOpenCreateBot={() => handleOpenCreateBot(null)} />

      <div className="main-content">
        {tab === 'home' && (
          <DashboardHome
            onStartChat={handleStartChat}
            onOpenCreateBot={handleOpenCreateBot}
          />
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

        {tab === 'analytics' && (
          <div className="dashboard-panel">
            <div className="upload-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <ChatAnalysis />
            </div>
          </div>
        )}
      </div>

      <CreateBotModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        botToEdit={botToEdit}
      />
    </div>
  );
}

