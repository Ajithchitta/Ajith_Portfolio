import { useEffect, useRef, useState } from 'react';
import MiniPip from './MiniPip.jsx';
import { bus, pipSay, pipCmd, pipState, setSound, setVoice, setOutfit } from '../pip/bus.js';
import { answer, suggestions } from '../pip/knowledge.js';
import { sfx, speak } from '../pip/sound.js';

const TOUR = [
  ['top', 'Hi! I’m Pal. Let me show you around 🗺️'],
  ['about', 'This is Ajith — ML & Generative AI engineer, 5 years in production AI.'],
  ['experience', 'Here’s where he’s worked: Bank of America, DXC and Cognizant.'],
  ['projects', 'His projects! Click the filters to see open source, work and LeapGen.'],
  ['skills', 'His toolkit — AWS, Azure, PyTorch, LangGraph and lots more.'],
  ['contact', 'And this is how to reach him. Say hi! 👋'],
];
const MOODS = [['happy', '😊'], ['love', '😍'], ['surprised', '😮'], ['angry', '😠'], ['sleepy', '😴'], ['dizzy', '😵']];
const OUTFITS = [['none', '🚫', 'No outfit'], ['hardhat', '👷', 'Hard hat'], ['headphones', '🎧', 'Headphones'], ['bowtie', '🎀', 'Bow tie']];

