// Flat 2D Pal used in the corner walker and when he peeks into sections.
// `mood` changes his face, `outfit` adds a hard hat / headphones / bow tie, `walking` swings his legs.
export default function MiniPip({ mood = 'neutral', waving = false, walking = false, outfit = 'none', className = '' }) {
  const eyes = {
    neutral: <g className="mp-eyes"><rect x="40" y="50" width="11" height="18" rx="5.5" /><rect x="69" y="50" width="11" height="18" rx="5.5" /></g>,
    happy: <g className="mp-stroke"><path d="M38 62 q7 -10 14 0" /><path d="M68 62 q7 -10 14 0" /></g>,
    love: <g fill="#ff6b8a" stroke="none"><path d="M45 68 l-8 -8 a5 5 0 1 1 8 -6 a5 5 0 1 1 8 6z" /><path d="M75 68 l-8 -8 a5 5 0 1 1 8 -6 a5 5 0 1 1 8 6z" /></g>,
    surprised: <g><circle cx="45" cy="59" r="8" /><circle cx="75" cy="59" r="8" /></g>,
    angry: <g><path d="M37 50 l16 6 v10 h-16z" /><path d="M83 50 l-16 6 v10 h16z" /></g>,
    sleepy: <g className="mp-stroke"><path d="M38 62 h14" /><path d="M68 62 h14" /></g>,
    dizzy: <g className="mp-stroke"><path d="M40 54 l10 10 M50 54 l-10 10" /><path d="M70 54 l10 10 M80 54 l-10 10" /></g>,
  };
  const mouth = mood === 'surprised' ? <ellipse cx="60" cy="78" rx="4" ry="5" fill="#f4fbff" />
    : mood === 'angry' ? <path d="M53 80 Q60 74 67 80" className="mp-stroke" />
    : <path d="M53 75 Q60 81 67 75" className="mp-stroke" />;
  const hideAntennae = outfit === 'hardhat';
  return (
    <svg className={`mini-pip ${waving ? 'waving' : ''} ${walking ? 'walking' : ''} ${className}`} viewBox="0 0 120 180" aria-hidden="true">
      {/* legs */}
      <g className="mp-leg mp-leg-l"><rect x="38" y="150" width="12" height="18" rx="6" fill="#fafaf7" stroke="#0e0e0e" strokeWidth="3" /><rect x="32" y="164" width="22" height="10" rx="5" fill="#ff3b2f" stroke="#0e0e0e" strokeWidth="3" /></g>
      <g className="mp-leg mp-leg-r"><rect x="70" y="150" width="12" height="18" rx="6" fill="#fafaf7" stroke="#0e0e0e" strokeWidth="3" /><rect x="66" y="164" width="22" height="10" rx="5" fill="#ff3b2f" stroke="#0e0e0e" strokeWidth="3" /></g>
      {!hideAntennae && <>
        <path d="M44 30 L38 8" stroke="#2b2c33" strokeWidth="4" strokeLinecap="round" />
        <path d="M76 30 L84 8" stroke="#2b2c33" strokeWidth="4" strokeLinecap="round" />
        <circle cx="38" cy="7" r="6" fill="#ff3b2f" /><circle cx="84" cy="7" r="6" fill="#ff3b2f" />
      </>}
      <rect x="10" y="26" width="100" height="74" rx="26" fill="#fafaf7" stroke="#0e0e0e" strokeWidth="4" />
      <circle cx="10" cy="63" r="10" fill="#ff3b2f" stroke="#0e0e0e" strokeWidth="3" />
      <circle cx="110" cy="63" r="10" fill="#ff3b2f" stroke="#0e0e0e" strokeWidth="3" />
      <rect x="22" y="38" width="76" height="50" rx="16" fill="#0e0e0e" />
      <g fill="#f4fbff" stroke="#f4fbff">{eyes[mood] || eyes.neutral}</g>
      {mouth}
      {(mood === 'happy' || mood === 'love') && <g fill="#ff8f9a" opacity=".85"><ellipse cx="32" cy="74" rx="6" ry="3" /><ellipse cx="88" cy="74" rx="6" ry="3" /></g>}
      <rect x="24" y="104" width="72" height="50" rx="18" fill="#fafaf7" stroke="#0e0e0e" strokeWidth="4" />
      <circle cx="60" cy="126" r="8" fill="#0e0e0e" /><circle cx="60" cy="126" r="4" fill="none" stroke="#ff3b2f" strokeWidth="2" />
      <g className="mp-hand"><path d="M96 116 L114 98" stroke="#0e0e0e" strokeWidth="12" strokeLinecap="round" /><path d="M96 116 L114 98" stroke="#fafaf7" strokeWidth="6" strokeLinecap="round" /><circle cx="116" cy="95" r="8" fill="#ff3b2f" stroke="#0e0e0e" strokeWidth="3" /></g>
      {/* outfits */}
      {outfit === 'hardhat' && <g stroke="#0e0e0e" strokeWidth="3"><path d="M18 30 Q60 -14 102 30 Z" fill="#ffc21a" /><rect x="8" y="26" width="104" height="9" rx="4.5" fill="#ffc21a" /><rect x="55" y="6" width="10" height="22" rx="3" fill="#ffc21a" /></g>}
      {outfit === 'headphones' && <g stroke="#0e0e0e" strokeWidth="3"><path d="M6 60 Q6 2 60 2 Q114 2 114 60" fill="none" stroke="#2b2c33" strokeWidth="7" /><rect x="-4" y="46" width="18" height="30" rx="8" fill="#ff3b2f" /><rect x="106" y="46" width="18" height="30" rx="8" fill="#ff3b2f" /></g>}
      {outfit === 'bowtie' && <g stroke="#0e0e0e" strokeWidth="2.5" fill="#ff3b2f"><path d="M60 108 L42 100 L42 118 Z" /><path d="M60 108 L78 100 L78 118 Z" /><circle cx="60" cy="109" r="4.5" /></g>}
    </svg>
  );
}
