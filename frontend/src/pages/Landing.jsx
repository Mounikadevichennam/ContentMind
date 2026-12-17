
import "./Landing.css";

const features = [
  {
    number: "01",
    title: "AI Content Creation",
    description: "Create engaging captions, posts and campaigns in seconds.",
    icon: "✳",
  },
  {
    number: "02",
    title: "Smart Brand Strategy",
    description: "Understand your audience and build a consistent brand voice.",
    icon: "◈",
  },
  {
    number: "03",
    title: "Intelligent Memory",
    description: "Learn from campaign performance and improve every strategy.",
    icon: "✦",
  },
];

export default function Landing() {
  return (
    <main className="landing">
      <nav className="landing-nav">
        <a href="/" className="landing-logo">
          Content<span>Mind.</span>
        </a>

        <div className="landing-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>

        <a href="/brand-setup" className="nav-cta">
          Get Started <span>↗</span>
        </a>
      </nav>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="orange-dot" />
            AI POWERED MARKETING STUDIO
          </div>

          <h1>
            Turn Ideas
            <br />
            Into Content
            <br />
            <span>That Converts.</span>
          </h1>

          <p className="hero-description">
            Your intelligent marketing strategist. Build your brand,
            understand your audience, and create content that drives
            meaningful growth.
          </p>

          <div className="hero-actions">
            <a href="/brand-setup" className="primary-cta">
              Start Creating <span>→</span>
            </a>
            <a href="#features" className="secondary-cta">
              Explore Features <span>↓</span>
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>AI</strong>
              <span>Powered Strategy</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>Creative Assistant</span>
            </div>
            <div>
              <strong>∞</strong>
              <span>Content Ideas</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />

          <div className="visual-glow" />

          <div className="ai-art">
            <div className="art-ring ring-one" />
            <div className="art-ring ring-two" />
            <div className="art-ring ring-three" />
            <div className="art-head">
              <div className="art-face">
                <div className="art-eye" />
                <div className="art-nose" />
                <div className="art-mouth" />
              </div>
              <div className="art-ridges">
                <i /><i /><i /><i /><i /><i /><i />
              </div>
            </div>
            <div className="art-label">THINK. CREATE. GROW.</div>
          </div>

          <div className="floating-card strategy-card">
            <span className="floating-icon">✦</span>
            <div>
              <strong>Brand Strategy</strong>
              <small>Build a brand that stands out.</small>
            </div>
            <span className="card-arrow">↗</span>
          </div>

          <div className="floating-card content-card">
            <span className="floating-icon">✎</span>
            <div>
              <strong>AI Content</strong>
              <small>Ideas become engaging stories.</small>
            </div>
            <span className="card-arrow">↗</span>
          </div>

          <div className="floating-card growth-card">
            <span className="floating-icon">↗</span>
            <div>
              <strong>Smart Growth</strong>
              <small>Learn. Optimize. Grow.</small>
            </div>
            <span className="card-arrow">↗</span>
          </div>

          <div className="visual-caption">
            <span /> INTELLIGENCE MEETS CREATIVITY
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <span>WHAT MAKES US DIFFERENT</span>
          <h2>Everything your brand needs.</h2>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.number}>
              <div className="feature-top">
                <span>{feature.number}</span>
                <span className="feature-icon">{feature.icon}</span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <a href="/dashboard">Explore <span>↗</span></a>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section" id="about">
        <span>THE CONTENTMIND APPROACH</span>
        <h2>Less guessing.<br /><em>More growing.</em></h2>
        <p>
          ContentMind brings brand strategy, AI creativity and campaign
          learning together in one intelligent workspace.
        </p>
        <a href="/brand-setup" className="primary-cta">
          Build Your Brand <span>→</span>
        </a>
      </section>

      <footer className="landing-footer" id="contact">
        <a href="/" className="landing-logo">
          Content<span>Mind.</span>
        </a>
        <p>Think smarter. Create better. Grow faster.</p>
        <small>© 2026 ContentMind AI. All rights reserved.</small>
      </footer>
    </main>
  );
}
