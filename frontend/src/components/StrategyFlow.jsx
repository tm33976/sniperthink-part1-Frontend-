import { useRef, useState, useEffect } from 'react';
import { strategySteps } from '../data/steps';
import StepCard from './StepCard';
import ProgressIndicator from './ProgressIndicator';
import InterestModal from './InterestModal';
import { useScrollProgress } from '../hooks/useScroll';

export default function StrategyFlow() {
  const sectionRef = useRef(null);
  const cardRefs = useRef([]);
  const scrollProgress = useScrollProgress(sectionRef);
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalStep, setModalStep] = useState(null);

  // Track which card is most in view
  useEffect(() => {
    const handleScroll = () => {
      const viewportMid = window.innerHeight / 2;
      let closest = 0;
      let closestDist = Infinity;

      cardRefs.current.forEach((ref, i) => {
        if (!ref) return;
        const rect = ref.getBoundingClientRect();
        const cardMid = rect.top + rect.height / 2;
        const dist = Math.abs(cardMid - viewportMid);
        if (dist < closestDist) {
          closestDist = dist;
          closest = i;
        }
      });

      setActiveIndex(closest);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToStep = (index) => {
    cardRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <>
      <section className="strategy-section" ref={sectionRef}>
        {/* Header */}
        <div className="section-header">
          <span className="section-eyebrow">HOW SNIPERTHINK WORKS</span>
          <h1 className="section-heading">
            From Chaos to <em>Clarity</em>
          </h1>
          <p className="section-sub">
            Analyze. Automate. Accelerate. — The SniperThink growth system.
          </p>
        </div>

        {/* Grid layout: sidebar + cards */}
        <div className="flow-layout">
          <ProgressIndicator
            steps={strategySteps}
            activeIndex={activeIndex}
            scrollProgress={scrollProgress}
            onStepClick={scrollToStep}
          />

          <div className="cards-grid">
            {strategySteps.map((step, index) => (
              <div
                key={step.id}
                ref={(el) => (cardRefs.current[index] = el)}
              >
                <StepCard
                  step={step}
                  index={index}
                  isActive={index === activeIndex}
                  onInterest={setModalStep}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Scroll progress counter */}
        <div className="scroll-counter">
          <span style={{ opacity: 0.4 }}>Progress</span>
          <span className="scroll-pct">{Math.round(scrollProgress * 100)}%</span>
        </div>
      </section>

      {modalStep && (
        <InterestModal step={modalStep} onClose={() => setModalStep(null)} />
      )}
    </>
  );
}