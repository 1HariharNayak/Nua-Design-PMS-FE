import { useEffect } from 'react';
import { Gift, X } from 'lucide-react';
import './BirthdayCelebration.css';

const confettiColors = ['#00C9A7', '#35D07F', '#F7C65F', '#8B7CF6', '#F472B6'];

export function BirthdayCelebration({ name, onClose }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="birthday-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="birthday-dialog" role="dialog" aria-modal="true" aria-labelledby="birthday-title" aria-describedby="birthday-message">
        <button type="button" className="birthday-close" autoFocus onClick={onClose} aria-label="Close birthday celebration"><X size={18} /></button>
        <div className="birthday-confetti" aria-hidden="true">
          {Array.from({ length: 24 }, (_, index) => <i key={index} style={{ left: `${(index * 41 + 7) % 100}%`, '--piece': index, '--piece-color': confettiColors[index % confettiColors.length], '--fall-duration': `${2.3 + (index % 7) * 0.18}s`, '--fall-delay': `${(index % 9) * 0.12}s` }} />)}
        </div>
        <div className="birthday-gift" aria-hidden="true"><Gift size={30} /></div>
        <p className="birthday-eyebrow">A special day at NUA Design</p>
        <h2 id="birthday-title">Happy Birthday, {name}!</h2>
        <p id="birthday-message">Wishing you a wonderful year ahead, filled with creativity, joy, and beautiful things.</p>
        <button type="button" className="birthday-continue" onClick={onClose}>Thank you</button>
      </section>
    </div>
  );
}

export default BirthdayCelebration;
