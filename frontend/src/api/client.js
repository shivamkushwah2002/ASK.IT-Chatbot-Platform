// API base URL
const BASE_URL = 'http://127.0.0.1:8000';

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function apiSignup(email, password) {
  const res = await fetch(`${BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Signup failed');
  return data; // { access_token, token_type }
}

export async function apiLogin(email, password) {
  // Backend uses OAuth2PasswordRequestForm → must send form-urlencoded
  const body = new URLSearchParams();
  body.append('username', email);
  body.append('password', password);

  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Login failed');
  return data; // { access_token, token_type }
}

// ─── Chatbot ──────────────────────────────────────────────────────────────────

/**
 * Fetch the current user's chatbot from the DB.
 * Returns the chatbot object or null if none created yet.
 */
export async function apiGetChatbot(token) {
  const res = await fetch(`${BASE_URL}/chatbot/`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to fetch chatbot');
  return data; // { id, user_id, name, description, created_at } or null
}

/**
 * Create a new chatbot. Backend is idempotent — returns existing one if already created.
 */
export async function apiCreateChatbot(token, name, description = '') {
  const res = await fetch(`${BASE_URL}/chatbot/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, description }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to create chatbot');
  return data; // { id, user_id, name, description, created_at }
}

/**
 * Update an existing chatbot's name and description.
 */
export async function apiUpdateChatbot(token, chatbotId, name, description = '') {
  const res = await fetch(`${BASE_URL}/chatbot/${chatbotId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, description }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to update chatbot');
  return data;
}

/**
 * Completely delete a chatbot.
 */
export async function apiDeleteChatbot(token, chatbotId) {
  const res = await fetch(`${BASE_URL}/chatbot/${chatbotId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to delete chatbot');
  return data;
}


// ─── Upload ───────────────────────────────────────────────────────────────────

/**
 * Upload a PDF to a specific chatbot's knowledge base.
 * @param {string} token - JWT access token
 * @param {number} chatbotId - the integer DB id of the target chatbot
 * @param {File} file - the PDF file to upload
 */
export async function apiUploadPDF(token, chatbotId, file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${BASE_URL}/upload/?chatbot_id=${chatbotId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.error || 'Upload failed');
  return data; // { message, chunks_created, vector_store }
}

/**
 * Fetch all documents uploaded to a specific chatbot.
 */
export async function apiGetDocuments(token, chatbotId) {
  const res = await fetch(`${BASE_URL}/upload/?chatbot_id=${chatbotId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

/**
 * Fetch a single document's metadata by ID.
 */
export async function apiGetDocument(token, docId) {
  const res = await fetch(`${BASE_URL}/upload/${docId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Document not found');
  return data;
}

/**
 * Rename a document (display name only — file on disk is unchanged).
 */
export async function apiRenameDocument(token, docId, newFilename) {
  const res = await fetch(`${BASE_URL}/upload/${docId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ filename: newFilename }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Rename failed');
  return data;
}

/**
 * Delete a document and rebuild the chatbot's FAISS vector store.
 * Returns { message, documents_remaining }
 */
export async function apiDeleteDocument(token, docId) {
  const res = await fetch(`${BASE_URL}/upload/${docId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Delete failed');
  return data;
}

/**
 * Returns the URL to stream a PDF inline in the browser.
 * Open this URL in a new tab — the backend serves the file with
 * Content-Disposition: inline so the browser's built-in PDF viewer opens.
 *
 * The JWT is passed as a query parameter because browser navigation
 * (window.open / <a href>) cannot set custom headers.
 */
export function apiGetDocumentViewUrl(token, docId) {
  return `${BASE_URL}/upload/${docId}/view?token=${encodeURIComponent(token)}`;
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

/**
 * Send a question to a chatbot's RAG pipeline.
 * @param {string} token - JWT access token
 * @param {number} chatbotId - integer DB id of the chatbot
 * @param {string} question - user's question
 * @param {string|null} sessionId - optional visitor session identifier
 */
export async function apiSendMessage(token, chatbotId, question, sessionId = null) {
  const body = { chatbot_id: chatbotId, question };
  if (sessionId) body.session_id = sessionId;

  const res = await fetch(`${BASE_URL}/chat/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.error || 'Chat request failed');
  return data; // { question, answer, sources_used, sources[] }
}

/**
 * Fetch the full chat history for a chatbot (all Q&A pairs, newest first).
 */
export async function apiGetChatHistory(token, chatbotId) {
  const res = await fetch(`${BASE_URL}/chat/history/${chatbotId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

// ─── Analytics ────────────────────────────────────────────────────────────────

/**
 * Fetch analytics records for a chatbot.
 * Each record: { id, chatbot_id, user_query_summary, bot_response_summary, resolved, created_at }
 */
export async function apiGetAnalytics(token, chatbotId) {
  const res = await fetch(`${BASE_URL}/analytics/${chatbotId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}
