import { useEffect, useRef, useState } from 'react';
import MiniPip from './MiniPip.jsx';

// A flat little Pal that peeks in from the edge of a section, waves and says something.
// Click him and he ducks back out.
export default function PeekPip({ side = 'right', text, dark = false }) {
  const ref = useRef(null);
  const [state, setState] = useState('hidden'); // hidden → peek → gone
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setState((s) => (s === 'gone' ? s : 'peek'));
    }, { threshold: 0.6 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`peek peek-${side} ${state} ${dark ? 'on-dark' : ''}`}>
      <button className="peek-bot" aria-label="Mini Pal — click to send him away" onClick={() => setState('gone')}>
        <MiniPip mood="happy" waving />
      </button>
      <span className="peek-bubble">{text}</span>
    </div>
  );
}
