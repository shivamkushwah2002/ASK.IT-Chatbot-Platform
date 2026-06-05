import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Landing.css';

const features = [
  {
    icon: '📄',
    title: 'Upload Documents',
    desc: 'Drop any document, website url into your knowledge base — research papers, contracts, manuals.',
  },
  {
    icon: '🤖',
    title: 'Ask Questions',
    desc: 'Chat naturally with your documents. Get precise, context-aware answers instantly.',
  },
  {
    icon: '💬',
    title: 'Chat History',
    desc: 'Every conversation is saved. Pick up where you left off, anytime.',
  },
  {
    icon: '🔒',
    title: 'Secure & Private',
    desc: 'Your data stays yours. JWT-protected endpoints and private document storage.',
  },
];

export default function Landing() {
  return (
    <div className="landing">
      <Navbar />

      {/* Hero */}
      <section className="hero bg-grid">

        <div className="hero-content">
          <div className="hero-badge">
            <span className="hero-badge-label">AI Chatbot Builder</span>
          </div>

          <h1 className="hero-title">
            Turn your documents into a<br />
            <span className="gradient-text">24/7 AI assistant.</span>
          </h1>

          <p className="hero-desc">
            Upload your content, train your chatbot, and embed it on any website — no code required.
          </p>

          <div className="hero-cta">
            <Link to="/signup" className="btn btn-primary btn-lg" id="hero-signup-btn">
              Get Started Free
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>
            <Link to="/login" className="btn btn-ghost btn-lg" id="hero-login-btn">
              Sign In
            </Link>
          </div>

          <p className="hero-note">No credit card required · Free to get started</p>
        </div>

        {/* Mock chat preview */}
        <div className="hero-visual animate-slide-up">
          <div className="chat-preview glass">
            <div className="preview-header">
              <div className="preview-dots">
                <span /><span /><span />
              </div>
              <span className="preview-title">Ask.it Chat</span>
              <div className="preview-status">
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981' }} />
                <span>Online</span>
              </div>
            </div>
            <div className="preview-messages">
              <div className="preview-msg bot">
                <div className="preview-avatar">
                  <span>AI</span>
                </div>
                <div className="preview-bubble bot-bubble">
                  Hello! I've analyzed your document. Ask me anything about it.
                </div>
              </div>
              <div className="preview-msg user">
                <div className="preview-bubble user-bubble">
                  What are the key findings in the report?
                </div>
              </div>
              <div className="preview-msg bot">
                <div className="preview-avatar">
                  <span>AI</span>
                </div>
                <div className="preview-bubble bot-bubble">
                  The report identifies 3 key findings: revenue grew 42% YoY, customer retention improved to 87%, and the new product line exceeded targets by 120%…
                </div>
              </div>
              <div className="preview-typing">
                <div className="preview-avatar"><span>AI</span></div>
                <div className="preview-bubble bot-bubble" style={{ padding: '10px 14px' }}>
                  <div className="typing-dots"><span/><span/><span/></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stats-bar-inner">
          <div className="stat-item">
            <span className="stat-number">2 min</span>
            <span className="stat-label">Average setup time</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-number">1 line</span>
            <span className="stat-label">To embed on any website</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-number">24/7</span>
            <span className="stat-label">Automated answers</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-number">Any site</span>
            <span className="stat-label">Works everywhere</span>
          </div>
        </div>
      </div>

      {/* How it works */}
      <section className="how-it-works" id="how-it-works">
        <div className="section-inner">

          <div className="section-header">
            <p className="section-eyebrow">How it works</p>
            <h2 className="section-title">From document to deployed chatbot in 3 steps</h2>
            <p className="section-desc">No engineering team required. No complex setup. Just upload, configure, and go live.</p>
          </div>

          {/* Step 1 */}
          <div className="hiw-step">
            <div className="hiw-text">
              <div className="hiw-step-number">01</div>
              <h3 className="hiw-step-title">Upload your documents</h3>
              <p className="hiw-step-desc">
                Add any PDF, doc, or text file to your knowledge base. Your AI reads,
                understands, and indexes your content instantly — ready to answer
                questions about anything inside it.
              </p>
              <ul className="hiw-step-points">
                <li>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Supports PDF, DOCX, TXT
                </li>
                <li>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Multiple files per chatbot
                </li>
                <li>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Instant indexing
                </li>
              </ul>
            </div>
            <div className="hiw-visual">
              <div className="hiw-screen-frame">
                <div className="hiw-screen-bar">
                  <span className="hiw-screen-dot" />
                  <span className="hiw-screen-dot" />
                  <span className="hiw-screen-dot" />
                </div>
                <div className="hiw-screen-body hiw-upload-mock">
                  <div className="mock-upload-zone">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
                    <p className="mock-upload-label">Drop your PDF here</p>
                    <p className="mock-upload-sub">or click to browse</p>
                  </div>
                  <div className="mock-file-list">
                    <div className="mock-file-item">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                      <span>product-manual.pdf</span>
                      <span className="mock-file-badge">Indexed</span>
                    </div>
                    <div className="mock-file-item">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                      <span>faq-2024.pdf</span>
                      <span className="mock-file-badge">Indexed</span>
                    </div>
                    <div className="mock-file-item">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                      <span>pricing-guide.pdf</span>
                      <span className="mock-file-badge mock-file-badge-loading">Indexing…</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="hiw-step hiw-step-reverse">
            <div className="hiw-text">
              <div className="hiw-step-number">02</div>
              <h3 className="hiw-step-title">Configure your chatbot</h3>
              <p className="hiw-step-desc">
                Give your chatbot a name, define its personality, and set its purpose.
                It learns from your uploaded documents and answers exactly the way
                you want it to.
              </p>
              <ul className="hiw-step-points">
                <li>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Custom name and personality
                </li>
                <li>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Trained on your content only
                </li>
                <li>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Test before going live
                </li>
              </ul>
            </div>
            <div className="hiw-visual">
              <div className="hiw-screen-frame">
                <div className="hiw-screen-bar">
                  <span className="hiw-screen-dot" />
                  <span className="hiw-screen-dot" />
                  <span className="hiw-screen-dot" />
                </div>
                <div className="hiw-screen-body hiw-config-mock">
                  <div className="mock-form">
                    <div className="mock-form-row">
                      <span className="mock-form-label">Bot name</span>
                      <div className="mock-form-input">Support Assistant</div>
                    </div>
                    <div className="mock-form-row">
                      <span className="mock-form-label">Welcome message</span>
                      <div className="mock-form-input mock-form-input-tall">Hi! I'm your support assistant. How can I help you today?</div>
                    </div>
                    <div className="mock-form-row">
                      <span className="mock-form-label">Knowledge base</span>
                      <div className="mock-form-tags">
                        <span className="mock-tag">product-manual.pdf</span>
                        <span className="mock-tag">faq-2024.pdf</span>
                      </div>
                    </div>
                    <div className="mock-form-save">
                      <div className="mock-btn">Save chatbot</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="hiw-step">
            <div className="hiw-text">
              <div className="hiw-step-number">03</div>
              <h3 className="hiw-step-title">Embed on your website</h3>
              <p className="hiw-step-desc">
                Copy one line of code and paste it into your website. Your chatbot
                appears instantly as a widget your visitors can talk to — no
                engineering work required.
              </p>
              <ul className="hiw-step-points">
                <li>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Works on any website or CMS
                </li>
                <li>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  One script tag to install
                </li>
                <li>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Live in under 60 seconds
                </li>
              </ul>
            </div>
            <div className="hiw-visual">
              <div className="hiw-screen-frame">
                <div className="hiw-screen-bar">
                  <span className="hiw-screen-dot" />
                  <span className="hiw-screen-dot" />
                  <span className="hiw-screen-dot" />
                </div>
                <div className="hiw-screen-body hiw-embed-mock">
                  <div className="mock-code-block">
                    <div className="mock-code-header">
                      <span className="mock-code-lang">HTML</span>
                      <span className="mock-code-copy">Copy</span>
                    </div>
                    <pre className="mock-code-content">{`<script
  src="https://ask.it/widget.js"
  data-bot-id="your-bot-id"
  defer>
</script>`}</pre>
                  </div>
                  <div className="mock-widget-preview">
                    <div className="mock-widget-bubble">
                      <div className="mock-widget-dot" />
                      <span>Support Assistant</span>
                    </div>
                    <div className="mock-widget-chat">
                      <div className="mock-widget-msg mock-widget-msg-bot">Hi! How can I help you today?</div>
                      <div className="mock-widget-msg mock-widget-msg-user">What's your refund policy?</div>
                      <div className="mock-widget-msg mock-widget-msg-bot">You can request a full refund within 30 days of purchase…</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="section-inner">
          <div className="section-header">
            <h2 className="section-title">Everything you need to talk to your documents</h2>
            <p className="section-desc">One chatbot. One knowledge base. Infinite questions.</p>
          </div>

          <div className="features-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card glass">
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-banner">
        <div className="cta-inner glass">
          <h2 className="cta-title">Ready to talk to your Docs?</h2>
          <p className="cta-desc">Join thousands of users who get instant answers from their documents.</p>
          <Link to="/signup" className="btn btn-primary btn-lg" id="cta-signup-btn">
            Start for Free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-logo">
          <div className="sidebar-logo-icon" style={{ display: 'inline-flex', verticalAlign: 'middle', marginRight: 8 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white"/>
              <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" fill="none"/>
            </svg>
          </div>
          Ask.it
        </div>
        <p className="footer-copy">© 2026 Ask.it. All rights reserved.</p>
      </footer>
    </div>
  );
}
