// "Ask Pal" — answers questions about Ajith using only the content in data.js.
// No AI service is called: it matches the question to a topic and builds the answer from the site's own data.
import { profile, experience, projects, skills, certifications, education } from '../data.js';

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9+#. ]/g, ' ');
const has = (q, words) => words.some((w) => q.includes(w));
// site copy is sometimes first person ("I built…"); Pal talks about Ajith in third person
const third = (t) => t.replace(/\bI’m\b/g, 'he’s').replace(/\bI\b/g, 'he').replace(/\bmy\b/g, 'his').replace(/\bme\b/g, 'him')
  .replace(/(^|[.!?]\s+)he\b/g, (m, a) => `${a}He`).replace(/\bhe build\b/g, 'he builds').replace(/\bHe build\b/g, 'He builds')
  .replace(/\bhe support\b/gi, (m) => `${m}s`);
const list = (arr) => (arr.length > 1 ? `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}` : arr[0] || '');

const allTools = [...new Set([...skills.flatMap((s) => s.items), ...experience.flatMap((j) => j.tech), ...projects.flatMap((p) => p.tech)])];

function findTool(q) {
  // longest matching tool name wins ("azure functions" beats "azure")
  const hits = allTools.filter((t) => {
    const n = norm(t).replace(/\(.*\)/, '').trim();
    return n.length > 1 && (` ${q} `).includes(` ${n} `);
  });
  return hits.sort((a, b) => b.length - a.length)[0];
}

function whereUsed(tool) {
  const jobs = experience.filter((j) => j.tech.includes(tool) || j.points.some((p) => p.includes(tool))).map((j) => j.company);
  const proj = projects.filter((p) => p.tech.includes(tool) || p.description.includes(tool)).map((p) => p.name);
  return { jobs, proj };
}

export const suggestions = [
  'What does Ajith do?',
  'Tell me about EricaAssist',
  'Does he know Azure?',
  'What projects has he built?',
  'How can I contact him?',
  'Is he open to new roles?',
];

export function answer(raw) {
  const q = norm(raw || '');
  if (!q.trim()) return 'Ask me anything about Ajith — his work, skills or projects!';

  if (has(q, ['hello', 'hi ', 'hey', 'yo '])) return `Hi! 👋 I’m Pal, ${profile.name}’s sidekick. Ask me about his work, skills, projects or how to reach him.`;
  if (has(q, ['who are you', 'what are you', 'pal', 'pip'])) return 'I’m Pal, a little robot Ajith built with React and Three.js. I waddle, play ball and answer questions about him!';
  if (has(q, ['contact', 'email', 'reach', 'phone', 'call', 'mail'])) return `Email ${profile.email} or call ${profile.phone}. He’s also on LinkedIn and GitHub — links are in the Contact section.`;
  if (has(q, ['where', 'location', 'live', 'based', 'relocat', 'remote'])) return `He’s based in ${profile.city} and open to relocating.`;
  if (has(q, ['hire', 'available', 'open to', 'looking', 'job', 'role', 'opportunit'])) return `Yes! ${profile.name} is open to ML, Generative AI and AI platform engineering roles. Reach him at ${profile.email}.`;
  if (has(q, ['resume', 'cv'])) return 'You can download his resume with the “Resume” button at the top of the page.';
  if (has(q, ['educat', 'degree', 'master', 'bachelor', 'college', 'university', 'study', 'studied'])) {
    return `He has a ${education.map((e) => `${e.degree} from ${e.school} (${e.dates})`).join(' and a ')}.`;
  }
  if (has(q, ['certif', 'certified'])) return `He holds ${certifications.length} certifications: ${list(certifications.map((c) => c.name))}.`;
  if (has(q, ['year', 'experience', 'how long', 'senior'])) return `${profile.name} has 5 years of taking ML and GenAI from notebook to production, in banking, IT and healthcare.`;

  // specific jobs / projects
  const job = experience.find((j) => q.includes(norm(j.company).split(' ')[0]) || (j.project && q.includes(norm(j.project).split(' ')[0])));
  if (job) return `At ${job.company} (${job.dates}) he’s ${job.role}. ${third(job.summary)} Highlights: ${job.points[0]} ${job.points[1] || ''}`.trim();
  const proj = projects.find((p) => q.includes(norm(p.name).split(' ')[0]) && norm(p.name).split(' ')[0].length > 2);
  if (proj) return `${proj.name} — ${proj.tagline}. ${third(proj.description)}`;
  if (has(q, ['leapgen', 'volunteer'])) return `He volunteers with LeapGen on ${list(projects.filter((p) => p.kind === 'volunteer').map((p) => p.name))}, mostly on Azure cloud and Azure AI services.`;
  if (has(q, ['project', 'built', 'build', 'portfolio', 'github'])) return `Some highlights: ${list(projects.slice(0, 5).map((p) => p.name))}. Scroll to “The Projects” for details!`;

  // tools & skills
  const tool = findTool(q);
  if (tool) {
    const { jobs, proj: ps } = whereUsed(tool);
    const where = [jobs.length ? `at ${list(jobs)}` : '', ps.length ? `in ${list(ps)}` : ''].filter(Boolean).join(' and ');
    return `Yes! Ajith works with ${tool}${where ? ` — he’s used it ${where}` : ''}.`;
  }
  if (has(q, ['skill', 'stack', 'tech', 'tools', 'know', 'language'])) return `His core stack: ${list(skills.slice(0, 5).map((s) => s.group))} — plus MLOps, Terraform and responsible AI. Check “The Toolkit” for everything.`;
  if (has(q, ['what does', 'what do', 'about', 'who is', 'ajith', 'tell me'])) return `${profile.name} is an ${profile.title}. ${profile.intro}`;

  return 'Hmm, I’m not sure about that one 🤔 Try asking about his experience, a tool like “Python” or “Azure”, his projects or how to contact him.';
}

// one-liners Pal says when you hover a skill or a project
export function hoverLine(kind, name) {
  if (kind === 'skill') {
    const { jobs } = whereUsed(name);
    return jobs.length ? `${name}? Ajith used it at ${jobs[0]}! 💪` : `Ajith works with ${name}! ✨`;
  }
  return `Ooh, ${name}! Good pick 👍`;
}
