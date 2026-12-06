// Tiny message bus so page UI (dock, chat, tour, games) can talk to Pal.
//   pipSay(text, mood)   → Pal says something (3D Pal if he's on screen, otherwise the dock's mini Pal)
//   pipCmd(type, data)   → commands for the 3D Pal: mood, game, sparkle, draw, clear-draw
export const bus = new EventTarget();
export const pipState = { heroVisible: true, sound: false, voice: false, outfit: 'none' };

try {
  pipState.sound = localStorage.getItem('pip-sound') === 'on';
  pipState.voice = localStorage.getItem('pal-voice') === 'on';
  pipState.outfit = localStorage.getItem('pal-outfit') || 'none';
} catch { /* storage blocked */ }

export function pipSay(text, mood) { bus.dispatchEvent(new CustomEvent('say', { detail: { text, mood } })); }
export function pipCmd(type, data = {}) { bus.dispatchEvent(new CustomEvent('cmd', { detail: { type, ...data } })); }
export function setHeroVisible(v) {
  if (pipState.heroVisible === v) return;
  pipState.heroVisible = v;
  bus.dispatchEvent(new CustomEvent('visibility', { detail: v }));
}
export function setSound(on) {
  pipState.sound = on;
  try { localStorage.setItem('pip-sound', on ? 'on' : 'off'); } catch { /* ignore */ }
  bus.dispatchEvent(new CustomEvent('sound', { detail: on }));
}
export function setVoice(on) {
  pipState.voice = on;
  try { localStorage.setItem('pal-voice', on ? 'on' : 'off'); } catch { /* ignore */ }
  if (!on && 'speechSynthesis' in window) speechSynthesis.cancel();
  bus.dispatchEvent(new CustomEvent('voice', { detail: on }));
}
export function setOutfit(name) {
  pipState.outfit = name;
  try { localStorage.setItem('pal-outfit', name); } catch { /* ignore */ }
  bus.dispatchEvent(new CustomEvent('cmd', { detail: { type: 'outfit', name } }));
  bus.dispatchEvent(new CustomEvent('outfit', { detail: name }));
}
