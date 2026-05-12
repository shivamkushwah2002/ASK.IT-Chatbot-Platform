import { useState, useRef, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import './Embed.css';

const POSITIONS = ['bottom-right', 'bottom-left', 'top-right', 'top-left'];
const SNIPPET = (color, greeting, pos, size) => `
<!--Start of widget script-->
<script>
  window.AskItConfig = {
    apiBaseUrl: "http://127.0.0.1:8000",
    primaryColor: "${color}",
    greeting: "${greeting}",
    position: "${pos}",
    buttonSize: ${size},
  };
</script>

<script src="http://127.0.0.1:8000/static/widget.js"></script>
<!--End of widget script-->
`;

export default function Embed() {
  const [color, setColor] = useState('#6366f1');
  const [greeting, setGreeting] = useState('Hi! How can I help you today?');
  const [position, setPosition] = useState('bottom-right');
  const [size, setSize] = useState(56);
  const [copied, setCopied] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [previewMsg, setPreviewMsg] = useState('');
  const [previewMessages, setPreviewMessages] = useState([
    { role: 'assistant', text: greeting },
  ]);
  const inputRef = useRef(null);

  const snippet = SNIPPET(color, greeting, position, size);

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
    setPreviewMessages(prev => [
      ...prev,
      { role: 'user', text: previewMsg },
      { role: 'assistant', text: 'This is a preview — connect your knowledge base to get real answers! 🚀' },
    ]);
    setPreviewMsg('');
  };

  const posStyle = {
    'bottom-right': { bottom: 16, right: 16 },
    'bottom-left': { bottom: 16, left: 16 },
    'top-right': { top: 16, right: 16 },
    'top-left': { top: 16, left: 16 },
  }[position];

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content embed-page">
        <div className="embed-layout">
          {/* Left: Config */}
          <div className="embed-config">
            <div className="embed-config-header">
              <h2 className="panel-title">Embed Widget</h2>
              <p className="panel-desc">Customize and embed your chatbot on any website.</p>
            </div>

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
                    {['#6366f1', '#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b'].map(c => (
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
                  {POSITIONS.map(p => (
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
              <p className="snippet-hint">Paste this before the closing &lt;/body&gt; tag of your website.</p>
            </div>
          </div>

          {/* Right: Live Preview */}
          <div className="embed-preview">
            <div className="preview-label">Live Preview</div>
            <div className="preview-frame glass">
              {/* Floating button + chat */}
              <div style={{ position: 'absolute', ...posStyle }}>
                {chatOpen && (
                  <div className="widget-chat" style={{ borderColor: `${color}33` }}>
                    <div className="widget-header" style={{ background: color }}>
                      <span>Ask.it</span>
                      <button onClick={() => setChatOpen(false)} style={{ background: 'none', color: '#fff', fontSize: 16 }}>×</button>
                    </div>
                    <div className="widget-messages">
                      {previewMessages.map((m, i) => (
                        <div key={i} className={`widget-msg ${m.role}`}>
                          <div
                            className="widget-bubble"
                            style={m.role === 'assistant' ? {} : { background: color }}
                          >
                            {m.text}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="widget-input-row">
                      <input
                        ref={inputRef}
                        type="text"
                        className="widget-input"
                        placeholder="Type a message…"
                        value={previewMsg}
                        onChange={(e) => setPreviewMsg(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      />
                      <button className="widget-send" style={{ background: color }} onClick={handleSend}>
                        ➤
                      </button>
                    </div>
                  </div>
                )}

                <button
                  className="widget-fab"
                  style={{ width: size, height: size, background: color, boxShadow: `0 0 20px ${color}55` }}
                  onClick={() => setChatOpen(o => !o)}
                  id="widget-fab"
                >
                  {chatOpen ? '✕' : '💬'}
                </button>
              </div>

              {/* Website mockup bg */}
              <div className="preview-mockup">
                <div className="mockup-bar">
                  <div className="mockup-dots"><span /><span /><span /></div>
                  <div className="mockup-url">mywebsite.com</div>
                </div>
                <div className="mockup-body">
                  <div className="mockup-line" style={{ width: '70%' }} />
                  <div className="mockup-line" style={{ width: '50%' }} />
                  <div className="mockup-line" style={{ width: '80%' }} />
                  <div className="mockup-block" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
