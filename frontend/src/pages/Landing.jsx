import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Landing.css';

const features = [
  {
    icon: '📄',
    title: 'Upload PDFs',
    desc: 'Drop any PDF into your knowledge base — research papers, contracts, manuals.',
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
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />

        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge badge-primary">✨ AI-Powered PDF Q&amp;A</span>
          </div>

          <h1 className="hero-title">
            Ask Anything About<br />
            <span className="gradient-text">Your PDFs</span>
          </h1>

          <p className="hero-desc">
            Upload your documents and chat with them using AI. Get instant, accurate answers
            from your knowledge base — no more searching through pages.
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
          <div className="cta-orb" />
          <h2 className="cta-title">Ready to talk to your PDFs?</h2>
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
