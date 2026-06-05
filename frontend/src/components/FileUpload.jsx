import { useState, useRef, useCallback, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChatbots } from '../context/ChatbotContext';
import { apiUploadPDF, apiGetDocuments, apiRenameDocument, apiDeleteDocument, apiGetDocumentViewUrl, apiScrapeURL } from '../api/client';
import './FileUpload.css';

function formatSize(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

// ── Single Document Row ──────────────────────────────────────────────────────
function DocumentRow({ doc, token, onUpdated, onDeleted }) {
  const isUrl = doc.filename.startsWith('http://') || doc.filename.startsWith('https://');
  const [mode, setMode] = useState('view');         // 'view' | 'renaming' | 'deleting'
  const [renameValue, setRenameValue] = useState(doc.filename);
  const [renameError, setRenameError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const renameRef = useRef(null);

  useEffect(() => {
    if (mode === 'renaming') renameRef.current?.focus();
  }, [mode]);

  // ── Rename ─────────────────────────────────────────────────────────────────
  const handleRenameStart = () => {
    setRenameValue(doc.filename);
    setRenameError('');
    setMode('renaming');
  };

  const handleRenameSave = async () => {
    const name = renameValue.trim();
    if (!name) { setRenameError('Name cannot be empty'); return; }
    try {
      const updated = await apiRenameDocument(token, doc.id, name);
      onUpdated(updated);
      setMode('view');
    } catch (err) {
      setRenameError(err.message);
    }
  };

  const handleRenameCancel = () => {
    setRenameValue(doc.filename);
    setRenameError('');
    setMode('view');
  };

  const handleRenameKey = (e) => {
    if (e.key === 'Enter') handleRenameSave();
    if (e.key === 'Escape') handleRenameCancel();
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    setMode('deleting');
    setConfirmDelete(false);
    try {
      await apiDeleteDocument(token, doc.id);
      onDeleted(doc.id);
    } catch (err) {
      setMode('view');
      alert(`Delete failed: ${err.message}`);
    }
  };

  const isDeleting = mode === 'deleting';
  const isRenaming = mode === 'renaming';

  return (
    <>
      <div className={`file-item done ${isDeleting ? 'file-item-deleting' : ''}`}>
        {/* File / URL icon */}
        <div className="file-icon">
          {isUrl ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="10"/>
              <line x1="2" y1="12" x2="22" y2="12"/>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          )}
        </div>

        {/* File info / rename input */}
        <div className="file-info">
          {isRenaming ? (
            <div className="doc-rename-wrap">
              <input
                ref={renameRef}
                className={`doc-rename-input ${renameError ? 'doc-rename-error' : ''}`}
                value={renameValue}
                onChange={(e) => { setRenameValue(e.target.value); setRenameError(''); }}
                onKeyDown={handleRenameKey}
                id={`rename-input-${doc.id}`}
              />
              {renameError && <span className="doc-rename-err-msg">{renameError}</span>}
            </div>
          ) : (
            <>
              <span className="file-name">{doc.filename}</span>
              <span className="file-meta">
                {formatDate(doc.uploaded_at)}
                {doc.file_size ? ` · ${formatSize(doc.file_size)}` : ''}
              </span>
            </>
          )}
        </div>

        {/* Status / actions */}
        {isDeleting ? (
          <div className="doc-deleting-state">
            <div className="spinner" style={{ width: 14, height: 14 }} />
            <span>Deleting…</span>
          </div>
        ) : isRenaming ? (
          <div className="doc-actions">
            {/* Save */}
            <button
              className="doc-action-btn doc-action-save"
              onClick={handleRenameSave}
              title="Save name"
              id={`save-rename-${doc.id}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </button>
            {/* Cancel */}
            <button
              className="doc-action-btn doc-action-cancel"
              onClick={handleRenameCancel}
              title="Cancel"
              id={`cancel-rename-${doc.id}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        ) : (
          <div className="doc-actions">
            <span className="badge badge-success" style={{ marginRight: 8 }}>
              {isUrl ? '✓ Web Scraping' : '✓ Indexed'}
            </span>
            {/* View */}
            <a
              href={isUrl ? doc.filename : apiGetDocumentViewUrl(token, doc.id)}
              target="_blank"
              rel="noopener noreferrer"
              className="doc-action-btn doc-action-view"
              title={isUrl ? "Open website link" : "View PDF"}
              id={`view-btn-${doc.id}`}
            >
              {isUrl ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                  <polyline points="15 3 21 3 21 9"/>
                  <line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              )}
            </a>
            {/* Rename */}
            <button
              className="doc-action-btn doc-action-rename"
              onClick={handleRenameStart}
              title="Rename document"
              id={`rename-btn-${doc.id}`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            {/* Delete */}
            <button
              className="doc-action-btn doc-action-delete"
              onClick={() => setConfirmDelete(true)}
              title="Delete document"
              id={`delete-btn-${doc.id}`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Delete confirmation prompt */}
      {confirmDelete && (
        <div className="doc-confirm-row" id={`confirm-delete-${doc.id}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <span>
            Delete <strong>{doc.filename}</strong>? This will rebuild the knowledge base.
          </span>
          <button className="doc-confirm-btn doc-confirm-yes" onClick={handleDeleteConfirm} id={`confirm-yes-${doc.id}`}>
            Delete
          </button>
          <button className="doc-confirm-btn doc-confirm-no" onClick={() => setConfirmDelete(false)} id={`confirm-no-${doc.id}`}>
            Cancel
          </button>
        </div>
      )}
    </>
  );
}


// ── Main FileUpload Component ─────────────────────────────────────────────────
export default function FileUpload() {
  const { token } = useAuth();
  const { chatbots, activeBotId, setActiveBotId } = useChatbots();
  const [files, setFiles] = useState([]);           // in-session upload queue
  const [documents, setDocuments] = useState([]);   // persisted docs from DB
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [dragging, setDragging] = useState(false);
  
  // URL Scraping States
  const [scrapeUrl, setScrapeUrl] = useState('');
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState('');
  const [scrapeSuccess, setScrapeSuccess] = useState('');

  const inputRef = useRef(null);

  const refreshDocs = useCallback(async () => {
    if (!token || !activeBotId) return;
    const data = await apiGetDocuments(token, activeBotId).catch(() => []);
    setDocuments(data);
  }, [token, activeBotId]);

  // Fetch documents when the active bot changes
  useEffect(() => {
    if (!token || !activeBotId) { setDocuments([]); return; }
    setLoadingDocs(true);
    refreshDocs().finally(() => setLoadingDocs(false));
  }, [token, activeBotId, refreshDocs]);

  // ── Upload ─────────────────────────────────────────────────────────────────
  const uploadFile = useCallback(async (file) => {
    const id = Date.now() + Math.random();
    setFiles(prev => [...prev, { id, name: file.name, size: file.size, status: 'uploading' }]);

    try {
      const data = await apiUploadPDF(token, activeBotId, file);
      setFiles(prev => prev.map(f => f.id === id ? { ...f, status: 'done', message: data.message } : f));
      await refreshDocs();
    } catch (err) {
      setFiles(prev => prev.map(f => f.id === id ? { ...f, status: 'error', message: err.message } : f));
    }
  }, [token, activeBotId, refreshDocs]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    Array.from(e.dataTransfer.files).filter(f => {
      const ext = f.name.split('.').pop().toLowerCase();
      return ['pdf', 'txt', 'docx'].includes(ext);
    }).forEach(uploadFile);
  }, [uploadFile]);

  const handleSelect = (e) => {
    Array.from(e.target.files).forEach(uploadFile);
    e.target.value = '';
  };

  const handleScrape = async () => {
    const target = scrapeUrl.trim();
    if (!target) return;
    setScrapeError('');
    setScrapeSuccess('');
    setScraping(true);

    try {
      const data = await apiScrapeURL(token, activeBotId, target);
      setScrapeSuccess(data.message);
      setScrapeUrl('');
      await refreshDocs();
    } catch (err) {
      setScrapeError(err.message);
    } finally {
      setScraping(false);
    }
  };

  const removeFile = (id) => setFiles(prev => prev.filter(f => f.id !== id));

  // ── Doc callbacks ──────────────────────────────────────────────────────────
  const handleDocUpdated = useCallback((updated) => {
    setDocuments(prev => prev.map(d => d.id === updated.id ? updated : d));
  }, []);

  const handleDocDeleted = useCallback((docId) => {
    setDocuments(prev => prev.filter(d => d.id !== docId));
  }, []);

  return (
    <div className="file-upload-section">
      {/* Bot selector */}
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
            onChange={(e) => setActiveBotId(Number(e.target.value))}
            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-main)', fontSize: '0.95rem' }}
          >
            <option value="" disabled>Select a chatbot...</option>
            {chatbots.map(bot => (
              <option key={bot.id} value={bot.id}>{bot.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Drop zone */}
      <div
        className={`drop-zone ${dragging ? 'dragging' : ''} ${!activeBotId ? 'disabled' : ''}`}
        onDragOver={(e) => { if (!activeBotId) return; e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { if (!activeBotId) return; handleDrop(e); }}
        onClick={() => { if (activeBotId) inputRef.current?.click(); }}
        role="button"
        tabIndex={0}
        id="file-drop-zone"
        style={{ opacity: !activeBotId ? 0.5 : 1, cursor: !activeBotId ? 'not-allowed' : 'pointer' }}
      >
        <input ref={inputRef} type="file" accept=".pdf,.txt,.docx" multiple onChange={handleSelect} style={{ display: 'none' }} id="file-input" />
        <div className="drop-icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="url(#uploadGrad)" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
            <defs>
              <linearGradient id="uploadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--primary)"/>
                <stop offset="100%" stopColor="var(--primary)"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        <p className="drop-title">{dragging ? 'Release to upload' : 'Drop files here or click to browse'}</p>
        <p className="drop-hint">Supports PDF, TXT, and DOCX files · Multiple files allowed</p>
        <button
          className="btn btn-primary btn-sm"
          onClick={(e) => { e.stopPropagation(); if (activeBotId) inputRef.current?.click(); }}
          style={{ marginTop: 12 }}
          disabled={!activeBotId}
        >
          Choose Files
        </button>
      </div>

      {/* URL Scraper Section */}
      <div className={`scrape-zone ${!activeBotId ? 'disabled' : ''}`} style={{ opacity: !activeBotId ? 0.5 : 1 }}>
        <h4 className="scrape-title">Scrape Web Page</h4>
        <p className="scrape-desc">Paste a webpage URL to extract clean text and index it directly in your Knowledge Base.</p>
        <div className="scrape-input-group">
          <div className="scrape-input-wrap">
            <svg className="scrape-globe-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="2" y1="12" x2="22" y2="12"/>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
            </svg>
            <input
              type="text"
              className="scrape-input"
              placeholder="https://example.com/about-us"
              value={scrapeUrl}
              onChange={(e) => { setScrapeUrl(e.target.value); setScrapeError(''); setScrapeSuccess(''); }}
              disabled={!activeBotId || scraping}
              id="scrape-url-input"
            />
          </div>
          <button
            className="btn btn-primary scrape-btn"
            onClick={handleScrape}
            disabled={!activeBotId || scraping || !scrapeUrl.trim()}
            id="scrape-url-btn"
          >
            {scraping ? (
              <>
                <div className="spinner" style={{ width: 14, height: 14, marginRight: 6 }} />
                Scraping...
              </>
            ) : (
              'Scrape Page'
            )}
          </button>
        </div>
        {scrapeError && <p className="scrape-error-text">{scrapeError}</p>}
        {scrapeSuccess && <p className="scrape-success-text">✓ {scrapeSuccess}</p>}
      </div>

      {/* In-session upload queue */}
      {files.length > 0 && (
        <div className="file-list">
          <h4 className="file-list-title">Uploading</h4>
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
                {f.status === 'uploading' && <div className="spinner" style={{ width: 16, height: 16 }} />}
                {f.status === 'done' && <span className="badge badge-success">✓ Uploaded</span>}
                {f.status === 'error' && (
                  <span className="badge" style={{ background: 'var(--error-bg)', color: 'var(--error)', border: '1px solid rgba(239,68,68,0.2)' }}>Failed</span>
                )}
              </div>
              <button className="file-remove" onClick={() => removeFile(f.id)} title="Remove">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Knowledge Base — document manager */}
      {activeBotId && (
        <div className="file-list" style={{ marginTop: 24 }}>
          <div className="doc-list-header">
            <h4 className="file-list-title">
              Knowledge Base
              {loadingDocs && <span style={{ fontWeight: 400, marginLeft: 8, fontSize: '0.82rem', color: 'var(--text-muted)' }}>Loading…</span>}
            </h4>
            {documents.length > 0 && (
              <span className="doc-count-badge">{documents.length} {documents.length === 1 ? 'document' : 'documents'}</span>
            )}
          </div>

          {!loadingDocs && documents.length === 0 && (
            <div className="doc-empty">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <p>No documents yet. Upload PDFs above to build your knowledge base.</p>
            </div>
          )}

          {documents.map(doc => (
            <DocumentRow
              key={doc.id}
              doc={doc}
              token={token}
              onUpdated={handleDocUpdated}
              onDeleted={handleDocDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
}
