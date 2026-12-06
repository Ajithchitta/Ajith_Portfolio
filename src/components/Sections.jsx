import { useEffect, useRef, useState } from 'react';
import photo from '../assets/ajith.jpg';
import cutout from '../assets/ajith-cutout.webp';
import { Sparkles } from './Hero.jsx';
import PeekPip from './PeekPip.jsx';
import { pipSay } from '../pip/bus.js';
import { hoverLine } from '../pip/knowledge.js';

// Pal comments when you hover a skill or project (at most every 2.5 s)
let lastHover = 0;
const react = (kind, name) => { const n = performance.now(); if (n - lastHover < 2500) return; lastHover = n; pipSay(hoverLine(kind, name), 'happy'); };
import { Logo, logoNeedsDarkTile, hasLogo, GithubIcon, LinkedinIcon, PhoneIcon, PinIcon, MailIcon } from './Icons.jsx';
import { profile, about, experience, projects, skills, certifications, education, skillTiles, now, testimonials, timeline } from '../data.js';

function Reveal({ children, className = '', as: Tag = 'div', ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.1 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`} {...rest}>{children}</Tag>;
}

// Jagged torn-paper edge, generated once with a fixed seed so it looks the same on every visit.
function tornPath(seed, w = 1200, h = 46) {
  let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  let d = `M0 ${h} L0 ${h * 0.55}`;
  for (let x = 0; x <= w; x += 14 + rnd() * 22) d += ` L${x.toFixed(0)} ${(h * 0.2 + rnd() * h * 0.6).toFixed(1)}`;
  return d + ` L${w} ${h * 0.5} L${w} ${h} Z`;
}
export function Torn({ flip = false, seed = 7 }) {
  return (
    <svg className={`torn ${flip ? 'flip' : ''}`} viewBox="0 0 1200 46" preserveAspectRatio="none" aria-hidden="true">
      <path d={tornPath(seed)} />
    </svg>
  );
}

function Head({ kicker, title }) {
  return (
    <Reveal className="sec-head">
      <span className="kicker">{kicker}</span>
      <h2 className="display">{title}</h2>
    </Reveal>
  );
}

/* ---------------- HELLO (about) ---------------- */
export function About() {
  return (
    <section id="about" className="paper-section hello">
      <div className="hello-grid">
        <Reveal className="frame-photo">
          <span className="h tl" /><span className="h tr" /><span className="h bl" /><span className="h br" />
          <span className="h tm" /><span className="h bm" /><span className="h ml" /><span className="h mr" />
          <img src={photo} alt={`Portrait of ${profile.fullName}`} loading="lazy" width="900" height="1200" />
        </Reveal>

        <Reveal className="hello-text">
          <h2 className="display">HELLO</h2>
          <p className="hello-sub">Hi, I’m {profile.fullName}.</p>
          {about.paragraphs.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
          <h3 className="display sm">EDUCATION</h3>
          {education.map((e) => (
            <div className="edu" key={e.degree}><b>{e.degree}</b><span>{e.school} | {e.dates}</span></div>
          ))}
        </Reveal>

        <Reveal className="hello-side">
          <h3 className="display sm">SKILLS</h3>
          <div className="tiles">
            {skillTiles.map((t) => (
              <span className="tile-wrap" key={t} onMouseEnter={() => react('skill', t)}>
                <span className={`tile ${logoNeedsDarkTile(t) ? 'dark' : ''}`} title={t}><Logo name={t} size={30} /></span>
                <span className="tile-name">{t}</span>
              </span>
            ))}
          </div>
          <h3 className="display sm">EXPERIENCE</h3>
          {experience.map((j) => (
            <div className="xp" key={j.company}><b>{j.dates}</b><span className="xp-role">{j.role}</span><span>{j.company}</span></div>
          ))}
          <div className="stats-row">
            {about.stats.slice(0, 3).map((s) => <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>)}
          </div>
          <div className="now-note">
            <span className="tape" />
            <h3 className="display sm">NOW</h3>
            <ul>{now.items.map((n) => <li key={n}>{n}</li>)}</ul>
            <span className="now-date">updated {now.updated}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- black band with big name + cutout ---------------- */
export function NameBand() {
  const row = `${profile.name.toUpperCase()} ✷ ML & GENERATIVE AI ✷ `;
  return (
    <section className="band" aria-label={`${profile.name}, ${profile.title}`}>
      <Torn seed={11} />
      <div className="marquee" aria-hidden="true"><div className="marquee-track"><span>{row.repeat(4)}</span><span>{row.repeat(4)}</span></div></div>
      <img className="cutout" src={cutout} alt={`${profile.fullName}`} loading="lazy" width="900" height="1200" />
      <Sparkles className="band-sparkles" />
      <Torn flip seed={23} />
    </section>
  );
}

/* ---------------- experience ---------------- */
export function Experience() {
  return (
    <section id="experience" className="paper-section">
      <Head kicker="Where I’ve worked" title="THE WORK" />
      <Reveal className="ribbon" role="list" aria-label="Career timeline">
        {timeline.map((t, i) => (
          <div className={`rib-item ${t.kind}`} role="listitem" key={i}>
            <span className="rib-year">{t.year}</span>
            <span className="rib-dot" />
            <b>{t.label}</b>
            <span className="rib-place">{t.place}</span>
          </div>
        ))}
      </Reveal>
      <div className="cards">
        {experience.map((job, i) => (
          <Reveal className={`index-card tilt-${i % 3}`} key={job.company}>
            <span className="tape" />
            <div className="card-head">
              <div><h3>{job.company}</h3><p className="role">{job.role}</p></div>
              <span className="date-stamp">{job.dates}</span>
            </div>
            <p className="project-name">{job.project}</p>
            <p className="summary">{job.summary}</p>
            <ul>{job.points.map((p) => <li key={p.slice(0, 24)}>{p}</li>)}</ul>
            <div className="tags">{job.tech.map((t) => <span className="tag" key={t}>{hasLogo(t) && <Logo name={t} size={14} />}{t}</span>)}</div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- projects ---------------- */
const filters = [['all', 'All'], ['code', 'Open source'], ['work', 'Work'], ['volunteer', 'LeapGen']];
const kindLabel = { work: 'Work case study', code: 'Open source', volunteer: 'LeapGen · volunteer' };

export function Projects() {
  const [filter, setFilter] = useState('all');
  const list = projects.filter((p) => filter === 'all' || p.kind === filter);
  return (
    <section id="projects" className="paper-section">
      <PeekPip side="right" text="Psst… these are Ajith’s favourites ↓" />
      <Head kicker="Things I’ve built" title="THE PROJECTS" />
      <div className="filters" role="tablist">
        {filters.map(([k, l]) => <button key={k} role="tab" aria-selected={filter === k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}
      </div>
      <div className="polaroids">
        {list.map((p, i) => (
          <Reveal className={`polaroid tilt-${i % 4}`} key={p.name} onMouseEnter={() => react('project', p.name)}>
            <span className="tape" />
            <div className={`shot shot-${p.kind} ${p.image ? 'has-img' : ''}`}>
              {p.image && <img className="shot-img" src={p.image} alt="" loading="lazy" />}
              <span className="shot-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="shot-title">{p.name}</span>
              <span className="shot-kind">{kindLabel[p.kind]}</span>
            </div>
            <div className="caption">
              <p className="cap-tag">{p.tagline}</p>
              <p className="cap-desc">{p.description}</p>
              <div className="tags">{p.tech.map((t) => <span className="tag" key={t}>{hasLogo(t) && <Logo name={t} size={14} />}{t}</span>)}</div>
              {p.link
                ? <a className="cap-link" href={p.link} target="_blank" rel="noreferrer">{p.kind === 'volunteer' ? 'Visit LeapGen ↗' : 'View code ↗'}</a>
                : <span className="cap-link muted">Internal project · details on request</span>}
            </div>
          </Reveal>
        ))}
      </div>
      <div className="more"><a className="btn btn-line" href={profile.github} target="_blank" rel="noreferrer">More on GitHub ↗</a></div>
    </section>
  );
}

/* ---------------- skills ---------------- */
export function Skills() {
  return (
    <section id="skills" className="paper-section">
      <Head kicker="What I work with" title="THE TOOLKIT" />
      <div className="toolkit">
        {skills.map((s) => (
          <Reveal className="tool-col" key={s.group}>
            <h3>{s.group}</h3>
            <div className="tool-items">
              {s.items.map((it) => (
                <span className="tool-item" key={it}>{hasLogo(it) && <Logo name={it} size={16} />}{it}</span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="certs">
        <h3 className="display sm">CERTIFIED</h3>
        <div className="cert-row">
          {certifications.map((c) => <span className="cert" key={c.name}><b>{c.issuer}</b>{c.name}</span>)}
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- contact ---------------- */
export function Contact() {
  return (
    <section id="contact" className="band contact-band">
      <Torn seed={41} />
      <PeekPip side="left" dark text="Go on, say hi to Ajith! ✉️" />
      <div className="contact-inner">
        <img className="contact-avatar" src={photo} alt="" width="110" height="110" loading="lazy" />
        <h2 className="display huge">LET’S TALK</h2>
        <p>Open to ML, Generative AI and AI platform engineering roles. Email or call, whichever is easier.</p>
        <a className="big-mail" href={`mailto:${profile.email}`}><MailIcon size={30} strokeWidth={2.4} className="mail-ico" />{profile.email}</a>
        <div className="contact-links">
          <a href={profile.phoneHref}><PhoneIcon size={17} strokeWidth={2.2} />{profile.phone}</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer"><LinkedinIcon size={18} />LinkedIn</a>
          <a href={profile.github} target="_blank" rel="noreferrer"><GithubIcon size={17} />GitHub</a>
          <a href={`${import.meta.env.BASE_URL}${profile.resume}`} download>⬇ Resume</a>
          <span><PinIcon size={17} strokeWidth={2.2} />{profile.location}</span>
        </div>
        <p className="or-line">or send a quick note</p>
        <ContactForm />
        <Sparkles className="contact-sparkles" />
      </div>
      <footer className="site-foot">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </section>
  );
}

/* ---------------- writing (latest Medium posts) ---------------- */
export function Writing() {
  const [posts, setPosts] = useState(null);
  useEffect(() => {
    if (!profile.medium) return;
    const feed = encodeURIComponent(`https://medium.com/feed/@${profile.medium}`);
    fetch(`https://api.rss2json.com/v1/api.json?rss_url=${feed}`)
      .then((r) => r.json()).then((d) => setPosts((d.items || []).slice(0, 3))).catch(() => setPosts([]));
  }, []);
  if (!profile.medium || (posts && !posts.length)) return null;
  const clean = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150);
  return (
    <section id="writing" className="paper-section">
      <Head kicker="Notes from the lab" title="THE WRITING" />
      <div className="posts">
        {(posts || [1, 2, 3]).map((p, i) => (p.title ? (
          <a className={`post tilt-${i % 3}`} key={p.guid} href={p.link} target="_blank" rel="noreferrer">
            <span className="post-date">{new Date(p.pubDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            <h3>{p.title}</h3>
            <p>{clean(p.description)}…</p>
            <span className="cap-link">Read on Medium ↗</span>
          </a>
        ) : <div className="post loading" key={i} />))}
      </div>
    </section>
  );
}

/* ---------------- recommendations (hidden until data.testimonials has entries) ---------------- */
export function Testimonials() {
  if (!testimonials.length) return null;
  return (
    <section id="kind-words" className="paper-section">
      <Head kicker="What people say" title="KIND WORDS" />
      <div className="quotes">
        {testimonials.map((t, i) => (
          <Reveal as="figure" className={`quote tilt-${i % 3}`} key={t.name}>
            <span className="tape" />
            <blockquote>“{t.quote}”</blockquote>
            <figcaption><b>{t.name}</b><span>{t.role}</span></figcaption>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- contact form (FormSubmit — free, no account; first message asks Ajith to confirm by email) ---------------- */
export function ContactForm() {
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErr(''); };
  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || form.message.trim().length < 5) {
      setErr('Add your name, a valid email and a short message.'); return;
    }
    setStatus('sending');
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${profile.email}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, _subject: `Portfolio message from ${form.name}`, _template: 'table' }),
      });
      if (!r.ok) throw new Error();
      setStatus('sent'); pipSay('Message sent! Ajith will get back to you 📬', 'love');
    } catch { setStatus('error'); }
  }
  if (status === 'sent') return <p className="form-done">Thanks, {form.name.split(' ')[0]}! Your message is on its way 📬</p>;
  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="cf-row">
        <label>Your name<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
        <label>Your email<input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
      </div>
      <label>Message<textarea rows="4" value={form.message} onChange={set('message')} placeholder="Hi Ajith, we’re hiring for…" /></label>
      {err && <p className="cf-err" role="alert">{err}</p>}
      {status === 'error' && <p className="cf-err" role="alert">That didn’t send. Please email {profile.email} directly.</p>}
      <button className="btn btn-red" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message ✈'}</button>
    </form>
  );
}
