import { useEffect, useRef, useState } from 'react';
import StrategyFlow from './components/StrategyFlow';
import './styles.css';
import { ArrowRight } from 'lucide-react';

// Animated counter hook
function useCounter(target, duration = 1800, startTrigger = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!startTrigger) return;
    const isNumber = !isNaN(parseFloat(target));
    if (!isNumber) { setCount(target); return; }
    const end = parseFloat(target);
    const start = performance.now();
    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(ease * end));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [startTrigger, target]);
  return count;
}

// Stat card with counter
function StatCard({ value, label, suffix = '', delay = 0 }) {
  const ref = useRef(null);
  const [triggered, setTriggered] = useState(false);
  const isNumeric = !isNaN(parseFloat(value));
  const count = useCounter(isNumeric ? parseFloat(value) : value, 1800, triggered);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTriggered(true); obs.disconnect(); } }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="hero-stat" ref={ref} style={{ '--stat-delay': `${delay}s` }}>
      <span className="stat-value">
        {isNumeric ? count : value}{suffix}
      </span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

//Typewriter 
function Typewriter({ texts, speed = 60, pause = 2000 }) {
  const [display, setDisplay] = useState('');
  const [textIdx, setTextIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = texts[textIdx];
    let timeout;
    if (!deleting && charIdx <= current.length) {
      timeout = setTimeout(() => { setDisplay(current.slice(0, charIdx)); setCharIdx(c => c + 1); }, speed);
    } else if (!deleting && charIdx > current.length) {
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && charIdx >= 0) {
      timeout = setTimeout(() => { setDisplay(current.slice(0, charIdx)); setCharIdx(c => c - 1); }, speed / 2);
    } else {
      setDeleting(false);
      setTextIdx(i => (i + 1) % texts.length);
    }
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, textIdx, texts, speed, pause]);

  return <span className="typewriter">{display}<span className="cursor">|</span></span>;
}

// Particle canvas
function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.4 + 0.1,
    }));

    let mouse = { x: -999, y: -999 };
    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    window.addEventListener('mousemove', onMove);
    const onResize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    window.addEventListener('resize', onResize);

    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        // repel from mouse
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) { p.vx += (dx / dist) * 0.08; p.vy += (dy / dist) * 0.08; }
        p.vx *= 0.99; p.vy *= 0.99;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,255,0,${p.alpha})`;
        ctx.fill();
      });
      // draw lines between close particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(200,255,0,${0.06 * (1 - d / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('mousemove', onMove); window.removeEventListener('resize', onResize); };
  }, []);
  return <canvas ref={canvasRef} className="particle-canvas" />;
}

// Magnetic button
function MagneticBtn({ children, className, href, onClick, target, rel }) {
  const ref = useRef(null);
  const handleMove = (e) => {
    const el = ref.current;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * 0.3;
    const dy = (e.clientY - cy) * 0.3;
    el.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const handleLeave = () => { ref.current.style.transform = 'translate(0,0)'; };
  const Tag = href ? 'a' : 'button';
  return (
    <Tag ref={ref} className={className} href={href} onClick={onClick} target={target} rel={rel}
      onMouseMove={handleMove} onMouseLeave={handleLeave}
      style={{ transition: 'transform 0.3s cubic-bezier(0.23,1,0.32,1)' }}>
      {children}
    </Tag>
  );
}

// Reveal text (word by word)
function RevealText({ text, className, tag: Tag = 'p', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  const words = text.split(' ');
  return (
    <Tag ref={ref} className={className}>
      {words.map((word, i) => (
        <span key={i} className="word-wrap">
          <span className={`word ${visible ? 'word-in' : ''}`}
            style={{ transitionDelay: `${delay + i * 0.04}s` }}>
            {word}{' '}
          </span>
        </span>
      ))}
    </Tag>
  );
}

//Main App
export default function App() {
  const [scrolled, setScrolled] = useState(false);
  // Nav scroll state
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div className="app">
      {/* Nav */}
      <nav className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
        <div className="nav-logo">
          <span className="logo-mark logo-spin">◎</span>
          <span className="logo-text">SniperThink</span>
        </div>
        <div className="nav-links">
          <a href="#why-us" className="nav-link">Why Us?</a>
          <a href="#flow" className="nav-link">Our Products</a>
          <MagneticBtn
            href="https://calendly.com/admin-sniperthink/walk-through-for-demos"
            target="_blank" rel="noreferrer"
            className="nav-cta"
          >
            Get a Demo
          </MagneticBtn>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero" id="strategy">
        <ParticleCanvas />
        <div className="hero-bg">
          <div className="hero-grid" />
          <div className="hero-radial" />
        </div>

        <div className="hero-content">
          <div className="hero-left">
            <div className="hero-badge">
              <span className="badge-dot" />
              AI-Driven Automation for Teams
            </div>

            <h1 className="hero-title">
              <span className="title-line title-line-1">Your business is growing.</span>
              <em className="title-line title-line-2">
                <Typewriter texts={[
                  'Are your systems ready?',
                  'Is your data unified?',
                  'Are leads qualified 24/7?',
                  'Can you predict what\'s next?',
                ]} />
              </em>
            </h1>

            <RevealText
              text="SniperThink brings intelligence, automation, and direction — so you can focus on growth, not guesswork."
              className="hero-desc"
              delay={0.3}
            />

            <div className="hero-actions">
              <MagneticBtn
                href="https://calendly.com/admin-sniperthink/walk-through-for-demos"
                target="_blank" rel="noreferrer"
                className="hero-btn"
              >
                <span>Book Your Audit Call</span>
                <span className="btn-arrow"><ArrowRight size={18}/></span>
              </MagneticBtn>
              <MagneticBtn href="#flow" className="hero-btn-outline">
                See How It Works
              </MagneticBtn>
            </div>
          </div>

          <div className="hero-right">
            <StatCard value="48" suffix="h"  label="Time to go live with basic setup" delay={0.1} />
            <StatCard value="24/7" label="AI agents qualifying leads round the clock" delay={0.2} />
            <StatCard value="6"    label="Intelligence layers in the Growth Engine" delay={0.3} />
            <StatCard value="100"  suffix="%" label="Data encrypted in transit and at rest" delay={0.4} />
          </div>
        </div>

        {/* Scroll cue */}
        <div className="scroll-cue">
          <span>Scroll</span>
          <div className="scroll-line" />
        </div>
      </section>

      {/* Main Strategy Flow */}
      <div id="flow">
        <StrategyFlow />
      </div>

      {/* Footer */}
      <footer className="footer">
        <span className="logo-mark logo-spin">◎</span>
        <p>© 2025 SniperThink. All Rights Reserved.</p>
        <div className="footer-links">
          <a href="https://www.sniperthink.com/terms" target="_blank" rel="noreferrer">Terms of Use</a>
          <a href="https://www.sniperthink.com/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>
        </div>
      </footer>
    </div>
  );
}