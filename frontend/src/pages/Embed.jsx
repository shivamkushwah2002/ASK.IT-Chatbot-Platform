import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import LivePreview from '../components/LivePreview';
import { useChatbots } from '../context/ChatbotContext';
import './Embed.css';

const POSITIONS = ['bottom-right', 'bottom-left', 'top-right', 'top-left'];

const SNIPPET = (color, greeting, pos, size, chatbotId) => `
<!--Start of Ask.it widget-->
<script>
  window.AskItConfig = {
    apiBaseUrl: "http://127.0.0.1:8000",
    chatbotId: ${chatbotId},        // Required — identifies which chatbot to query
    primaryColor: "${color}",
    greeting: "${greeting}",
    position: "${pos}",
    buttonSize: ${size},
    // Conversations via this widget are stored as real analytics.
    // The widget calls POST /public/chat/{chatbotId} (no auth required).
  };
</script>

<script src="http://127.0.0.1:8000/static/widget.js"></script>
<!--End of Ask.it widget-->
`;

export default function Embed() {
  const { chatbot } = useChatbots();
  const chatbotId = chatbot?.id ?? 'YOUR_CHATBOT_ID';

  // Widget appearance
  const [color, setColor] = useState('#6366f1');
  const [greeting, setGreeting] = useState('Hi! How can I help you today?');
  const [position, setPosition] = useState('bottom-right');
  const [size, setSize] = useState(56);

  // Snippet copy state
  const [copied, setCopied] = useState(false);

  // Live preview state (lifted up from LivePreview since Embed owns the data)
  const [chatOpen, setChatOpen] = useState(false);
  const [previewMsg, setPreviewMsg] = useState('');
  const [previewMessages, setPreviewMessages] = useState([
    { role: 'assistant', text: greeting },
  ]);

  const snippet = SNIPPET(color, greeting, position, size, chatbotId);

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGreetingChange = (v) => {
    setGreeting(v);
    setPreviewMessages([{ role: 'assistant', text: v }]);
  };

  const handleSend = () => {
    if (!previewMsg.trim()) return;
    setPreviewMessages((prev) => [
      ...prev,
      { role: 'user', text: previewMsg },
      { role: 'assistant', text: 'This is a preview — connect your knowledge base to get real answers! 🚀' },
    ]);
    setPreviewMsg('');
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content embed-page">
        <div className="embed-layout">

          {/* ── Left: Config tools (this column scrolls) ── */}
          <div className="embed-config">
            <div className="embed-config-header">
              <h2 className="panel-title">Embed Widget</h2>
              <p className="panel-desc">Customize and embed your chatbot on any website.</p>
            </div>

            {/* Appearance */}
            <div className="config-section glass">
              <h3 className="config-section-title">Appearance</h3>

              <div className="form-group">
                <label className="form-label">Primary Color</label>
                <div className="color-row">
                  <input
                    type="color"
                    className="color-picker"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    id="color-picker"
                  />
                  <span className="color-value">{color}</span>
                  <div className="color-swatches">
                    {['#6366f1', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b'].map((c) => (
                      <button
                        key={c}
                        className={`swatch ${color === c ? 'active' : ''}`}
                        style={{ background: c }}
                        onClick={() => setColor(c)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Button Size · {size}px</label>
                <input
                  type="range"
                  min={40}
                  max={72}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="slider"
                  id="size-slider"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Position</label>
                <div className="position-grid">
                  {POSITIONS.map((p) => (
                    <button
                      key={p}
                      className={`position-btn ${position === p ? 'active' : ''}`}
                      onClick={() => setPosition(p)}
                      style={position === p ? { borderColor: color, color } : {}}
                    >
                      {p.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Greeting Message</label>
                <textarea
                  className="form-input"
                  rows={2}
                  value={greeting}
                  onChange={(e) => handleGreetingChange(e.target.value)}
                  id="greeting-input"
                />
              </div>
            </div>

            {/* Embed Code */}
            <div className="config-section glass">
              <div className="snippet-header">
                <h3 className="config-section-title">Embed Code</h3>
                <button
                  className={`btn btn-sm ${copied ? 'btn-ghost' : 'btn-primary'}`}
                  onClick={handleCopy}
                  id="copy-snippet-btn"
                >
                  {copied ? '✓ Copied!' : 'Copy Code'}
                </button>
              </div>
              <pre className="code-block">{snippet}</pre>
              <p className="snippet-hint">
                Paste this before the closing &lt;/body&gt; tag of your website.
              </p>
            </div>
          </div>

          {/* ── Right: Live Preview (fixed, never scrolls) ── */}
          <LivePreview
            color={color}
            position={position}
            size={size}
            chatOpen={chatOpen}
            setChatOpen={setChatOpen}
            previewMessages={previewMessages}
            previewMsg={previewMsg}
            setPreviewMsg={setPreviewMsg}
            onSend={handleSend}
          />
        </div>
      </div>
    </div>
  );
}