// Corner dock: a walking mini Pal (when the big one is off-screen) + Ask Pal chat, tour, faces, outfits, sound and voice.
export default function PipDock() {
  const [heroVisible, setHeroVisible] = useState(true);
  const [bubble, setBubble] = useState('');
  const [mood, setMood] = useState('neutral');
  const [panel, setPanel] = useState(null); // 'chat' | 'faces' | 'wardrobe' | null
  const [sound, setSoundState] = useState(pipState.sound);
  const [voice, setVoiceState] = useState(pipState.voice);
  const [outfit, setOutfitState] = useState(pipState.outfit);
  const [touring, setTouring] = useState(false);
  const [log, setLog] = useState([{ from: 'pal', text: 'Hi! Ask me anything about Ajith 👋' }]);
  const [q, setQ] = useState('');
  const [walk, setWalk] = useState({ x: 0, facing: 1, moving: false });
  const bubbleTimer = useRef(0), tourRef = useRef(null), logEnd = useRef(null);

  const showBubble = (text, m) => {
    setBubble(text); if (m) setMood(m);
    sfx.chirp(); speak(text); clearTimeout(bubbleTimer.current);
    bubbleTimer.current = setTimeout(() => { setBubble(''); setMood('neutral'); }, Math.min(5200, 1600 + text.length * 50));
  };

  useEffect(() => {
    const onVis = (e) => setHeroVisible(e.detail);
    const onSay = (e) => { if (!pipState.heroVisible) showBubble(e.detail.text, e.detail.mood); };
    const onSound = (e) => setSoundState(e.detail);
    const onVoice = (e) => setVoiceState(e.detail);
    const onOutfit = (e) => setOutfitState(e.detail);
    bus.addEventListener('visibility', onVis); bus.addEventListener('say', onSay); bus.addEventListener('sound', onSound);
    bus.addEventListener('voice', onVoice); bus.addEventListener('outfit', onOutfit);
    return () => {
      bus.removeEventListener('visibility', onVis); bus.removeEventListener('say', onSay); bus.removeEventListener('sound', onSound);
      bus.removeEventListener('voice', onVoice); bus.removeEventListener('outfit', onOutfit);
    };
  }, []);
  useEffect(() => { logEnd.current?.scrollIntoView({ block: 'nearest' }); }, [log]);

  // mini Pal walks along the bottom as you scroll, and reads the room
  useEffect(() => {
    let lastY = scrollY, lastT = performance.now(), stopTimer = 0, idleTimer = 0;
    let speedCool = 0, idleCool = 0, saidEnd = false;
    // menu links and the tour scroll fast on purpose — don't call that "too fast"
    const onLink = (e) => { if (e.target.closest && e.target.closest('a[href^="#"], .dock-bar')) speedCool = performance.now() + 2500; };
    addEventListener('click', onLink, true);
    const onIdle = () => {
      const t = performance.now();
      if (!pipState.heroVisible && t > idleCool && document.visibilityState === 'visible') {
        idleCool = t + 45000;
        pipSay(['Taking notes? 📝', 'Still reading? Take your time ☕', 'Good stuff, right? 😄'][Math.floor(Math.random() * 3)], 'happy');
      }
    };
    const onScroll = () => {
      const y = scrollY, t = performance.now(), dy = y - lastY, v = Math.abs(dy) / Math.max(1, t - lastT) * 1000;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      setWalk({ x: y / max, facing: dy >= 0 ? 1 : -1, moving: true });
      clearTimeout(stopTimer); stopTimer = setTimeout(() => setWalk((w) => ({ ...w, moving: false })), 260);
      if (v > 7000 && t > speedCool && !pipState.heroVisible) { speedCool = t + 20000; pipSay('Whoa, slow down! 🏎️', 'dizzy'); }
      if (!saidEnd && y >= max - 40) { saidEnd = true; pipSay('You made it to the end! 🎉 Say hi to Ajith!', 'love'); }
      clearTimeout(idleTimer); idleTimer = setTimeout(onIdle, 25000);
      lastY = y; lastT = t;
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => { removeEventListener('scroll', onScroll); removeEventListener('click', onLink, true); clearTimeout(stopTimer); clearTimeout(idleTimer); };
  }, []);

  function ask(text) {
    const t = (text ?? q).trim(); if (!t) return;
    const a = answer(t);
    setLog((l) => [...l, { from: 'you', text: t }, { from: 'pal', text: a }]); setQ('');
    pipSay(a.length > 70 ? `${a.slice(0, 66).replace(/\s+\S*$/, '')}… (see chat)` : a, 'happy');
    if (pipState.voice && a.length > 70) speak(a);
  }

  function stopTour() { clearTimeout(tourRef.current); setTouring(false); }
  function startTour() {
    setPanel(null); setTouring(true);
    let i = 0;
    const step = () => {
      if (i >= TOUR.length) { setTouring(false); pipSay('That’s the tour! Thanks for visiting 💖', 'love'); return; }
      const [id, line] = TOUR[i++];
      document.dispatchEvent(new MouseEvent('click')); document.querySelector('.dock-bar')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => pipSay(line, 'happy'), 700);
      tourRef.current = setTimeout(step, 4600);
    };
    step();
  }

  const toggleSound = () => { setSound(!sound); if (!sound) setTimeout(() => sfx.chirp(), 50); };
  const toggleVoice = () => { setVoice(!voice); if (!voice) setTimeout(() => speak('Hi! I’m Pal.'), 50); };
  const togglePanel = (p) => setPanel(panel === p ? null : p);

  // walker position: from the left edge to just before the dock bar
  const range = typeof window !== 'undefined' ? Math.max(0, innerWidth - (innerWidth < 640 ? 300 : 470)) : 0;

  return (
    <>
      <div className={`walker ${heroVisible ? 'hidden' : ''}`} style={{ transform: `translateX(${Math.round(12 + walk.x * range)}px)` }} aria-hidden={heroVisible}>
        {bubble && <span className="walker-bubble" role="status">{bubble}</span>}
        <button className="walker-btn" onClick={() => setPanel('chat')} aria-label="Open Ask Pal" tabIndex={heroVisible ? -1 : 0}>
          <span className="walker-flip" style={{ transform: `scaleX(${walk.facing})` }}>
            <MiniPip mood={mood} waving={!!bubble && !walk.moving} walking={walk.moving} outfit={outfit} />
          </span>
        </button>
      </div>

      <div className="dock">
        {panel === 'chat' && (
          <div className="dock-panel chat" role="dialog" aria-label="Ask Pal about Ajith">
            <div className="chat-head"><b>Ask Pal</b><span>answers from Ajith’s portfolio</span><button aria-label="Close chat" onClick={() => setPanel(null)}>×</button></div>
            <div className="chat-log" aria-live="polite">
              {log.map((m, i) => <p key={i} className={`msg ${m.from}`}>{m.text}</p>)}
              <span ref={logEnd} />
            </div>
            <div className="chat-sugs">{suggestions.map((s) => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>
            <form className="chat-input" onSubmit={(e) => { e.preventDefault(); ask(); }}>
              <label className="sr-only" htmlFor="ask-pal">Your question</label>
              <input id="ask-pal" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Does Ajith know LangGraph?" />
              <button type="submit">Ask</button>
            </form>
          </div>
        )}
        {panel === 'faces' && (
          <div className="dock-panel faces" role="group" aria-label="Change Pal's face">
            {MOODS.map(([m, emo]) => (
              <button key={m} title={m} aria-label={`Make Pal ${m}`} onClick={() => { pipCmd('mood', { mood: m }); setMood(m); setTimeout(() => setMood('neutral'), 2600); }}>{emo}</button>
            ))}
          </div>
        )}
        {panel === 'wardrobe' && (
          <div className="dock-panel faces" role="group" aria-label="Pal's wardrobe">
            {OUTFITS.map(([k, emo, label]) => (
              <button key={k} title={label} aria-label={label} aria-pressed={outfit === k} className={outfit === k ? 'picked' : ''} onClick={() => setOutfit(k)}>{emo}</button>
            ))}
          </div>
        )}

        <div className="dock-bar" role="toolbar" aria-label="Pal controls">
          <button className={panel === 'chat' ? 'on' : ''} onClick={() => togglePanel('chat')} aria-label="Ask Pal">💬 <span>Ask Pal</span></button>
          {touring
            ? <button className="on" onClick={stopTour} aria-label="Stop tour">⏹ <span>Stop tour</span></button>
            : <button onClick={startTour} aria-label="Take the tour">🧭 <span>Tour</span></button>}
          <button className={panel === 'faces' ? 'on' : ''} onClick={() => togglePanel('faces')} aria-label="Pal's faces" title="Faces">😊</button>
          <button className={panel === 'wardrobe' ? 'on' : ''} onClick={() => togglePanel('wardrobe')} aria-label="Pal's wardrobe" title="Wardrobe">👕</button>
          <button onClick={toggleSound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'} aria-pressed={sound} title={sound ? 'Sound on' : 'Sound off'}>{sound ? '🔊' : '🔇'}</button>
          {'speechSynthesis' in window && (
            <button onClick={toggleVoice} aria-label={voice ? 'Turn Pal’s voice off' : 'Turn Pal’s voice on'} aria-pressed={voice} title={voice ? 'Voice on' : 'Voice off'} className={voice ? 'lit' : ''}>🗣️</button>
          )}
        </div>
      </div>
    </>
  );
}
