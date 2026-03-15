import { useState } from 'react';
import { X, ArrowRight, CheckCircle, Loader2 } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function InterestModal({ step, onClose }) {
  const [form, setForm] = useState({ name: '', email: '' });
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      setStatus('error');
      setMessage('Please fill in both fields.');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch(`${API_BASE}/api/interest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, step: step.title }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong.');
      }

      setStatus('success');
      setMessage(data.message);
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'Failed to submit. Please try again.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><X size={16} strokeWidth={2} /></button>

        {status !== 'success' ? (
          <>
            <div className="modal-step-badge" style={{ background: step.color }}>
              <span>{step.icon}</span> {step.number}
            </div>
            <h2 className="modal-title">Interested in<br /><em>{step.title}</em>?</h2>
            <p className="modal-sub">Drop your details and we'll reach out with tailored intel.</p>

            <div className="modal-form">
              <label>Your Name</label>
              <input
                type="text"
                name="name"
                placeholder="Tushar Mishra"
                value={form.name}
                onChange={handleChange}
                disabled={status === 'loading'}
              />
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={handleChange}
                disabled={status === 'loading'}
              />
            </div>

            {status === 'error' && <p className="modal-error">{message}</p>}

            <button
              className="modal-submit"
              onClick={handleSubmit}
              disabled={status === 'loading'}
              style={{ '--accent': step.color }}
            >
              {status === 'loading' ? (
                <Loader2 size={18} className="spinner-icon" strokeWidth={2.5} />
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  I'm Interested <ArrowRight size={16} strokeWidth={2.5} />
                </span>
              )}
            </button>
          </>
        ) : (
          <div className="modal-success">
            <div className="success-icon" style={{ color: step.color }}><CheckCircle size={52} strokeWidth={1.5} /></div>
            <h2>Locked In.</h2>
            <p>{message}</p>
            <button className="modal-submit" onClick={onClose} style={{ '--accent': step.color }}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
