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
  return data; // { access_token }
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

// ─── Upload ───────────────────────────────────────────────────────────────────

export async function apiUploadPDF(token, file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${BASE_URL}/upload/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Upload failed');
  return data; // { user_id, filename, message }
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export async function apiSendMessage(token, question, sessionId = null) {
  const body = { question };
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
  if (!res.ok) throw new Error(data.detail || 'Chat request failed');
  return data; // { answer, question, user_id, session_id }
}

export async function apiGetSessions(token) {
  const res = await fetch(`${BASE_URL}/chat/sessions`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return []; // gracefully return empty if not yet implemented
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function apiGetMessages(token, sessionId) {
  const res = await fetch(`${BASE_URL}/chat/${sessionId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}
