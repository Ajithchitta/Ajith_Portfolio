import { useEffect, useRef, useState } from 'react';
import { bus, pipCmd } from '../pip/bus.js';

// Toys under Pal's stage: catch game, doodle mode, and a sparkle you can drag onto the stage.
export default function PlayBar() {
  const [game, setGame] = useState({ on: false, score: 0, best: 0, until: 0 });
  const [left, setLeft] = useState(0);
  const [draw, setDraw] = useState(false);
  const [drag, setDrag] = useState(null); // {x, y} while dragging the sparkle
  const chipRef = useRef(null);

  useEffect(() => {
    const onGame = (e) => setGame(e.detail);
    bus.addEventListener('game', onGame);
    return () => bus.removeEventListener('game', onGame);
  }, []);
  useEffect(() => {
    if (!game.on) return undefined;
    const id = setInterval(() => setLeft(Math.max(0, Math.ceil(game.until - performance.now() / 1000))), 250);
    return () => clearInterval(id);
  }, [game.on, game.until]);

  // drag the sparkle with the pointer (works for mouse and touch)
  function startDrag(e) {
    e.preventDefault();
    setDrag({ x: e.clientX, y: e.clientY });
    const move = (ev) => setDrag({ x: ev.clientX, y: ev.clientY });
    const up = (ev) => {
      removeEventListener('pointermove', move); removeEventListener('pointerup', up);
      setDrag(null);
      const stage = document.querySelector('.pip-canvas')?.getBoundingClientRect();
      if (stage && ev.clientX > stage.left && ev.clientX < stage.right && ev.clientY > stage.top && ev.clientY < stage.bottom) {
        pipCmd('sparkle', { x: ev.clientX, y: ev.clientY });
      }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  }

  const toggleDraw = () => { const on = !draw; setDraw(on); pipCmd('draw', { on }); };

  return (
    <div className="playbar">
      {game.on ? (
        <div className="game-hud">
          <span>⚽ Caught <b>{game.score}</b></span><span>⏱ {left}s</span>
          <button onClick={() => pipCmd('game', { on: false })}>Stop</button>
        </div>
      ) : (
        <button className="toy" onClick={() => pipCmd('game', { on: true })}>⚽ Play catch{game.best ? <small> · best {game.best}</small> : null}</button>
      )}
      <button className={`toy ${draw ? 'on' : ''}`} onClick={toggleDraw}>✏️ {draw ? 'Done drawing' : 'Doodle'}</button>
      {draw && <button className="toy" onClick={() => pipCmd('clear-draw')}>🧽 Clear</button>}
      <span ref={chipRef} className="toy sparkle-chip" onPointerDown={startDrag} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') { const r = document.querySelector('.pip-canvas')?.getBoundingClientRect(); if (r) pipCmd('sparkle', { x: r.left + r.width * (0.3 + Math.random() * 0.4), y: r.top + r.height * 0.78 }); } }}
        title="Drag me onto Pal's stage">✷ Drag me to Pal</span>
      {drag && <span className="sparkle-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden="true">✷</span>}
    </div>
  );
}
