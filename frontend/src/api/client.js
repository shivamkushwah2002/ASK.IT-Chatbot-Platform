// API base URL
const BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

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
export async function apiCreateChatbot(token, nameOrPayload, description = '') {
  let bodyObj;
  if (typeof nameOrPayload === 'object' && nameOrPayload !== null) {
    bodyObj = nameOrPayload;
  } else {
    bodyObj = { name: nameOrPayload, description };
  }

  const res = await fetch(`${BASE_URL}/chatbot/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(bodyObj),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to create chatbot');
  return data; // { id, user_id, name, description, created_at }
}

/**
 * Update an existing chatbot's name and description.
 */
export async function apiUpdateChatbot(token, chatbotId, nameOrPayload, description = '') {
  let bodyObj;
  if (typeof nameOrPayload === 'object' && nameOrPayload !== null) {
    bodyObj = nameOrPayload;
  } else {
    bodyObj = { name: nameOrPayload, description };
  }

  const res = await fetch(`${BASE_URL}/chatbot/${chatbotId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(bodyObj),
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
 * Scrape a public webpage URL and index it in the chatbot's knowledge base.
 */
export async function apiScrapeURL(token, chatbotId, url) {
  const res = await fetch(`${BASE_URL}/upload/url`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ chatbot_id: chatbotId, url }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.error || 'Scraping failed');
  return data; // { message, document_id, filename, chunks_created, file_size }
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

/**
 * Send a question to a chatbot's RAG pipeline and stream the tokens.
 * @param {string} token - JWT access token
 * @param {number} chatbotId - integer DB id of the chatbot
 * @param {string} question - user's question
 * @param {function} onToken - callback executed for each incoming token chunk
 * @param {function} onDone - callback executed with final metadata when stream finishes
 * @param {string|null} sessionId - optional visitor session identifier
 */
export async function apiSendMessage(token, chatbotId, question, onToken, onDone, sessionId = null, system_prompt = '', temperature = 0.3) {
  const body = { 
    chatbot_id: chatbotId, 
    question,
    system_prompt,
    temperature
  };
  if (sessionId) body.session_id = sessionId;

  const res = await fetch(`${BASE_URL}/chat/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || data.error || 'Chat request failed');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let done = false;
  let textBuffer = '';

  while (!done) {
    const { value, done: doneReading } = await reader.read();
    done = doneReading;
    textBuffer += decoder.decode(value, { stream: !done });
    
    let boundary = textBuffer.indexOf('\n\n');
    while (boundary !== -1) {
      const block = textBuffer.substring(0, boundary);
      textBuffer = textBuffer.substring(boundary + 2);
      
      const lines = block.split('\n');
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.substring(6));
            if (data.t) {
              onToken(data.t);
            } else if (data.status === 'done') {
              onDone(data);
            }
          } catch (e) {
            console.error("Failed to parse SSE token:", e);
          }
        }
      }
      boundary = textBuffer.indexOf('\n\n');
    }
  }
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
