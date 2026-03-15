export default function ProgressIndicator({ steps, activeIndex, scrollProgress, onStepClick }) {
  return (
    <div className="progress-sidebar">
      {/* Scroll progress bar */}
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ height: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* Step dots */}
      <div className="progress-dots">
        {steps.map((step, i) => (
          <button
            key={step.id}
            className={`progress-dot ${i === activeIndex ? 'active' : ''} ${i < activeIndex ? 'passed' : ''}`}
            style={{ '--dot-color': step.color }}
            onClick={() => onStepClick(i)}
            title={step.title}
          >
            <span className="dot-number">{step.number}</span>
            <span className="dot-label">{step.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
