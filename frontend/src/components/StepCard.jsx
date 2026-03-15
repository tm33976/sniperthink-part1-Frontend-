import { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useInViewport } from '../hooks/useScroll';

export default function StepCard({ step, index, isActive, onInterest }) {
  const ref = useRef(null);
  const { hasEntered } = useInViewport(ref, { threshold: 0.15 });
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [shimmerPos, setShimmerPos] = useState({ x: 50, y: 50 });

  const animClass = [
    'anim-slide-up',
    'anim-slide-left',
    'anim-zoom-in',
    'anim-slide-right',
    'anim-flip-in',
  ][index % 5];

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (y - 0.5) * 12, y: (x - 0.5) * -12 });
    setShimmerPos({ x: x * 100, y: y * 100 });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      className={`step-card ${animClass} ${hasEntered ? 'entered' : ''} ${hovered ? 'hovered' : ''} ${isActive ? 'active' : ''}`}
      style={{
        '--card-color': step.color,
        '--delay': `${index * 0.08}s`,
        '--shimmer-x': `${shimmerPos.x}%`,
        '--shimmer-y': `${shimmerPos.y}%`,
        transform: hovered
          ? `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-6px)`
          : 'perspective(800px) rotateX(0deg) rotateY(0deg) translateY(0px)',
        transition: hovered
          ? 'transform 0.1s ease, border-color 0.3s, box-shadow 0.3s'
          : 'transform 0.5s cubic-bezier(0.23,1,0.32,1), border-color 0.3s, box-shadow 0.3s',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Shimmer overlay */}
      <div className="card-shimmer" />

      {/* Glow background */}
      <div className="card-glow" />

      {/* Corner accent */}
      <div className="card-corner" />

      {/* Header */}
      <div className="card-header">
        <span className="card-number">{step.number}</span>
        <span className="card-icon">{step.icon}</span>
      </div>

      {/* Content */}
      <div className="card-content">
        <p className="card-subtitle">{step.subtitle}</p>
        <h3 className="card-title">{step.title}</h3>
        <p className="card-desc">{step.description}</p>
      </div>

      {/* Tags */}
      <div className="card-tags">
        {step.tags.map((tag, i) => (
          <span key={tag} className="tag" style={{ '--tag-delay': `${i * 0.05}s` }}>{tag}</span>
        ))}
      </div>

      {/* Metric */}
      <div className="card-metric">
        <span className="metric-value" style={{ color: step.color }}>{step.metric.value}</span>
        <span className="metric-label">{step.metric.label}</span>
      </div>

      {/* CTA */}
      <button
        className="card-cta"
        onClick={() => onInterest(step)}
        style={{ '--btn-color': step.color }}
      >
        <span>I'm Interested</span>
        <ArrowRight size={16} className="cta-arrow" strokeWidth={2.5} />
      </button>

      {/* Bottom line */}
      <div className="card-line" />
    </div>
  );
}