import { useState, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChatbots } from '../context/ChatbotContext';
import { apiUploadPDF } from '../api/client';
import './FileUpload.css';

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileUpload() {
  const { token } = useAuth();
  const { chatbots, activeBotId, setActiveBotId } = useChatbots();
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const uploadFile = useCallback(async (file) => {
    const id = Date.now() + Math.random();
    setFiles(prev => [...prev, {
      id, name: file.name, size: file.size, status: 'uploading', progress: 0,
    }]);

    try {
      const data = await apiUploadPDF(token, file);
      setFiles(prev => prev.map(f =>
        f.id === id ? { ...f, status: 'done', message: data.message } : f
      ));
    } catch (err) {
      setFiles(prev => prev.map(f =>
        f.id === id ? { ...f, status: 'error', message: err.message } : f
      ));
    }
  }, [token]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files).filter(f => f.type === 'application/pdf');
    dropped.forEach(uploadFile);
  }, [uploadFile]);

  const handleSelect = (e) => {
    Array.from(e.target.files).forEach(uploadFile);
    e.target.value = '';
  };

  const removeFile = (id) => setFiles(prev => prev.filter(f => f.id !== id));

  return (
    <div className="file-upload-section">
      <div className="upload-bot-selector" style={{ marginBottom: '20px' }}>
        <label htmlFor="bot-select" style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
          Upload to Chatbot:
        </label>
        {chatbots.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '8px 12px', background: 'var(--bg-hover)', borderRadius: '8px' }}>
            You haven't created any chatbots yet. Please create one to upload PDFs.
          </div>
        ) : (
          <select
            id="bot-select"
            value={activeBotId || ''}
            onChange={(e) => setActiveBotId(e.target.value)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-main)', fontSize: '0.95rem' }}
          >
            <option value="" disabled>Select a chatbot...</option>
            {chatbots.map(bot => (
              <option key={bot.id} value={bot.id}>{bot.name}</option>
            ))}
          </select>
        )}
      </div>

      <div
        className={`drop-zone ${dragging ? 'dragging' : ''} ${!activeBotId ? 'disabled' : ''}`}
        onDragOver={(e) => { 
          if (!activeBotId) return;
          e.preventDefault(); 
          setDragging(true); 
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          if (!activeBotId) return;
          handleDrop(e);
        }}
        onClick={() => {
          if (activeBotId) inputRef.current?.click();
        }}
        role="button"
        tabIndex={0}
        id="file-drop-zone"
        style={{ opacity: !activeBotId ? 0.5 : 1, cursor: !activeBotId ? 'not-allowed' : 'pointer' }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          multiple
          onChange={handleSelect}
          style={{ display: 'none' }}
          id="file-input"
        />
        <div className="drop-icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="url(#uploadGrad)" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
            <defs>
              <linearGradient id="uploadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1"/>
                <stop offset="100%" stopColor="#8b5cf6"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        <p className="drop-title">
          {dragging ? 'Release to upload' : 'Drop PDFs here or click to browse'}
        </p>
        <p className="drop-hint">Supports PDF files · Multiple files allowed</p>
        <button
          className="btn btn-primary btn-sm"
          onClick={(e) => { 
            e.stopPropagation(); 
            if (activeBotId) inputRef.current?.click(); 
          }}
          style={{ marginTop: 12 }}
          disabled={!activeBotId}
        >
          Choose Files
        </button>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="file-list">
          <h4 className="file-list-title">Uploaded Files</h4>
          {files.map(f => (
            <div key={f.id} className={`file-item ${f.status}`}>
              <div className="file-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div className="file-info">
                <span className="file-name">{f.name}</span>
                <span className="file-meta">{formatSize(f.size)}</span>
              </div>
              <div className="file-status">
                {f.status === 'uploading' && (
                  <div className="spinner" style={{ width: 16, height: 16 }} />
                )}
                {f.status === 'done' && (
                  <span className="badge badge-success">✓ Uploaded</span>
                )}
                {f.status === 'error' && (
                  <span className="badge" style={{ background: 'var(--error-bg)', color: 'var(--error)', border: '1px solid rgba(239,68,68,0.2)' }}>
                    Failed
                  </span>
                )}
              </div>
              <button
                className="file-remove"
                onClick={() => removeFile(f.id)}
                title="Remove"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
