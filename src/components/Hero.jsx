import { useEffect, useState } from 'react';
import Robot from './Robot.jsx';
import PlayBar from './PlayBar.jsx';
import photo from '../assets/ajith.jpg';
import { profile, prompts, focusAreas } from '../data.js';
import { PhoneIcon } from './Icons.jsx';
import { pipCmd } from '../pip/bus.js';

export const links = [
  ['About', '#about'],
  ['Work', '#experience'],
  ['Projects', '#projects'],
  ['Skills', '#skills'],
  ['Contact', '#contact'],
];

function useTypedPrompts(list) {
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const full = list[i % list.length];
    if (reduce) { setText(full); const t = setTimeout(() => setI(i + 1), 3200); return () => clearTimeout(t); }
    let c = 0;
    const type = setInterval(() => { c += 1; setText(full.slice(0, c)); if (c >= full.length) clearInterval(type); }, 38);
    const next = setTimeout(() => setI(i + 1), full.length * 38 + 2200);
    return () => { clearInterval(type); clearTimeout(next); };
  }, [i, list]);
  return { text, index: i };
}

export function Sparkles({ className = '' }) {
  return (
    <span className={`sparkles ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24"><path d="M12 0l2.6 7.2L22 4.7l-4.7 6.1L24 12l-6.7 1.2 4.7 6.1-7.4-2.5L12 24l-2.6-7.2L2 19.3l4.7-6.1L0 12l6.7-1.2L2 4.7l7.4 2.5z" /></svg>
      <svg viewBox="0 0 24 24"><path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" /></svg>
      <svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="5.5" /><circle cx="6" cy="14" r="5.5" /><circle cx="18" cy="14" r="5.5" /><path d="M11 14h2l1.5 10h-5z" /></svg>
    </span>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  const flip = () => {
    const d = !dark; setDark(d);
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
    try { localStorage.setItem('theme', d ? 'dark' : 'light'); } catch { /* ignore */ }
    pipCmd('theme', { dark: d });
  };
  return <button className="theme-toggle" onClick={flip} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>{dark ? '☀️' : '🌙'}</button>;
}

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav-wrap">
      <nav className="nav">
        <a className="brand" href="#top"><img className="brand-avatar" src={photo} alt="" width="34" height="34" />{profile.name}</a>
        <div className="nav-links">{links.map(([l, h]) => <a key={h} href={h}>{l}</a>)}</div>
        <ThemeToggle />
        <a className="btn btn-line nav-resume" href={`${import.meta.env.BASE_URL}${profile.resume}`} download>Resume ↓</a>
        <a className="btn btn-ink nav-cta" href="#contact">Hire me</a>
        <button className="burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
      </nav>
      {open && <div className="mobile-menu">{links.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{l}</a>)}<a href={`${import.meta.env.BASE_URL}${profile.resume}`} download>Download resume ↓</a></div>}
    </header>
  );
}

export default function Hero() {
  const { text, index } = useTypedPrompts(prompts);
  const active = index % focusAreas.length;
  return (
    <section className="hero paper-section" id="top">
      <div className="hero-top">
        <span>{profile.title}</span>
        <span className="hero-loc"><span className="live-dot" />Available · {profile.city}</span>
        <span>2026</span>
      </div>
      <h1 className="wordmark" aria-label={profile.name}>
        <span>AJITH</span><span className="wm-gap" /><span>CHITTA</span>
      </h1>
      <Sparkles className="hero-sparkles" />

      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hello-line">Hi, I’m Ajith.</p>
          <p className="hero-lead">I build <mark>Generative AI</mark> systems that people actually use at work.</p>
          <p className="hero-intro">{profile.intro}</p>
          <div className="hero-ctas">
            <a className="btn btn-ink" href="#projects">See my work ↓</a>
            <a className="btn btn-line" href="#contact">Get in touch</a>
          </div>
          <a className="hero-phone" href={profile.phoneHref}><PhoneIcon size={15} strokeWidth={2.4} />or call <b>{profile.phone}</b></a>
          <div className="terminal">
            <span className="term-dots"><i /><i /><i /></span>
            <span className="term-text"><span className="term-prompt">$</span> {text}<span className="caret" /></span>
          </div>
          <div className="focus">{focusAreas.map((f, k) => <span key={f} className={`tag ${k === active ? 'on' : ''}`}>{f}</span>)}</div>
        </div>

        <div className="hero-visual">
          <Robot />
          <PlayBar />
          <p className="scribble pip-note">meet Pal, my sidekick — click him, his ball, or try the toys below!</p>
          <svg className="scribble-arrow" viewBox="0 0 60 80" aria-hidden="true"><path d="M40 4 C10 20, 12 50, 30 72 M30 72 l-10 -6 M30 72 l2 -11" /></svg>
        </div>
      </div>
    </section>
  );
}
