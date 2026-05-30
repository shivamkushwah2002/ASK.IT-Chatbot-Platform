import { useRef } from 'react';

const POSITIONS = ['bottom-right', 'bottom-left', 'top-right', 'top-left'];

export default function LivePreview({
  color,
  position,
  size,
  chatOpen,
  setChatOpen,
  previewMessages,
  previewMsg,
  setPreviewMsg,
  onSend,
}) {
  const inputRef = useRef(null);

  const posStyle = {
    'bottom-right': { bottom: 16, right: 16 },
    'bottom-left':  { bottom: 16, left: 16 },
    'top-right':    { top: 16, right: 16 },
    'top-left':     { top: 16, left: 16 },
  }[position] ?? { bottom: 16, right: 16 };

  return (
    <div className="embed-preview">
      <div className="preview-label">Live Preview</div>
      <div className="preview-frame glass">
        {/* Floating widget button + chat bubble */}
        <div style={{ position: 'absolute', ...posStyle }}>
          {chatOpen && (
            <div className="widget-chat" style={{ borderColor: `${color}33` }}>
              <div className="widget-header" style={{ background: color }}>
                <span>Ask.it</span>
                <button
                  onClick={() => setChatOpen(false)}
                  style={{ background: 'none', color: '#fff', fontSize: 16 }}
                >
                  ×
                </button>
              </div>

              <div className="widget-messages">
                {previewMessages.map((m, i) => (
                  <div key={i} className={`widget-msg ${m.role}`}>
                    <div
                      className="widget-bubble"
                      style={m.role === 'user' ? { background: color } : {}}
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
                  onKeyDown={(e) => e.key === 'Enter' && onSend()}
                />
                <button
                  className="widget-send"
                  style={{ background: color }}
                  onClick={onSend}
                >
                  ➤
                </button>
              </div>
            </div>
          )}

          <button
            className="widget-fab"
            style={{
              width: size,
              height: size,
              background: color,
              boxShadow: `0 0 20px ${color}55`,
            }}
            onClick={() => setChatOpen((o) => !o)}
            id="widget-fab"
          >
            {chatOpen ? '✕' : '💬'}
          </button>
        </div>

        {/* Website mockup background */}
        <div className="preview-mockup">
          <div className="mockup-bar">
            <div className="mockup-dots">
              <span /><span /><span />
            </div>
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
  );
}